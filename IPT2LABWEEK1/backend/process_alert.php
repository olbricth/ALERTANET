<?php
session_start();
require_once "config/database.php";

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Collect and clean data
    $barangay = $conn->real_escape_string($_POST['barangay']);
    $title = $conn->real_escape_string($_POST['title']);
    $message = $conn->real_escape_string($_POST['message']);

    // Insert into the table you just created
    $sql = "INSERT INTO alerts (barangay, title, message) VALUES ('$barangay', '$title', '$message')";

    if ($conn->query($sql) === TRUE) {
        // Redirect back to dashboard to see the result
        header("Location: ../frontend/dashboard.php");
        exit();
    } else {
        echo "Error: " . $conn->error;
    }
}
$conn->close();
?>