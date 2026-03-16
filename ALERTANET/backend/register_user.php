<?php
session_start();
require_once 'config.php';

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $username = trim($_POST["username"] ?? "");
    $password = $_POST["password"] ?? "";

    if (!$username || !$password) {
        $_SESSION['errorMsg'] = "All fields are required.";
        header("Location: ../frontend/register.php");
        exit;
    }

    // Check if username exists
    $check = $conn->prepare("SELECT id FROM users WHERE username = ?");
    $check->bind_param("s", $username);
    $check->execute();
    $check->store_result();

    if ($check->num_rows > 0) {
        $_SESSION['errorMsg'] = "Username already exists.";
        header("Location: ../frontend/register.php");
        exit;
    }
    $check->close();

    // Insert new user
    $hashed = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $conn->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
    $stmt->bind_param("ss", $username, $hashed);
    if ($stmt->execute()) {
        $_SESSION['successMsg'] = "Registration successful! Please log in.";
        header("Location: ../frontend/login.php");
        exit;
    } else {
        $_SESSION['errorMsg'] = "Registration failed. Try again.";
        header("Location: ../frontend/register.php");
        exit;
    }
    $stmt->close();
}
?>