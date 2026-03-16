<?php
session_start();
require_once 'config.php';

$message = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $username = trim($_POST["username"] ?? "");
    $password = $_POST["password"] ?? "";

    if (!$username || !$password) {
        $message = "All fields are required.";
    } else {
        // Check if username exists
        $check = $conn->prepare("SELECT id FROM users WHERE username = ?");
        $check->bind_param("s", $username);
        $check->execute();
        $check->store_result();

        if ($check->num_rows > 0) {
            $message = "Username already exists.";
        } else {
            $hashed = password_hash($password, PASSWORD_DEFAULT);
            $stmt = $conn->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
            $stmt->bind_param("ss", $username, $hashed);
            $stmt->execute();

            header("Location: login.php");
            exit;
        }
        $check->close();
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>AlertaNet — Register</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  * {margin:0;padding:0;box-sizing:border-box;}
  body{background:#710d0d;font-family:'Open Sans',sans-serif;display:flex;flex-direction:column;align-items:center;min-height:100vh;}
  .outer{width:100%;max-width:1150px;flex:1;display:flex;align-items:center;justify-content:center;padding:30px 20px;position:relative;}
  .red-background-block{position:absolute;left:0;top:0;bottom:0;width:54%;background:#710d0d;border-radius:0 40px 40px 0;z-index:0;}
  .login-card{position:relative;z-index:2;display:flex;width:100%;max-width:1040px;background:#fce9e9;border-radius:28px;overflow:hidden;box-shadow:0 25px 45px -10px rgba(0,0,0,0.6);}
  .left-panel{width:57%;background:#fbe7e7;padding:48px 50px 42px 50px;display:flex;flex-direction:column;}
  .left-panel h2{font-family:'Montserrat',sans-serif;font-weight:700;font-size:22px;line-height:1.4;color:#1e1e1e;text-align:left;margin-bottom:32px;letter-spacing:-0.2px;}
  .left-panel h2 span{color:#c93d2b;}
  .input-group{margin-bottom:20px;}
  .input-group label{display:block;font-size:13px;font-weight:600;color:#2b2b2b;margin-bottom:6px;}
  #username,#password{width:100%;background:#f2f2f2;border:1.5px solid transparent;border-radius:12px;padding:14px 16px;font-size:14px;outline:none;transition:0.15s;font-family:'Open Sans',sans-serif;}
  #username:focus,#password:focus{border-color:#c0392b;background:#fff;box-shadow:0 0 0 3px rgba(192,57,43,0.15);}
  .password-header-row{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;}
  .toggle-btn{background:none;border:none;display:flex;align-items:center;gap:5px;font-size:12px;color:#4d4d4d;cursor:pointer;font-family:'Open Sans',sans-serif;padding:2px 5px;transition:color 0.2s;}
  .toggle-btn:hover{color:#a13124;}
  .toggle-btn svg{width:16px;height:16px;stroke:currentColor;fill:none;}
  .password-wrapper{position:relative;width:100%;}
  #password{padding-right:70px;}
  .hint-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;margin-top:14px;margin-bottom:8px;}
  .hint-item{display:flex;align-items:center;gap:7px;font-size:12px;color:#7a7a7a;transition:0.2s;}
  .hint-item::before{content:"";display:inline-block;width:7px;height:7px;background:#7a7a7a;border-radius:50%;flex-shrink:0;}
  .hint-item.valid{color:#2b7a4b;animation:glow 0.8s ease-in-out infinite alternate;}
  .hint-item.valid::before{background:#2b7a4b;}
  @keyframes glow{0%{text-shadow:0 0 2px #2b7a4b;}100%{text-shadow:0 0 12px #2b7a4b;}}
  .login-btn{background:#1c1c1c;border:none;width:100%;padding:16px 20px;border-radius:12px;color:white;font-family:'Montserrat',sans-serif;font-weight:700;font-size:16px;letter-spacing:1.2px;cursor:pointer;transition:background 0.2s;margin-bottom:18px;}
  .login-btn:hover{background:#971f13;}
  .already-row{text-align:center;margin:0 0 18px;}
  .already-row a{font-size:13px;color:#1f1f1f;font-weight:600;text-decoration:none;border-bottom:1px solid #202020;padding-bottom:1px;}
  .already-row a:hover{color:#b33a2b;border-color:#b33a2b;}
  .terms-note{text-align:center;font-size:11px;color:#7f7f7f;}
  .terms-note a{color:#505050;text-decoration:underline;}
  .terms-note a:hover{color:#b33a2b;}
  .right-panel{width:43%;background:#2f0d0d;}
  .right-panel img{width:100%;height:100%;object-fit:cover;display:block;}
  .message-banner{font-size:13px;padding:8px 14px;border-radius:30px;margin-bottom:16px;text-align:center;display:<?= $message ? 'block':'none' ?>;}
  .message-banner.error{background:#fce4e4;color:#ab1f1f;border:1px solid #f0b4b4;}
  .message-banner.success{background:#e4fce8;color:#1f6b35;border:1px solid #b4f0c2;}
  @media(max-width:750px){.login-card{flex-direction:column;}.left-panel{width:100%;}.right-panel{width:100%;height:250px;}.red-background-block{display:none;}}
</style>
</head>
<body>
<div class="outer">
  <div class="red-background-block"></div>
  <div class="login-card">

    <div class="left-panel">
      <h2>CREATE YOUR <span>ALERTANET</span><br>Account</h2>

      <div class="message-banner error" id="errorPlace"><?= htmlspecialchars($message) ?></div>

      <form method="POST" id="registerForm">

        <!-- Username -->
        <div class="input-group">
          <label for="username">Username</label>
          <input type="text" id="username" name="username"
                 value="<?= htmlspecialchars($_POST['username'] ?? '') ?>"
                 autocomplete="username" required>
        </div>

        <!-- Password -->
        <div class="input-group">
          <div class="password-header-row">
            <label for="password">Password</label>
            <button type="button" class="toggle-btn" onclick="togglePass()">
              <svg id="eyeIcon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
              </svg>
              <span id="toggleText">Hide</span>
            </button>
          </div>
          <div class="password-wrapper">
            <input type="password" id="password" name="password" autocomplete="new-password" required>
          </div>
          <div class="hint-grid">
            <span class="hint-item" id="hint-length">Use 8 or more characters</span>
            <span class="hint-item" id="hint-case">Use upper and lower case letters (e.g. Aa)</span>
            <span class="hint-item" id="hint-number">Use a number (e.g. 1234)</span>
            <span class="hint-item" id="hint-symbol">Use a symbol (e.g. !@#$)</span>
          </div>
        </div>

        <button type="submit" class="login-btn">Register</button>
      </form>

      <div class="already-row">
        Already have an account? <a href="login.php">Click Here.</a>
      </div>

      <div class="terms-note">
        By registering, you agree to the <a href="#">Terms of use</a> and <a href="#">Privacy Policy.</a>
      </div>
    </div>

    <div class="right-panel">
      <img src="alertanet.png" alt="AlertaNet – City Network Shield">
    </div>

  </div>
</div>

<script>
  // Toggle password visibility
  function togglePass() {
    const pwd = document.getElementById('password');
    const toggleText = document.getElementById('toggleText');
    const eyeIcon = document.getElementById('eyeIcon');
    const isPassword = pwd.type === 'password';
    pwd.type = isPassword ? 'text' : 'password';
    toggleText.innerText = isPassword ? 'Show' : 'Hide';
    eyeIcon.innerHTML = isPassword
      ? `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>`
      : `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>`;
  }

  // Password strength hints
  const passwordField = document.getElementById('password');

  passwordField.addEventListener('input', () => {
    const val = passwordField.value;
    toggle('hint-length', val.length >= 8);
    toggle('hint-case', /[a-z]/.test(val) && /[A-Z]/.test(val));
    toggle('hint-number', /[0-9]/.test(val));
    toggle('hint-symbol', /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(val));
  });

  function toggle(id, valid) {
    const el = document.getElementById(id);
    valid ? el.classList.add('valid') : el.classList.remove('valid');
  }

  // Client-side validation before submit
  document.getElementById('registerForm').addEventListener('submit', function(e) {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const banner = document.getElementById('errorPlace');

    if (!username || !password) {
      e.preventDefault();
      banner.textContent = 'All fields are required.';
      banner.style.display = 'block';
      return;
    }

    if (password.length < 8) {
      e.preventDefault();
      banner.textContent = 'Password must be at least 8 characters.';
      banner.style.display = 'block';
      return;
    }
  });
</script>
</body>
</html>