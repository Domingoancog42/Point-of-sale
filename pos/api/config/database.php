<?php
// Database configuration
$host = 'localhost';
$dbname = 'milk_tea_pos';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}

// Helper function to check authentication
function checkAuth() {
    $headers = getallheaders();
    
    // For simplicity, we'll check session or implement token-based auth
    // In production, use proper JWT or session management
    if (!isset($_SESSION['user_id'])) {
        return false;
    }
    
    return $_SESSION['user_id'];
}

// Helper function to get current user role
function getCurrentUserRole() {
    if (isset($_SESSION['user_role'])) {
        return $_SESSION['user_role'];
    }
    return null;
}

// Helper function to validate admin access
function requireAdmin() {
    $role = getCurrentUserRole();
    if ($role !== 'admin') {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Admin access required']);
        exit;
    }
}

// Helper function to validate cashier access
function requireCashier() {
    $role = getCurrentUserRole();
    if (!in_array($role, ['admin', 'cashier'])) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Cashier access required']);
        exit;
    }
}
?>
