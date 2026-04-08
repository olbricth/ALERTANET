<?php
session_start();
require_once 'config.php';

// Add reset columns to users table if not exist (safe to run multiple times)
$conn->query("ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token VARCHAR(64) DEFAULT NULL");
$conn->query("ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_expires DATETIME DEFAULT NULL");

$step    = 'request';
$message = '';
$token   = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');

    if (!$username) {
        $message = "Please enter your username.";
    } else {
        $stmt = $conn->prepare("SELECT id FROM users WHERE username = ?");
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $stmt->store_result();

        if ($stmt->num_rows === 1) {
            $stmt->bind_result($uid);
            $stmt->fetch();
            $stmt->close();

            // Generate a secure 8-character uppercase alphanumeric token
            $raw   = bin2hex(random_bytes(16));
            $token = strtoupper(substr($raw, 0, 8));
            $hash  = hash('sha256', $token);
            $exp   = date('Y-m-d H:i:s', strtotime('+30 minutes'));

            $upd = $conn->prepare("UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?");
            $upd->bind_param("ssi", $hash, $exp, $uid);
            $upd->execute();
            $upd->close();

            $_SESSION['reset_username'] = $username;
            $step = 'sent';
        } else {
            $stmt->close();
            $message = "No account found with that username.";
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>AlertaNet — Forgot Password</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  /* ── IDENTICAL base styles as login.php ── */
  *{margin:0;padding:0;box-sizing:border-box;}
  body{background:#710d0d;font-family:'Open Sans',sans-serif;display:flex;flex-direction:column;align-items:center;min-height:100vh;}
  .outer{width:100%;max-width:1150px;flex:1;display:flex;align-items:center;justify-content:center;padding:30px 20px;position:relative;}
  .red-background-block{position:absolute;left:0;top:0;bottom:0;width:54%;background:#710d0d;border-radius:0 40px 40px 0;z-index:0;}
  .login-card{position:relative;z-index:2;display:flex;width:100%;max-width:1040px;background:#fce9e9;border-radius:28px;overflow:hidden;box-shadow:0 25px 45px -10px rgba(0,0,0,0.6);}
  .left-panel{width:57%;background:#fbe7e7;padding:48px 50px 42px 50px;display:flex;flex-direction:column;}
  .left-panel h2{font-family:'Montserrat',sans-serif;font-weight:700;font-size:22px;line-height:1.4;color:#1e1e1e;text-align:left;margin-bottom:8px;}
  .left-panel h2 span{color:#c93d2b;}
  .page-desc{font-size:13px;color:#777;margin-bottom:28px;line-height:1.6;}
  .input-group{margin-bottom:20px;}
  .input-group label{display:block;font-size:13px;font-weight:600;color:#2b2b2b;margin-bottom:6px;}
  .input-group input{width:100%;background:#f2f2f2;border:1.5px solid transparent;border-radius:12px;padding:14px 16px;font-size:14px;outline:none;transition:0.15s;font-family:'Open Sans',sans-serif;}
  .input-group input:focus{border-color:#c0392b;background:#fff;box-shadow:0 0 0 3px rgba(192,57,43,0.15);}
  .login-btn{background:#1c1c1c;border:none;width:100%;padding:16px 20px;border-radius:12px;color:white;font-family:'Montserrat',sans-serif;font-weight:700;font-size:16px;letter-spacing:1.2px;cursor:pointer;transition:background 0.2s;margin-bottom:18px;}
  .login-btn:hover{background:#971f13;}
  .register-row{text-align:center;margin-bottom:14px;}
  .register-row a{font-size:13px;color:#1f1f1f;font-weight:600;text-decoration:none;border-bottom:1px solid #202020;padding-bottom:1px;}
  .register-row a:hover{color:#b33a2b;}
  .terms-note{text-align:center;font-size:11px;color:#7f7f7f;}
  .right-panel{width:43%;background:#2f0d0d;}
  .right-panel img{width:100%;height:100%;object-fit:cover;display:block;}
  .message-banner{background:#fce4e4;color:#ab1f1f;font-size:13px;padding:8px 14px;border-radius:30px;margin-bottom:16px;text-align:center;border:1px solid #f0b4b4;}
  @media(max-width:750px){.login-card{flex-direction:column;}.left-panel,.right-panel{width:100%;}.right-panel{height:220px;}.red-background-block{display:none;}}

  /* ── Steps indicator ── */
  .steps{display:flex;align-items:center;margin-bottom:28px;gap:0;}
  .step-item{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;font-family:'Montserrat',sans-serif;}
  .step-num{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0;}
  .step-num.active{background:#1c1c1c;color:#fff;}
  .step-num.done{background:#c0392b;color:#fff;}
  .step-num.pending{background:#ddd;color:#999;}
  .step-label{color:#999;font-size:11px;}
  .step-label.active{color:#1c1c1c;}
  .step-label.done{color:#c0392b;}
  .step-line{flex:1;height:2px;background:#ddd;margin:0 6px;min-width:20px;}
  .step-line.done{background:#c0392b;}

  /* ── Token display box ── */
  .token-box{background:#fff8e1;border:2px dashed #e6a817;border-radius:14px;padding:22px 18px;margin-bottom:22px;text-align:center;}
  .token-label-txt{font-size:10px;font-weight:700;color:#999;font-family:'Montserrat',sans-serif;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:10px;}
  .token-code{font-family:'Montserrat',sans-serif;font-size:34px;font-weight:800;color:#c0392b;letter-spacing:10px;user-select:all;}
  .token-note{font-size:11.5px;color:#999;margin-top:8px;line-height:1.55;}
  .copy-btn{margin-top:12px;background:#1c1c1c;border:none;color:#fff;padding:8px 22px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;font-family:'Montserrat',sans-serif;transition:background 0.2s;}
  .copy-btn:hover{background:#971f13;}
  .copy-btn.copied{background:#1e8449;}

  /* ── Success green button ── */
  .login-btn.green{background:#1c1c1c;}
  .login-btn.green:hover{background:#1e8449;}
</style>
</head>
<body>
<div class="outer">
  <div class="red-background-block"></div>
  <div class="login-card">
    <div class="left-panel">

      <?php if($step === 'request'): ?>

        <!-- STEP 1: Enter username -->
        <h2>FORGOT YOUR <span>PASSWORD?</span></h2>
        <p class="page-desc">Enter your username below. A reset code will be generated that you can use to set a new password.</p>

        <!-- Steps -->
        <div class="steps">
          <div class="step-item">
            <div class="step-num active">1</div>
            <span class="step-label active">Request</span>
          </div>
          <div class="step-line"></div>
          <div class="step-item">
            <div class="step-num pending">2</div>
            <span class="step-label">Get Code</span>
          </div>
          <div class="step-line"></div>
          <div class="step-item">
            <div class="step-num pending">3</div>
            <span class="step-label">Reset</span>
          </div>
        </div>

        <?php if($message): ?><div class="message-banner"><?= htmlspecialchars($message) ?></div><?php endif; ?>

        <form method="POST">
          <div class="input-group">
            <label for="username">Username</label>
            <input type="text" id="username" name="username"
                   value="<?= htmlspecialchars($_POST['username'] ?? '') ?>"
                   placeholder="Enter your username" autocomplete="username" required>
          </div>
          <button type="submit" class="login-btn">Generate Reset Code</button>
        </form>

        <div class="register-row"><a href="login.php">← Back to Login</a></div>

      <?php else: /* step === 'sent' */ ?>

        <!-- STEP 2: Show the generated token -->
        <h2>RESET CODE <span>GENERATED</span></h2>
        <p class="page-desc">Copy the code below and use it on the next page to reset your password. This code expires in <strong>30 minutes</strong>.</p>

        <!-- Steps -->
        <div class="steps">
          <div class="step-item">
            <div class="step-num done">✓</div>
            <span class="step-label done">Request</span>
          </div>
          <div class="step-line done"></div>
          <div class="step-item">
            <div class="step-num active">2</div>
            <span class="step-label active">Get Code</span>
          </div>
          <div class="step-line"></div>
          <div class="step-item">
            <div class="step-num pending">3</div>
            <span class="step-label">Reset</span>
          </div>
        </div>

        <div class="token-box">
          <div class="token-label-txt">Your Reset Code</div>
          <div class="token-code" id="tokenDisplay"><?= htmlspecialchars($token) ?></div>
          <div class="token-note">⚠️ Keep this code private. Do not share it with anyone.</div>
          <button class="copy-btn" id="copyBtn" onclick="copyToken()">Copy Code</button>
        </div>

        <a href="resetpassword.php" style="text-decoration:none">
          <button class="login-btn">Continue to Reset Password →</button>
        </a>

        <div class="register-row"><a href="login.php">← Back to Login</a></div>

      <?php endif; ?>

      <div class="terms-note">By using this system, you agree to the <a href="#" style="color:#505050;text-decoration:underline;">Terms of use</a> and <a href="#" style="color:#505050;text-decoration:underline;">Privacy Policy.</a></div>
    </div>
    <div class="right-panel"><img src="alertanet.png" alt="AlertaNet"></div>
  </div>
</div>
<script>
function copyToken(){
  const code=document.getElementById('tokenDisplay').textContent.trim();
  const btn=document.getElementById('copyBtn');
  function showCopied(){ btn.textContent='✓ Copied!'; btn.classList.add('copied'); setTimeout(()=>{btn.textContent='Copy Code';btn.classList.remove('copied');},2200); }
  if(navigator.clipboard){ navigator.clipboard.writeText(code).then(showCopied).catch(()=>fallback()); }
  else { fallback(); }
  function fallback(){
    const el=document.createElement('textarea'); el.value=code;
    document.body.appendChild(el); el.select(); document.execCommand('copy');
    document.body.removeChild(el); showCopied();
  }
}
</script>
</body>
</html>