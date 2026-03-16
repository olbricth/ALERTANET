<?php
session_start();
?>
<!DOCTYPE html>
<html>
<head>
    <title>Home - Alertanet</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            text-align: center;
            margin-top: 80px;
        }
        .btn {
            padding: 10px 15px;
            text-decoration: none;
            background: #007bff;
            color: white;
            border-radius: 5px;
            margin: 5px;
            display: inline-block;
        }
        .btn:hover {
            background: #0056b3;
        }
    </style>
</head>
<body>

<?php if (isset($_SESSION['user_id'])): ?>

    <h1>Welcome, <?php echo htmlspecialchars($_SESSION['username']); ?> 👋</h1>
    <p>You are successfully logged in.</p>

    <a class="btn" href="logout.php">Logout</a>

<?php else: ?>

    <h1>Welcome to Alertanet</h1>
    <p>Please login or register to continue.</p>

    <a class="btn" href="login.php">Login</a>
    <a class="btn" href="register.php">Register</a>

<?php endif; ?>

</body>
</html>