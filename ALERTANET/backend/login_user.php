<?php
session_start();
require_once 'config.php';

$response = ['success' => false, 'message' => ''];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';

    if (!$username || !$password) {
        $response['message'] = 'Please fill in all fields.';
    } else {
        $stmt = $conn->prepare("SELECT id, username, password, role FROM users WHERE username = ?");
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $stmt->store_result();

        if ($stmt->num_rows === 1) {
            $stmt->bind_result($id, $uname, $hashed, $role);
            $stmt->fetch();
            if (password_verify($password, $hashed)) {
                $_SESSION['username'] = $uname;
                $_SESSION['role'] = $role ?? 'User';
                $response['success'] = true;
                $response['message'] = 'Login successful!';
                $response['redirect'] = '../frontend/dashboard.php';
            } else {
                $response['message'] = 'Invalid username or password.';
            }
        } else {
            $response['message'] = 'Invalid username or password.';
        }
        $stmt->close();
    }
}

if (isset($_POST['ajax'])) {
    // AJAX request
    header('Content-Type: application/json');
    echo json_encode($response);
    exit;
} else {
    // Regular form submit
    if ($response['success']) {
        header("Location: ../frontend/dashboard.php");
        exit;
    } else {
        $_SESSION['errorMsg'] = $response['message'];
        header("Location: ../frontend/login.php");
        exit;
    }
}