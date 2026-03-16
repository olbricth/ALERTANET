<?php
$host = 'localhost';
$dbname = 'alertanet';
$dbuser = 'root';
$dbpass = ''; // leave empty, XAMPP default has no password

$conn = new mysqli($host, $dbuser, $dbpass, $dbname);

if ($conn->connect_error) {
    die("Database connection failed: " . $conn->connect_error);
}
?>