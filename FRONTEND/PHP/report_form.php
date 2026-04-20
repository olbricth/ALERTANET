<?php
// Must run before ANY output so header() redirect works
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $reporter    = trim($_POST['reporter'] ?? '');
    $contact     = trim($_POST['contact'] ?? '');
    $location    = trim($_POST['location'] ?? '');
    $description = trim($_POST['description'] ?? '');
    $timestamp   = date("c");

    if ($reporter && $location && $description) {
        $payload = json_encode([
            "reporter"    => $reporter,
            "contact"     => $contact,
            "location"    => $location,
            "description" => $description,
            "status"      => "Ongoing",
            "timestamp"   => $timestamp,
        ]);
        $options = ["http" => [
            "method"        => "POST",
            "header"        => "Content-Type: application/json\r\n",
            "content"       => $payload,
            "ignore_errors" => true,
        ]];
        $djangoHost = getenv('DJANGO_HOST') ?: 'django';
        $djangoPort = getenv('DJANGO_PORT') ?: '8000';
        $djangoPath = getenv('DJANGO_PATH') ?: '';
        $result     = file_get_contents("http://{$djangoHost}:{$djangoPort}{$djangoPath}/api/reports/", false, stream_context_create($options));
        $response   = json_decode($result, true);

        if (isset($response['id'])) {
            header("Location: " . $_SERVER['PHP_SELF'] . "?success=" . $response['id']);
            exit;
        }
        // on failure, fall through and show error below
        $errorMsg = "Submission failed: " . ($result ?: "Could not reach server.");
    } else {
        $errorMsg = "Reporter name, location, and description are required.";
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>AlertaNet - Report Form</title>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #904a00; font-family: 'Open Sans', sans-serif; min-height: 100vh; padding: 24px; }
  .rf-page-title { font-family: 'Montserrat', sans-serif; font-size: 20px; font-weight: 800; color: #f0a500; margin-bottom: 6px; }
  .rf-page-sub { font-size: 12px; color: #c9a8a8; margin-bottom: 24px; }
  .rf-card { background: #fbe7e7; border: 1px solid rgba(139,26,26,0.15); border-radius: 16px; padding: 28px; max-width: 620px; }
  .rf-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  @media(max-width: 600px) { .rf-grid { grid-template-columns: 1fr; } }
  .rf-fg { display: flex; flex-direction: column; gap: 6px; }
  .rf-fg.full { grid-column: 1 / -1; }
  .rf-fg label { font-size: 12px; font-weight: 600; color: #444; }
  .rf-fi, .rf-ft {
    background: rgba(139,26,26,0.05); border: 1.5px solid rgba(139,26,26,0.15);
    border-radius: 10px; padding: 11px 14px; color: #222; font-size: 13px;
    outline: none; font-family: 'Open Sans', sans-serif; transition: border-color 0.2s; width: 100%;
  }
  .rf-fi:focus, .rf-ft:focus { border-color: #f0a500; background: #fff; }
  .rf-fi[readonly] { opacity: 0.65; cursor: not-allowed; font-family: monospace; font-size: 12px; }
  .rf-ft { resize: vertical; min-height: 100px; }
  .rf-fi::placeholder, .rf-ft::placeholder { color: #999; }
  .rf-submit-btn {
    background: #1c1c1c; border: none; color: #fff; padding: 13px 32px;
    border-radius: 10px; font-family: 'Montserrat', sans-serif; font-size: 14px;
    font-weight: 700; letter-spacing: 1px; cursor: pointer; transition: background 0.2s; margin-top: 8px;
  }
  .rf-submit-btn:hover { background: #c0392b; }
  .alert-success { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; border-radius: 10px; padding: 12px 16px; margin-bottom: 16px; font-size: 13px; }
  .alert-error   { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; border-radius: 10px; padding: 12px 16px; margin-bottom: 16px; font-size: 13px; }
</style>
</head>
<body>

<div class="rf-page-title">Report Form</div>
<div class="rf-page-sub">Submit a new alert or incident report</div>

<?php if (!empty($_GET['success'])): ?>
  <div class="alert-success">Report submitted successfully! ID: <?= htmlspecialchars($_GET['success']) ?></div>
<?php elseif (!empty($errorMsg)): ?>
  <div class="alert-error"><?= htmlspecialchars($errorMsg) ?></div>
<?php endif; ?>

<div class="rf-card">
  <form method="POST" action="">
    <div class="rf-grid">

      <div class="rf-fg">
        <label>Reporter Name</label>
        <input type="text" name="reporter" class="rf-fi" placeholder="Full name" required
               value="<?= htmlspecialchars($_POST['reporter'] ?? '') ?>">
      </div>

      <div class="rf-fg">
        <label>Contact Number</label>
        <input type="tel" name="contact" class="rf-fi" placeholder="09XXXXXXXXX"
               value="<?= htmlspecialchars($_POST['contact'] ?? '') ?>">
      </div>

      <div class="rf-fg full">
        <label>Date &amp; Time <span style="font-weight:400;color:#888;font-size:11px">(auto-filled)</span></label>
        <input type="text" class="rf-fi" value="<?= date('F j, Y, g:i:s A') ?>" readonly>
      </div>

      <div class="rf-fg full">
        <label>Incident Description</label>
        <textarea name="description" class="rf-ft" placeholder="Describe the incident in detail..." required></textarea>
      </div>

      <div class="rf-fg full">
        <label>Exact Location / Landmark</label>
        <input type="text" name="location" class="rf-fi" placeholder="Street, landmark, or specific area" required
               value="<?= htmlspecialchars($_POST['location'] ?? '') ?>">
      </div>

    </div>
    <button type="submit" class="rf-submit-btn">SUBMIT REPORT</button>
  </form>
</div>

</body>
</html>
