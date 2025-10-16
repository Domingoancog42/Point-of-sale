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

$dateFrom = isset($_GET['date_from']) ? $_GET['date_from'] : date('Y-m-d');
$dateTo = isset($_GET['date_to']) ? $_GET['date_to'] : date('Y-m-d');
$cashierId = isset($_GET['cashier_id']) ? $_GET['cashier_id'] : null;

try {
    $sql = "
        SELECT o.id, o.order_number, o.total_amount, o.payment_method, o.created_at, u.full_name as cashier_name
        FROM orders o
        JOIN users u ON o.cashier_id = u.id
        WHERE o.status = 'completed'
        AND DATE(o.created_at) BETWEEN ? AND ?
    ";
    $params = [$dateFrom, $dateTo];
    
    if ($cashierId) {
        $sql .= " AND o.cashier_id = ?";
        $params[] = $cashierId;
    }
    
    $sql .= " ORDER BY o.created_at DESC";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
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
