<?php
$host = "localhost";
$user = "root";
$password = "";
$database = "alertanet_db"; // <-- change this from 'alertanet' to 'alertanet_db'

$conn = new mysqli($host, $user, $password, $database);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
?>