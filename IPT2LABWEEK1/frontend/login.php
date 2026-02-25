<?php session_start(); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login | My App</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50 flex items-center justify-center min-h-screen">

<div class="w-full max-w-md bg-white rounded-xl shadow-lg p-8 m-4">
    <div id="error-message" class="hidden mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm"></div>

    <form id="loginForm" class="space-y-5">
        <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input type="email" id="email" required class="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none">
        </div>

        <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
                type="password" 
                name="x_p_field" 
                id="password" 
                autocomplete="new-password" 
                required 
                class="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none"
            >
        </div>

        <button type="button" onclick="executeLogin()" id="submitBtn" class="w-full bg-blue-600 text-white font-semibold py-2.5 rounded-lg shadow-md">
            Sign In
        </button>
    </form>
</div>

<script>
async function executeLogin() {
    const btn = document.getElementById('submitBtn');
    const err = document.getElementById('error-message');
    const email = document.getElementById('email').value;
    const pass = document.getElementById('password').value;

    btn.disabled = true;
    btn.innerText = 'Checking...';
    err.classList.add('hidden');

    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', pass);

    try {
        const response = await fetch('../backend/login_process.php', {
            method: 'POST',
            body: formData
        });
        const res = await response.json();

        if (res.success) {
            document.getElementById('email').value = '';
            document.getElementById('password').value = '';
            
            setTimeout(() => {
                window.location.href = res.redirect;
            }, 100);
        } else {
            err.innerText = res.message;
            err.classList.remove('hidden');
            btn.disabled = false;
            btn.innerText = 'Sign In';
        }
    } catch (e) {
        btn.disabled = false;
        btn.innerText = 'Sign In';
    }
}
</script>
</body>
</html> 