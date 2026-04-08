<?php
session_start();
require_once 'config.php';

// Clear any leftover session
session_unset();
session_destroy();
session_start();

$errorMsg = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';

    if (!$username || !$password) {
        $errorMsg = "Please fill in all fields.";
    } else {
        $stmt = $conn->prepare("SELECT id, username, password, role FROM users WHERE username = ?");
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $stmt->store_result();

        if ($stmt->num_rows === 1) {
            $stmt->bind_result($id, $uname, $hashed, $role);
            $stmt->fetch();
            if (password_verify($password, $hashed)) {
                $_SESSION['username'] = $uname;
                $_SESSION['role'] = $role ?? 'User';
                header("Location: dashboard.php");
                exit;
            } else {
                $errorMsg = "Invalid username or password.";
            }
        } else {
            $errorMsg = "Invalid username or password.";
        }
        $stmt->close();
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>AlertaNet — Login</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  *{margin:0;padding:0;box-sizing:border-box;}
  body{background:#710d0d;font-family:'Open Sans',sans-serif;display:flex;flex-direction:column;align-items:center;min-height:100vh;}
  .outer{width:100%;max-width:1150px;flex:1;display:flex;align-items:center;justify-content:center;padding:30px 20px;position:relative;}
  .red-background-block{position:absolute;left:0;top:0;bottom:0;width:54%;background:#710d0d;border-radius:0 40px 40px 0;z-index:0;}
  .login-card{position:relative;z-index:2;display:flex;width:100%;max-width:1040px;background:#fce9e9;border-radius:28px;overflow:hidden;box-shadow:0 25px 45px -10px rgba(0,0,0,0.6);}
  .left-panel{width:57%;background:#fbe7e7;padding:48px 50px 42px 50px;display:flex;flex-direction:column;}
  .left-panel h2{font-family:'Montserrat',sans-serif;font-weight:700;font-size:22px;line-height:1.4;color:#1e1e1e;text-align:left;margin-bottom:32px;}
  .left-panel h2 span{color:#c93d2b;}
  .input-group{margin-bottom:20px;}
  .input-group label{display:block;font-size:13px;font-weight:600;color:#2b2b2b;margin-bottom:6px;}
  #username,#password{width:100%;background:#f2f2f2;border:1.5px solid transparent;border-radius:12px;padding:14px 16px;font-size:14px;outline:none;transition:0.15s;font-family:'Open Sans',sans-serif;}
  #username:focus,#password:focus{border-color:#c0392b;background:#fff;box-shadow:0 0 0 3px rgba(192,57,43,0.15);}
  .password-header-row{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;}
  .toggle-btn{background:none;border:none;display:flex;align-items:center;gap:5px;font-size:12px;color:#4d4d4d;cursor:pointer;font-family:'Open Sans',sans-serif;padding:2px 5px;transition:color 0.2s;}
  .toggle-btn:hover{color:#a13124;}
  .toggle-btn svg{width:16px;height:16px;stroke:currentColor;fill:none;}
  .hint-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;margin-top:14px;margin-bottom:8px;}
  .hint-item{display:flex;align-items:center;gap:7px;font-size:12px;color:#7a7a7a;transition:0.2s;}
  .hint-item::before{content:"";display:inline-block;width:7px;height:7px;background:#7a7a7a;border-radius:50%;flex-shrink:0;}
  .hint-item.valid{color:#2b7a4b;animation:glow 0.8s ease-in-out infinite alternate;}
  .hint-item.valid::before{background:#2b7a4b;}
  @keyframes glow{0%{text-shadow:0 0 2px #2b7a4b;}100%{text-shadow:0 0 12px #2b7a4b;}}
  .forgot-row{text-align:center;margin:12px 0 22px;}
  .forgot-row a{font-size:13px;color:#1f1f1f;font-weight:600;text-decoration:none;border-bottom:1px solid #202020;padding-bottom:1px;}
  .forgot-row a:hover{color:#b33a2b;border-color:#b33a2b;}
  .login-btn{background:#1c1c1c;border:none;width:100%;padding:16px 20px;border-radius:12px;color:white;font-family:'Montserrat',sans-serif;font-weight:700;font-size:16px;letter-spacing:1.2px;cursor:pointer;transition:background 0.2s;margin-bottom:14px;}
  .login-btn:hover{background:#971f13;}
  .register-row{text-align:center;margin-bottom:14px;}
  .register-row a{font-size:13px;color:#1f1f1f;font-weight:600;text-decoration:none;border-bottom:1px solid #202020;padding-bottom:1px;}
  .register-row a:hover{color:#b33a2b;}
  .terms-note{text-align:center;font-size:11px;color:#7f7f7f;}
  .terms-note a{color:#505050;text-decoration:underline;}
  .right-panel{width:43%;background:#2f0d0d;}
  .right-panel img{width:100%;height:100%;object-fit:cover;display:block;}
  .message-banner{background:#fce4e4;color:#ab1f1f;font-size:13px;padding:8px 14px;border-radius:30px;margin-bottom:16px;text-align:center;border:1px solid #f0b4b4;}
  @media(max-width:750px){.login-card{flex-direction:column;}.left-panel,.right-panel{width:100%;}.right-panel{height:220px;}.red-background-block{display:none;}}
</style>
</head>
<body>
<div class="outer">
  <div class="red-background-block"></div>
  <div class="login-card">
    <div class="left-panel">
      <h2>WELCOME TO <span>ALERTANET</span>,<br>Log in to your account</h2>
      <?php if($errorMsg): ?><div class="message-banner"><?=htmlspecialchars($errorMsg)?></div><?php endif; ?>
      <form method="POST" id="loginForm">
        <div class="input-group">
          <label for="username">Username</label>
          <input type="text" id="username" name="username" autocomplete="username" required>
        </div>
        <div class="input-group">
          <div class="password-header-row">
            <label for="password">Password</label>
            <button type="button" class="toggle-btn" onclick="togglePass()">
              <svg id="eyeIcon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
              </svg>
              <span id="toggleText">Hide</span>
            </button>
          </div>
          <input type="password" id="password" name="password" autocomplete="current-password" required>
          <div class="hint-grid">
            <span class="hint-item" id="hint-length">Use 8 or more characters</span>
            <span class="hint-item" id="hint-case">Use upper and lower case letters (e.g. Aa)</span>
            <span class="hint-item" id="hint-number">Use a number (e.g. 1234)</span>
          </div>
        </div>
        <!-- ✅ ONLY CHANGE: href updated to forgotpassword.php -->
        <div class="forgot-row">Forgot password? <a href="forgotpassword.php">Click Here.</a></div>
        <button type="submit" class="login-btn">Log In</button>
      </form>
      <div class="register-row">Don't have an account? <a href="register.php">Register Here.</a></div>
      <div class="terms-note">By logging in, you agree to the <a href="#">Terms of use</a> and <a href="#">Privacy Policy.</a></div>
    </div>
    <div class="right-panel"><img src="alertanet.png" alt="AlertaNet"></div>
  </div>
</div>
<script>
function togglePass(){
  const pwd=document.getElementById('password'),tt=document.getElementById('toggleText'),ei=document.getElementById('eyeIcon'),ip=pwd.type==='password';
  pwd.type=ip?'text':'password';tt.innerText=ip?'Show':'Hide';
  ei.innerHTML=ip?'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>':'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>';
}
const pf=document.getElementById('password');
pf.addEventListener('input',()=>{
  const v=pf.value;
  v.length>=8?document.getElementById('hint-length').classList.add('valid'):document.getElementById('hint-length').classList.remove('valid');
  /[a-z]/.test(v)&&/[A-Z]/.test(v)?document.getElementById('hint-case').classList.add('valid'):document.getElementById('hint-case').classList.remove('valid');
  /[0-9]/.test(v)?document.getElementById('hint-number').classList.add('valid'):document.getElementById('hint-number').classList.remove('valid');
});
</script>
</body>
</html>