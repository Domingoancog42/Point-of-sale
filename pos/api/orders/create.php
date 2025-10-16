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

if (!isset($input['cashier_id']) || !isset($input['payment_method']) || !isset($input['items'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Cashier ID, payment method, and items are required']);
    exit;
}

$cashierId = $input['cashier_id'];
$paymentMethod = $input['payment_method'];
$items = $input['items'];

// Validate payment method (only cash accepted)
if ($paymentMethod !== 'cash') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Only cash payment is accepted']);
    exit;
}

// Validate items
if (!is_array($items) || empty($items)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Items array is required and cannot be empty']);
    exit;
}

try {
    $pdo->beginTransaction();
    
    // Generate order number
    $orderNumber = 'MT' . date('Ymd') . str_pad(mt_rand(1, 9999), 4, '0', STR_PAD_LEFT);
    
    // Calculate total amount
    $totalAmount = 0;
    foreach ($items as $item) {
        $totalAmount += $item['total_price'];
    }
    
    // Insert order
    $stmt = $pdo->prepare("INSERT INTO orders (order_number, cashier_id, total_amount, payment_method) VALUES (?, ?, ?, ?)");
    $stmt->execute([$orderNumber, $cashierId, $totalAmount, $paymentMethod]);
    $orderId = $pdo->lastInsertId();
    
    // Insert order items
    $stmt = $pdo->prepare("INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)");
    foreach ($items as $item) {
        $stmt->execute([
            $orderId,
            $item['product_id'],
            $item['quantity'],
            $item['unit_price'],
            $item['total_price']
        ]);
    }
    
    $pdo->commit();
    
    // Get order details with product names
    $stmt = $pdo->prepare("
        SELECT o.*, oi.product_id, oi.quantity, oi.unit_price, oi.total_price, p.name as product_name
        FROM orders o
        JOIN order_items oi ON o.id = oi.order_id
        JOIN products p ON oi.product_id = p.id
        WHERE o.id = ?
    ");
    $stmt->execute([$orderId]);
    $orderDetails = $stmt->fetchAll();
    
    // Format response
    $order = [
        'id' => $orderId,
        'order_number' => $orderNumber,
        'cashier_id' => $cashierId,
        'total_amount' => $totalAmount,
        'payment_method' => $paymentMethod,
        'created_at' => date('Y-m-d H:i:s'),
        'items' => $orderDetails
    ];
    
    echo json_encode([
        'success' => true,
        'message' => 'Order created successfully',
        'order' => $order
    ]);
    
} catch (Exception $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
