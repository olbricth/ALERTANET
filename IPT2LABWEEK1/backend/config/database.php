<?php
$host = "localhost";
$user = "root";
$password = "";
$database = "IPT2LABWK1_db";

$conn = new mysqli($host, $user, $password, $database);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
?>