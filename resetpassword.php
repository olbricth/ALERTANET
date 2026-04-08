<?php
session_start();
require_once 'config.php';

$step    = 'verify';   // verify | newpass | success | expired
$message = '';
$prefill_username = $_SESSION['reset_username'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    // ── STEP A: Verify token ──
    if (isset($_POST['token']) && !isset($_POST['new_password'])) {
        $username = trim($_POST['username'] ?? '');
        $token    = strtoupper(trim($_POST['token'] ?? ''));

        if (!$username || !$token) {
            $message = "Please fill in all fields.";
        } else {
            $hash = hash('sha256', $token);
            $now  = date('Y-m-d H:i:s');

            $stmt = $conn->prepare(
                "SELECT id FROM users WHERE username = ? AND reset_token = ? AND reset_expires > ?"
            );
            $stmt->bind_param("sss", $username, $hash, $now);
            $stmt->execute();
            $stmt->store_result();

            if ($stmt->num_rows === 1) {
                $stmt->bind_result($uid);
                $stmt->fetch();
                $stmt->close();
                $_SESSION['reset_username'] = $username;
                $_SESSION['reset_verified'] = true;
                $_SESSION['reset_uid']      = $uid;
                $step = 'newpass';
            } else {
                $stmt->close();
                // Check if it exists but expired
                $chk = $conn->prepare("SELECT reset_expires FROM users WHERE username = ? AND reset_token = ?");
                $chk->bind_param("ss", $username, $hash);
                $chk->execute();
                $chk->store_result();
                $step = ($chk->num_rows === 1) ? 'expired' : 'verify';
                if ($step === 'verify') $message = "Invalid username or reset code. Please check and try again.";
                $chk->close();
            }
        }
    }

    // ── STEP B: Save new password ──
    elseif (isset($_POST['new_password'])) {
        if (empty($_SESSION['reset_verified']) || empty($_SESSION['reset_uid'])) {
            $message = "Session expired. Please start over.";
            $step    = 'verify';
        } else {
            $newPass = $_POST['new_password']     ?? '';
            $conPass = $_POST['confirm_password'] ?? '';

            if (strlen($newPass) < 8) {
                $message = "Password must be at least 8 characters.";
                $step    = 'newpass';
            } elseif ($newPass !== $conPass) {
                $message = "Passwords do not match.";
                $step    = 'newpass';
            } else {
                $hashed = password_hash($newPass, PASSWORD_DEFAULT);
                $uid    = $_SESSION['reset_uid'];
                $upd = $conn->prepare(
                    "UPDATE users SET password = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?"
                );
                $upd->bind_param("si", $hashed, $uid);
                $upd->execute();
                $upd->close();
                unset($_SESSION['reset_username'], $_SESSION['reset_verified'], $_SESSION['reset_uid']);
                $step = 'success';
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>AlertaNet — Reset Password</title>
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
  .input-group input{width:100%;background:#f2f2f2;border:1.5px solid transparent;border-radius:12px;padding:14px 16px;font-size:14px;outline:none;transition:0.15s;font-family:'Open Sans',sans-serif;color:#1c1c1c;}
  .input-group input:focus{border-color:#c0392b;background:#fff;box-shadow:0 0 0 3px rgba(192,57,43,0.15);}
  .input-group input.token-input{text-align:center;letter-spacing:8px;font-size:22px;font-family:'Montserrat',sans-serif;font-weight:700;text-transform:uppercase;}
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
  .login-btn{background:#1c1c1c;border:none;width:100%;padding:16px 20px;border-radius:12px;color:white;font-family:'Montserrat',sans-serif;font-weight:700;font-size:16px;letter-spacing:1.2px;cursor:pointer;transition:background 0.2s;margin-bottom:14px;}
  .login-btn:hover{background:#971f13;}
  .login-btn.success-btn{background:#155d27;}
  .login-btn.success-btn:hover{background:#1e8449;}
  .register-row{text-align:center;margin-bottom:14px;}
  .register-row a{font-size:13px;color:#1f1f1f;font-weight:600;text-decoration:none;border-bottom:1px solid #202020;padding-bottom:1px;}
  .register-row a:hover{color:#b33a2b;}
  .terms-note{text-align:center;font-size:11px;color:#7f7f7f;}
  .right-panel{width:43%;background:#2f0d0d;}
  .right-panel img{width:100%;height:100%;object-fit:cover;display:block;}
  .message-banner{background:#fce4e4;color:#ab1f1f;font-size:13px;padding:8px 14px;border-radius:30px;margin-bottom:16px;text-align:center;border:1px solid #f0b4b4;}
  .success-banner{background:#e6f9ee;color:#1e6b35;font-size:13px;padding:8px 14px;border-radius:30px;margin-bottom:16px;text-align:center;border:1px solid #a8d9b5;}
  .warning-banner{background:#fff8e1;color:#7d5a00;font-size:13px;padding:8px 14px;border-radius:30px;margin-bottom:16px;text-align:center;border:1px solid #f0d56e;}
  @media(max-width:750px){.login-card{flex-direction:column;}.left-panel,.right-panel{width:100%;}.right-panel{height:220px;}.red-background-block{display:none;}}

  /* Steps */
  .steps{display:flex;align-items:center;margin-bottom:28px;gap:0;}
  .step-item{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;font-family:'Montserrat',sans-serif;}
  .step-num{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0;}
  .step-num.active{background:#1c1c1c;color:#fff;}
  .step-num.done{background:#c0392b;color:#fff;}
  .step-num.done-green{background:#1e8449;color:#fff;}
  .step-num.pending{background:#ddd;color:#999;}
  .step-label{color:#999;font-size:11px;}
  .step-label.active{color:#1c1c1c;}
  .step-label.done{color:#c0392b;}
  .step-label.done-green{color:#1e8449;}
  .step-line{flex:1;height:2px;background:#ddd;margin:0 6px;min-width:20px;}
  .step-line.done{background:#c0392b;}
  .step-line.done-green{background:#1e8449;}

  /* Mismatch error */
  .match-err{font-size:12px;color:#c0392b;margin-top:5px;display:none;}
</style>
</head>
<body>
<div class="outer">
  <div class="red-background-block"></div>
  <div class="login-card">
    <div class="left-panel">

      <?php if ($step === 'verify'): ?>
      <!-- ══ STEP 2: Enter username + reset code ══ -->
      <h2>ENTER YOUR <span>RESET CODE</span></h2>
      <p class="page-desc">Enter your username and the 8-character reset code you copied from the previous step.</p>

      <div class="steps">
        <div class="step-item"><div class="step-num done">✓</div><span class="step-label done">Request</span></div>
        <div class="step-line done"></div>
        <div class="step-item"><div class="step-num done">✓</div><span class="step-label done">Get Code</span></div>
        <div class="step-line"></div>
        <div class="step-item"><div class="step-num active">3</div><span class="step-label active">Reset</span></div>
      </div>

      <?php if($message): ?><div class="message-banner"><?= htmlspecialchars($message) ?></div><?php endif; ?>

      <form method="POST">
        <div class="input-group">
          <label for="username">Username</label>
          <input type="text" id="username" name="username"
                 value="<?= htmlspecialchars($prefill_username ?: ($_POST['username'] ?? '')) ?>"
                 placeholder="Enter your username" required>
        </div>
        <div class="input-group">
          <label for="token">Reset Code</label>
          <input type="text" id="token" name="token" class="token-input"
                 value="<?= htmlspecialchars($_POST['token'] ?? '') ?>"
                 placeholder="XXXXXXXX" maxlength="8"
                 oninput="this.value=this.value.toUpperCase().replace(/[^A-Z0-9]/g,'')" required>
        </div>
        <button type="submit" class="login-btn">Verify Code</button>
      </form>

      <div class="register-row">
        <a href="forgotpassword.php">← Request a new code</a>
        &nbsp;&nbsp;|&nbsp;&nbsp;
        <a href="login.php">Back to Login</a>
      </div>

      <?php elseif ($step === 'newpass'): ?>
      <!-- ══ STEP 3: Set new password ══ -->
      <h2>SET YOUR NEW <span>PASSWORD</span></h2>
      <p class="page-desc">Code verified! Create a strong new password for your account.</p>

      <div class="steps">
        <div class="step-item"><div class="step-num done">✓</div><span class="step-label done">Request</span></div>
        <div class="step-line done"></div>
        <div class="step-item"><div class="step-num done">✓</div><span class="step-label done">Get Code</span></div>
        <div class="step-line done"></div>
        <div class="step-item"><div class="step-num active">3</div><span class="step-label active">Reset</span></div>
      </div>

      <?php if($message): ?><div class="message-banner"><?= htmlspecialchars($message) ?></div><?php endif; ?>

      <form method="POST" onsubmit="return validatePasswords()">
        <div class="input-group">
          <div class="password-header-row">
            <label for="new_password">New Password</label>
            <button type="button" class="toggle-btn" onclick="toggleNew()">
              <svg id="eyeNew" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
              </svg>
              <span id="toggleNewText">Hide</span>
            </button>
          </div>
          <input type="password" id="new_password" name="new_password"
                 placeholder="Enter new password" oninput="checkStrength(this.value)" required>
          <div class="hint-grid">
            <span class="hint-item" id="h-len">Use 8 or more characters</span>
            <span class="hint-item" id="h-case">Upper and lower case (e.g. Aa)</span>
            <span class="hint-item" id="h-num">Use a number (e.g. 1234)</span>
            <span class="hint-item" id="h-sym">Use a symbol (e.g. !@#$)</span>
          </div>
        </div>
        <div class="input-group">
          <div class="password-header-row">
            <label for="confirm_password">Confirm Password</label>
            <button type="button" class="toggle-btn" onclick="toggleConfirm()">
              <svg id="eyeConf" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
              </svg>
              <span id="toggleConfText">Hide</span>
            </button>
          </div>
          <input type="password" id="confirm_password" name="confirm_password"
                 placeholder="Re-enter new password" oninput="checkMatch()" required>
          <div class="match-err" id="match-err">⚠ Passwords do not match</div>
        </div>
        <button type="submit" class="login-btn">Save New Password</button>
      </form>

      <div class="register-row"><a href="login.php">← Back to Login</a></div>

      <?php elseif ($step === 'expired'): ?>
      <!-- ══ EXPIRED ══ -->
      <h2>CODE <span>EXPIRED</span></h2>
      <p class="page-desc">Your reset code has expired. Reset codes are only valid for <strong>30 minutes</strong>. Please request a new one.</p>

      <div class="steps">
        <div class="step-item"><div class="step-num done">✓</div><span class="step-label done">Request</span></div>
        <div class="step-line done"></div>
        <div class="step-item"><div class="step-num done">✓</div><span class="step-label done">Get Code</span></div>
        <div class="step-line"></div>
        <div class="step-item"><div class="step-num pending">3</div><span class="step-label">Reset</span></div>
      </div>

      <div class="warning-banner">⚠️ This reset code has expired. Please request a new code.</div>

      <a href="forgotpassword.php" style="text-decoration:none">
        <button class="login-btn">Request a New Code →</button>
      </a>
      <div class="register-row"><a href="login.php">← Back to Login</a></div>

      <?php else: /* success */ ?>
      <!-- ══ SUCCESS ══ -->
      <h2>PASSWORD <span>RESET!</span></h2>
      <p class="page-desc">Your password has been successfully updated. You can now log in with your new password.</p>

      <div class="steps">
        <div class="step-item"><div class="step-num done-green">✓</div><span class="step-label done-green">Request</span></div>
        <div class="step-line done-green"></div>
        <div class="step-item"><div class="step-num done-green">✓</div><span class="step-label done-green">Get Code</span></div>
        <div class="step-line done-green"></div>
        <div class="step-item"><div class="step-num done-green">✓</div><span class="step-label done-green">Reset</span></div>
      </div>

      <div class="success-banner">✅ Password updated successfully! You may now log in.</div>

      <a href="login.php" style="text-decoration:none">
        <button class="login-btn success-btn">Go to Login →</button>
      </a>

      <?php endif; ?>

      <div class="terms-note">By using this system, you agree to the <a href="#" style="color:#505050;text-decoration:underline;">Terms of use</a> and <a href="#" style="color:#505050;text-decoration:underline;">Privacy Policy.</a></div>
    </div>
    <div class="right-panel"><img src="alertanet.png" alt="AlertaNet"></div>
  </div>
</div>
<script>
// Password strength hints
function checkStrength(v){
  document.getElementById('h-len').classList.toggle('valid',v.length>=8);
  document.getElementById('h-case').classList.toggle('valid',/[a-z]/.test(v)&&/[A-Z]/.test(v));
  document.getElementById('h-num').classList.toggle('valid',/[0-9]/.test(v));
  document.getElementById('h-sym').classList.toggle('valid',/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(v));
  checkMatch();
}
// Match check
function checkMatch(){
  const p=document.getElementById('new_password')?.value||'';
  const c=document.getElementById('confirm_password')?.value||'';
  const e=document.getElementById('match-err');
  if(e) e.style.display=(c.length>0&&p!==c)?'block':'none';
}
// Prevent submit if mismatch
function validatePasswords(){
  const p=document.getElementById('new_password').value;
  const c=document.getElementById('confirm_password').value;
  if(p!==c){ document.getElementById('match-err').style.display='block'; return false; }
  if(p.length<8){ return false; }
  return true;
}
// Toggle new password
function toggleNew(){
  const f=document.getElementById('new_password'),t=document.getElementById('toggleNewText'),e=document.getElementById('eyeNew'),ip=f.type==='password';
  f.type=ip?'text':'password'; t.innerText=ip?'Show':'Hide';
  e.innerHTML=ip?'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>':'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>';
}
// Toggle confirm password
function toggleConfirm(){
  const f=document.getElementById('confirm_password'),t=document.getElementById('toggleConfText'),e=document.getElementById('eyeConf'),ip=f.type==='password';
  f.type=ip?'text':'password'; t.innerText=ip?'Show':'Hide';
  e.innerHTML=ip?'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>':'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>';
}
</script>
</body>
</html>