<?php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $reporter      = trim($_POST['reporter'] ?? '');
    $contact       = trim($_POST['contact'] ?? '');
    $location      = trim($_POST['location'] ?? '');
    $description   = trim($_POST['description'] ?? '');
    $timestamp     = date("c");
    $attachedImage = trim($_POST['attached_image'] ?? '');

    // Reporter name is optional — default to "Anonymous" if left blank
    $reporter = $reporter ?: 'Anonymous';

    if ($location && $description) {
        $payload = json_encode([
            "reporter"       => $reporter,
            "contact"        => $contact,
            "location"       => $location,
            "description"    => $description,
            "status"         => "Ongoing",
            "timestamp"      => $timestamp,
            "attached_image" => $attachedImage ?: null,
        ]);
        $options = ["http" => [
            "method"        => "POST",
            "header"        => "Content-Type: application/json\r\n",
            "content"       => $payload,
            "ignore_errors" => true,
        ]];
        $djangoHost = getenv('DJANGO_HOST') ?: 'django';
        $djangoPort = getenv('DJANGO_PORT') ?: '8000';
        $result     = file_get_contents("http://{$djangoHost}:{$djangoPort}/api/reports/", false, stream_context_create($options));
        $response   = json_decode($result, true);

        if (isset($response['id'])) {
            header("Location: /report/?success=" . $response['id']);
            exit;
        }
        $errorMsg = "Submission failed: " . ($result ?: "Could not reach server.");
    } else {
        $errorMsg = "Location and description are required.";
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

  /* ── T&C Modal ── */
  .tc-overlay {
    position: fixed; inset: 0; z-index: 9999;
    background: rgba(0,0,0,0.75);
    display: flex; align-items: center; justify-content: center; padding: 16px;
  }
  .tc-modal {
    background: #1a0a0a; border: 1px solid rgba(240,165,0,0.25); border-radius: 18px;
    width: 100%; max-width: 560px; max-height: 90vh;
    display: flex; flex-direction: column; overflow: hidden;
    box-shadow: 0 24px 64px rgba(0,0,0,0.6);
  }
  .tc-header { padding: 22px 26px 16px; border-bottom: 1px solid rgba(240,165,0,0.15); flex-shrink: 0; }
  .tc-logo-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
  .tc-logo-icon {
    width: 32px; height: 32px; border-radius: 8px;
    background: linear-gradient(135deg,#c0392b,#8b1a1a);
    display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0;
  }
  .tc-logo-name { font-family: 'Montserrat', sans-serif; font-size: 18px; font-weight: 800; color: #f0a500; letter-spacing: 1px; }
  .tc-title { font-family: 'Montserrat', sans-serif; font-size: 13px; font-weight: 700; color: #e8d5c4; margin-bottom: 2px; }
  .tc-subtitle { font-size: 11px; color: #a08080; }
  .tc-body { overflow-y: auto; padding: 20px 26px; flex: 1; }
  .tc-body::-webkit-scrollbar { width: 4px; }
  .tc-body::-webkit-scrollbar-thumb { background: #f0a50044; border-radius: 2px; }
  .tc-section { margin-bottom: 16px; }
  .tc-section-title {
    font-family: 'Montserrat', sans-serif; font-size: 11px; font-weight: 700;
    color: #f0a500; letter-spacing: 0.8px; text-transform: uppercase; margin-bottom: 5px;
  }
  .tc-section-body { font-size: 12px; color: #c9a8a8; line-height: 1.65; }
  .tc-divider { border: none; border-top: 1px solid rgba(240,165,0,0.1); margin: 4px 0 16px; }
  .tc-footer { padding: 16px 26px 20px; border-top: 1px solid rgba(240,165,0,0.12); flex-shrink: 0; }
  .tc-check-row { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 14px; cursor: pointer; }
  .tc-checkbox { width: 16px; height: 16px; border-radius: 4px; cursor: pointer; flex-shrink: 0; margin-top: 1px; accent-color: #f0a500; }
  .tc-check-label { font-size: 12px; color: #c9a8a8; line-height: 1.5; }
  .tc-check-label strong { color: #e8d5c4; }
  .tc-btn-row { display: flex; gap: 10px; }
  .tc-btn-agree {
    flex: 1; background: #f0a500; border: none; color: #1a0a0a;
    padding: 12px 24px; border-radius: 10px;
    font-family: 'Montserrat', sans-serif; font-size: 13px; font-weight: 700;
    letter-spacing: 0.8px; cursor: pointer; transition: background 0.2s;
  }
  .tc-btn-agree:hover:not(:disabled) { background: #ffbb22; }
  .tc-btn-agree:disabled { opacity: 0.4; cursor: not-allowed; }
  .tc-btn-decline {
    background: none; border: 1.5px solid rgba(255,255,255,0.12);
    color: #888; padding: 12px 20px; border-radius: 10px;
    font-family: 'Montserrat', sans-serif; font-size: 13px; font-weight: 600;
    cursor: pointer; transition: all 0.2s;
  }
  .tc-btn-decline:hover { border-color: rgba(192,57,43,0.5); color: #c0392b; }

  /* ── Report Form ── */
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
  .rf-loc-row { display: flex; gap: 8px; align-items: flex-start; }
  .rf-loc-row input { flex: 1; }
  .rf-loc-btn {
    background: #1c1c1c; border: none; color: #fff; padding: 11px 14px;
    border-radius: 10px; cursor: pointer; font-size: 18px; transition: background 0.2s; flex-shrink: 0;
  }
  .rf-loc-btn:hover { background: #c0392b; }
  .rf-loc-status { font-size: 11px; color: #888; margin-top: 4px; min-height: 16px; }
  .alert-success { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; border-radius: 10px; padding: 12px 16px; margin-bottom: 16px; font-size: 13px; }
  .alert-error   { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; border-radius: 10px; padding: 12px 16px; margin-bottom: 16px; font-size: 13px; }

  /* ── Image Upload ── */
  .rf-img-upload-zone {
    border: 2px dashed rgba(139,26,26,0.25); border-radius: 10px;
    padding: 20px 14px; text-align: center; cursor: pointer;
    transition: border-color 0.2s, background 0.2s; background: rgba(139,26,26,0.04);
  }
  .rf-img-upload-zone:hover { border-color: #f0a500; background: rgba(240,165,0,0.05); }
  .rf-img-upload-icon { font-size: 26px; margin-bottom: 6px; }
  .rf-img-upload-text { font-size: 12px; color: #666; margin-bottom: 3px; }
  .rf-img-upload-hint { font-size: 10.5px; color: #999; }
  .rf-img-preview-wrap {
    position: relative; border-radius: 10px; overflow: hidden;
    border: 1.5px solid rgba(139,26,26,0.2); background: #111;
  }
  .rf-img-preview { width: 100%; max-height: 220px; object-fit: contain; display: block; }
  .rf-img-remove-btn {
    position: absolute; top: 8px; right: 8px;
    background: rgba(0,0,0,0.65); border: 1.5px solid rgba(255,255,255,0.2);
    color: #fff; border-radius: 6px; padding: 4px 10px;
    font-size: 11px; font-family: 'Montserrat', sans-serif; font-weight: 600;
    cursor: pointer; transition: background 0.2s;
  }
  .rf-img-remove-btn:hover { background: rgba(192,57,43,0.85); }
  .rf-img-filename {
    padding: 6px 10px; font-size: 11px; color: #888;
    border-top: 1px solid rgba(139,26,26,0.12);
    font-family: monospace; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    background: #fbe7e7;
  }
</style>
</head>
<body>

<!-- ══ TERMS & CONDITIONS MODAL ══ -->
<div class="tc-overlay" id="tcOverlay">
  <div class="tc-modal">
    <div class="tc-header">
      <div class="tc-logo-row">
        <div class="tc-logo-icon">🚨</div>
        <div class="tc-logo-name">AlertaNet</div>
      </div>
      <div class="tc-title">Terms &amp; Conditions</div>
      <div class="tc-subtitle">Please read carefully before submitting a report</div>
    </div>
    <div class="tc-body">
      <div class="tc-section">
        <div class="tc-section-title">1. Purpose of This Form</div>
        <div class="tc-section-body">This report form is strictly for submitting emergency alerts and incidents that fall within the jurisdiction of barangay-level response. Examples include: neighborhood disturbances, minor accidents, public nuisance, local flooding, or community safety concerns.</div>
      </div>
      <hr class="tc-divider">
      <div class="tc-section">
        <div class="tc-section-title">2. Truthful &amp; Accurate Reporting</div>
        <div class="tc-section-body">You agree to provide truthful, accurate, and complete information. Filing a false report is a violation of community trust and may be subject to applicable local ordinances or laws.</div>
      </div>
      <hr class="tc-divider">
      <div class="tc-section">
        <div class="tc-section-title">3. Personal Information</div>
        <div class="tc-section-body">Your name and contact number will be collected solely for follow-up purposes by barangay officials. This information will not be shared with unauthorized third parties.</div>
      </div>
      <hr class="tc-divider">
      <div class="tc-section">
        <div class="tc-section-title">4. Image Attachments</div>
        <div class="tc-section-body">Any image you attach must be relevant to the reported incident. Do not submit images that are offensive, misleading, or unrelated to the report. Submitted images become part of the official barangay incident record.</div>
      </div>
      <hr class="tc-divider">
      <div class="tc-section">
        <div class="tc-section-title">5. Response Disclaimer</div>
        <div class="tc-section-body">AlertaNet facilitates the reporting process. Actual response times depend on the availability and capacity of barangay personnel. This platform does not replace emergency hotlines (911) for life-threatening situations.</div>
      </div>
      <hr class="tc-divider">
      <div class="tc-section">
        <div class="tc-section-title">6. Community Responsibility</div>
        <div class="tc-section-body">By submitting a report, you act as a responsible community member. Misuse of this platform to harass individuals or submit spam reports may result in being blocked from future use.</div>
      </div>
    </div>
    <div class="tc-footer">
      <label class="tc-check-row">
        <input type="checkbox" class="tc-checkbox" id="tcAgreeCheck" onchange="toggleAgreeBtn()">
        <span class="tc-check-label">
          I have read and agree to the <strong>AlertaNet Terms &amp; Conditions</strong>.
          I confirm that my report is truthful and relevant to barangay concerns.
        </span>
      </label>
      <div class="tc-btn-row">
        <button class="tc-btn-agree" id="tcAgreeBtn" disabled onclick="acceptTerms()">AGREE &amp; CONTINUE</button>
        <button class="tc-btn-decline" onclick="window.history.back()">Decline</button>
      </div>
    </div>
  </div>
</div>

<div class="rf-page-title">Report Form</div>
<div class="rf-page-sub">Submit a new alert or incident report</div>

<?php if (!empty($_GET['success'])): ?>
  <div class="alert-success">Report submitted successfully! ID: <?= htmlspecialchars($_GET['success']) ?></div>
<?php elseif (!empty($errorMsg)): ?>
  <div class="alert-error"><?= htmlspecialchars($errorMsg) ?></div>
<?php endif; ?>

<div class="rf-card">
  <form method="POST" action="" id="reportForm">
    <input type="hidden" name="attached_image" id="attachedImageData">
    <div class="rf-grid">

      <div class="rf-fg">
        <label>Reporter Name <span style="font-weight:400;color:#888;font-size:11px">(optional)</span></label>
        <input type="text" name="reporter" class="rf-fi" placeholder="Full name (leave blank for Anonymous)">
      </div>

      <div class="rf-fg">
        <label>Contact Number</label>
        <input type="tel" name="contact" class="rf-fi" placeholder="09XXXXXXXXX">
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
        <label>Exact Location / Landmark <span style="font-weight:400;color:#888;font-size:11px">(or tap 📍)</span></label>
        <div class="rf-loc-row">
          <input type="text" name="location" id="location" class="rf-fi" placeholder="Street, landmark, or specific area" required>
          <button type="button" class="rf-loc-btn" onclick="getLocation()" title="Use my location">📍</button>
        </div>
        <div class="rf-loc-status" id="loc-status"></div>
      </div>

      <div class="rf-fg full">
        <label>Attach Image&nbsp;<span style="font-weight:400;color:#888;font-size:11px">(optional — photo of the incident)</span></label>
        <div class="rf-img-upload-zone" id="imgUploadZone" onclick="document.getElementById('imgFileInput').click()">
          <div class="rf-img-upload-icon">📷</div>
          <div class="rf-img-upload-text">Click to attach a photo</div>
          <div class="rf-img-upload-hint">JPG, PNG, WEBP · max 10 MB</div>
        </div>
        <div class="rf-img-preview-wrap" id="imgPreviewWrap" style="display:none;">
          <img src="" alt="Attached" class="rf-img-preview" id="imgPreview">
          <button type="button" class="rf-img-remove-btn" onclick="removeImage()">✕ Remove</button>
          <div class="rf-img-filename" id="imgFilename"></div>
        </div>
        <input type="file" id="imgFileInput" accept="image/*" style="display:none" onchange="handleImageChange(event)">
      </div>

    </div>
    <button type="submit" class="rf-submit-btn">SUBMIT REPORT</button>
  </form>
</div>

<script>
function toggleAgreeBtn() {
  document.getElementById('tcAgreeBtn').disabled = !document.getElementById('tcAgreeCheck').checked;
}
function acceptTerms() {
  document.getElementById('tcOverlay').style.display = 'none';
}

function getLocation() {
  const status = document.getElementById('loc-status');
  const input  = document.getElementById('location');
  if (!navigator.geolocation) { status.textContent = 'Geolocation not supported.'; return; }
  status.textContent = '📡 Detecting location...';
  navigator.geolocation.getCurrentPosition(
    function(pos) {
      const lat = pos.coords.latitude, lon = pos.coords.longitude;
      status.textContent = '🔄 Getting address...';
      fetch('https://nominatim.openstreetmap.org/reverse?lat=' + lat + '&lon=' + lon + '&format=json')
        .then(r => r.json())
        .then(data => { input.value = data.display_name || (lat + ', ' + lon); status.textContent = '✅ Location detected'; })
        .catch(() => { input.value = lat + ', ' + lon; status.textContent = '✅ Location set'; });
    },
    function(err) {
      const msgs = { 1: 'Permission denied. Enter manually.', 2: 'Location unavailable.', 3: 'Timed out.' };
      status.textContent = '⚠️ ' + (msgs[err.code] || 'Could not get location.');
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}
window.addEventListener('load', function() { if (navigator.geolocation) getLocation(); });

function handleImageChange(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onloadend = function() {
    const base64 = reader.result;
    document.getElementById('attachedImageData').value = base64;
    document.getElementById('imgPreview').src = base64;
    document.getElementById('imgFilename').textContent = file.name;
    document.getElementById('imgUploadZone').style.display = 'none';
    document.getElementById('imgPreviewWrap').style.display = 'block';
  };
  reader.readAsDataURL(file);
}

function removeImage() {
  document.getElementById('attachedImageData').value = '';
  document.getElementById('imgPreview').src = '';
  document.getElementById('imgFilename').textContent = '';
  document.getElementById('imgFileInput').value = '';
  document.getElementById('imgPreviewWrap').style.display = 'none';
  document.getElementById('imgUploadZone').style.display = 'block';
}
</script>
</body>
</html>