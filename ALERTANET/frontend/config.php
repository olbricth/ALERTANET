<?php
$host = 'localhost';       // XAMPP default
$user = 'root';            // XAMPP default
$pass = '';                // XAMPP default is empty
$db   = 'alertanet_db';    // database name

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
?>