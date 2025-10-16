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

try {
    // Today's date
    $today = date('Y-m-d');
    
    // Get today's sales total
    $stmt = $pdo->prepare("SELECT COALESCE(SUM(total_amount), 0) as today_sales FROM orders WHERE DATE(created_at) = ? AND status = 'completed'");
    $stmt->execute([$today]);
    $todaySales = $stmt->fetchColumn();
    
    // Get today's orders count
    $stmt = $pdo->prepare("SELECT COUNT(*) as today_orders FROM orders WHERE DATE(created_at) = ? AND status = 'completed'");
    $stmt->execute([$today]);
    $todayOrders = $stmt->fetchColumn();
    
    // Get total users count
    $stmt = $pdo->prepare("SELECT COUNT(*) as total_users FROM users");
    $stmt->execute();
    $totalUsers = $stmt->fetchColumn();
    
    // Get total products count
    $stmt = $pdo->prepare("SELECT COUNT(*) as total_products FROM products WHERE is_available = 1");
    $stmt->execute();
    $totalProducts = $stmt->fetchColumn();
    
    echo json_encode([
        'success' => true,
        'data' => [
            'today_sales' => (float) $todaySales,
            'today_orders' => (int) $todayOrders,
            'total_users' => (int) $totalUsers,
            'total_products' => (int) $totalProducts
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
