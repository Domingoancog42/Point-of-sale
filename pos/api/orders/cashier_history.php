<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

if (!isset($_GET['cashier_id'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Cashier ID is required']);
    exit;
}

$cashierId = $_GET['cashier_id'];
$today = date('Y-m-d');

try {
    $stmt = $pdo->prepare("
        SELECT o.id, o.order_number, o.total_amount, o.payment_method, o.created_at,
               COUNT(oi.id) as items_count
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        WHERE o.cashier_id = ? AND DATE(o.created_at) = ? AND o.status = 'completed'
        GROUP BY o.id
        ORDER BY o.created_at DESC
    ");
    $stmt->execute([$cashierId, $today]);
    $orders = $stmt->fetchAll();
    
    echo json_encode([
        'success' => true,
        'data' => $orders
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
