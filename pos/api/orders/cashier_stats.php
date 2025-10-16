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
    // Today's sales total
    $stmt = $pdo->prepare("SELECT COALESCE(SUM(total_amount), 0) as today_sales FROM orders WHERE cashier_id = ? AND DATE(created_at) = ? AND status = 'completed'");
    $stmt->execute([$cashierId, $today]);
    $todaySales = $stmt->fetchColumn();
    
    // Today's orders count
    $stmt = $pdo->prepare("SELECT COUNT(*) as today_orders FROM orders WHERE cashier_id = ? AND DATE(created_at) = ? AND status = 'completed'");
    $stmt->execute([$cashierId, $today]);
    $todayOrders = $stmt->fetchColumn();
    
    // Average order value
    $avgOrderValue = $todayOrders > 0 ? $todaySales / $todayOrders : 0;
    
    // Top selling product today
    $stmt = $pdo->prepare("
        SELECT p.name
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        JOIN orders o ON oi.order_id = o.id
        WHERE o.cashier_id = ? AND DATE(o.created_at) = ? AND o.status = 'completed'
        GROUP BY p.id, p.name
        ORDER BY SUM(oi.quantity) DESC
        LIMIT 1
    ");
    $stmt->execute([$cashierId, $today]);
    $topProduct = $stmt->fetchColumn();
    
    echo json_encode([
        'success' => true,
        'data' => [
            'today_sales' => (float) $todaySales,
            'today_orders' => (int) $todayOrders,
            'avg_order_value' => (float) $avgOrderValue,
            'top_product' => $topProduct
        ]
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
