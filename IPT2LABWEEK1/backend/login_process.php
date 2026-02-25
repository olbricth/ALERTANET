<?php
session_start();
header('Content-Type: application/json');
require_once "config/database.php";

$response = ["success" => false, "message" => "", "redirect" => ""];

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $email = $_POST["email"] ?? '';
    $password = $_POST["password"] ?? '';

    $sql = "SELECT * FROM users WHERE email = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows == 1) {
        $user = $result->fetch_assoc();
        if (password_verify($password, $user["password"])) {
            $_SESSION["user"] = $user["name"];
            $response["success"] = true;
            $response["redirect"] = "../frontend/dashboard.php";
        } else {
            $response["message"] = "Invalid password!";
        }
    } else {
        $response["message"] = "User not found!";
    }

    echo json_encode($response);
    $stmt->close();
    $conn->close();
    exit;
}