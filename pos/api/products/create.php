<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['name']) || !isset($input['category']) || !isset($input['price'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Name, category, and price are required']);
    exit;
}

$name = trim($input['name']);
$description = isset($input['description']) ? trim($input['description']) : '';
$category = trim($input['category']);
$price = floatval($input['price']);

if ($price <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Price must be greater than 0']);
    exit;
}

try {
    $stmt = $pdo->prepare("INSERT INTO products (name, description, category, price) VALUES (?, ?, ?, ?)");
    $stmt->execute([$name, $description, $category, $price]);
    
    echo json_encode([
        'success' => true,
        'message' => 'Product created successfully'
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
