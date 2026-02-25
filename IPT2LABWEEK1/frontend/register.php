<?php session_start(); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Create Account | My App</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50 flex items-center justify-center min-h-screen">

<div class="w-full max-w-md bg-white rounded-xl shadow-lg p-8 m-4">
    <div class="text-center mb-8">
        <h2 class="text-3xl font-bold text-gray-800 tracking-tight">Create Account</h2>
        <p class="text-gray-500 mt-2">Join us and start building today</p>
    </div>

    <?php if (isset($_SESSION['register_error'])): ?>
        <div class="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm">
            <?php 
                echo htmlspecialchars($_SESSION['register_error']); 
                unset($_SESSION['register_error']);
            ?>
        </div>
    <?php endif; ?>

    <form action="../backend/register_process.php" method="POST" class="space-y-4">
        <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input 
                type="text" 
                name="name" 
                required 
                placeholder="John Doe"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            >
        </div>

        <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input 
                type="email" 
                name="email" 
                required 
                placeholder="you@example.com"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            >
        </div>

        <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
                type="password" 
                name="password" 
                required 
                placeholder="••••••••"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            >
            <p class="text-xs text-gray-400 mt-1">Must be at least 8 characters long.</p>
        </div>

        <div class="pt-2">
            <button 
                type="submit" 
                class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition duration-200 shadow-md"
            >
                Create Account
            </button>
        </div>
    </form>

    <div class="mt-8 pt-6 border-t border-gray-100 text-center">
        <p class="text-gray-600 text-sm">
            Already have an account? 
            <a href="login.php" class="text-blue-600 font-semibold hover:underline">Log in here</a>
        </p>
    </div>
</div>

</body>
</html>