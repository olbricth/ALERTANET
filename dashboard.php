<?php
session_start();
if (!isset($_SESSION['username'])) { header("Location: login.php"); exit; }
require_once 'config.php';

$currentUser = $_SESSION['username'];
$currentRole = 'Admin'; // Admin dashboard

// ════════════════════════════════════════════════════════════
// AJAX HANDLERS — handle fetch() calls from JavaScript
// These run before any HTML is output
// ════════════════════════════════════════════════════════════

// ── POST: Submit a new report ─────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'submit_report') {
    header('Content-Type: application/json');
    $reporter    = trim($_POST['reporter']    ?? '');
    $contact     = trim($_POST['contact']     ?? '');
    $description = trim($_POST['description'] ?? '');
    $location    = trim($_POST['location']    ?? '');

    if (!$reporter || !$description || !$location) {
        echo json_encode(['success' => false, 'error' => 'Reporter, description, and location are required.']);
        exit;
    }

    $status      = 'ongoing';
    $submittedBy = $currentUser;

    $stmt = $conn->prepare("INSERT INTO reports (reporter, contact, description, location, status, submitted_by) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssss", $reporter, $contact, $description, $location, $status, $submittedBy);

    if ($stmt->execute()) {
        $newId = $stmt->insert_id;
        echo json_encode([
            'success' => true,
            'report'  => [
                'id'           => $newId,
                'reporter'     => $reporter,
                'contact'      => $contact,
                'desc'         => $description,
                'location'     => $location,
                'status'       => $status,
                'date'         => date('F j, Y g:i:s A'),
                'iso'          => date('c'),
                'submitted_by' => $submittedBy,
            ]
        ]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Database error: ' . $stmt->error]);
    }
    $stmt->close();
    exit;
}

// ── POST: Update report status ────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'update_status') {
    header('Content-Type: application/json');
    $id     = intval($_POST['id']     ?? 0);
    $status = trim($_POST['status']   ?? '');
    $allowed = ['ongoing', 'solved', 'archived', 'ignored'];

    if (!$id || !in_array($status, $allowed)) {
        echo json_encode(['success' => false, 'error' => 'Invalid request.']);
        exit;
    }

    $stmt = $conn->prepare("UPDATE reports SET status = ? WHERE id = ?");
    $stmt->bind_param("si", $status, $id);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'id' => $id, 'status' => $status]);
    } else {
        echo json_encode(['success' => false, 'error' => $stmt->error]);
    }
    $stmt->close();
    exit;
}

// ── GET: Fetch all reports as JSON ────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['action']) && $_GET['action'] === 'get_reports') {
    header('Content-Type: application/json');
    $result  = $conn->query("SELECT * FROM reports ORDER BY submitted_at DESC");
    $reports = [];
    while ($row = $result->fetch_assoc()) {
        $reports[] = [
            'id'       => (int)$row['id'],
            'reporter' => $row['reporter'],
            'contact'  => $row['contact']     ?? '',
            'desc'     => $row['description'] ?? '',
            'location' => $row['location']    ?? '',
            'status'   => $row['status'],
            'date'     => date('F j, Y g:i:s A', strtotime($row['submitted_at'])),
            'iso'      => $row['submitted_at'],
        ];
    }
    echo json_encode($reports);
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>AlertaNet — Dashboard</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<!-- Leaflet CSS & JS -->
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
*{margin:0;padding:0;box-sizing:border-box;}
:root{
  --bg:#904a00;
  --sidebar:#430a0a;
  --gold:#f0a500;
  --card:#fbe7e7;
  --card-border:rgba(139,26,26,0.15);
  --text-light:#f5e6e6;
  --text-muted:#c9a8a8;
  --red-bright:#c0392b;
  --red-accent:#e74c3c;
  --sidebar-w:230px;
  --topbar-h:56px;
}
html,body{height:100%;font-family:'Open Sans',sans-serif;background:var(--bg);color:var(--text-light);}
.app{display:flex;height:100vh;overflow:hidden;}

/* ── SIDEBAR ── */
.sidebar{width:var(--sidebar-w);background:var(--sidebar);display:flex;flex-direction:column;flex-shrink:0;border-right:1px solid rgba(240,165,0,0.12);z-index:10;transition:width .25s ease;overflow:hidden;}
.sidebar.collapsed{width:0;}
.sidebar-brand{padding:24px 18px 16px;display:flex;flex-direction:column;align-items:center;border-bottom:1px solid rgba(240,165,0,0.15);white-space:nowrap;}
.sidebar-brand img.logo-icon{width:80px;height:auto;margin-bottom:8px;}
.sidebar-brand img.logo-text{width:120px;height:auto;}
.sidebar-nav{flex:1;padding:14px 0;overflow-y:auto;overflow-x:hidden;white-space:nowrap;}
.sidebar-nav::-webkit-scrollbar{width:3px;}
.sidebar-nav::-webkit-scrollbar-thumb{background:var(--red-bright);border-radius:2px;}
.nav-label{font-size:9px;font-family:'Montserrat',sans-serif;font-weight:700;letter-spacing:2px;color:var(--text-muted);padding:10px 20px 4px;text-transform:uppercase;}
.nav-item{display:flex;align-items:center;gap:10px;padding:10px 20px;font-size:13px;font-weight:500;color:var(--text-muted);cursor:pointer;border-left:3px solid transparent;transition:all .2s;user-select:none;}
.nav-item:hover{background:rgba(255,255,255,.06);color:var(--text-light);}
.nav-item.active{background:rgba(240,165,0,.1);color:var(--gold);border-left-color:var(--gold);font-weight:600;}
.nav-item svg{width:16px;height:16px;flex-shrink:0;stroke:currentColor;fill:none;}
.nav-div{height:1px;background:rgba(255,255,255,.07);margin:8px 16px;}
.sidebar-footer{padding:14px 16px;border-top:1px solid rgba(240,165,0,.12);display:flex;align-items:center;gap:10px;white-space:nowrap;}
.user-avatar{width:34px;height:34px;border-radius:50%;background:var(--red-bright);border:2px solid var(--gold);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:var(--gold);flex-shrink:0;}
.user-info{flex:1;min-width:0;}
.user-info .name{font-size:12px;font-weight:600;color:var(--text-light);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.user-info .role{font-size:10px;color:var(--text-muted);}
.chevron svg{width:14px;height:14px;stroke:var(--text-muted);fill:none;}

/* ── MAIN ── */
.main{flex:1;display:flex;flex-direction:column;overflow:hidden;}

/* ── TOPBAR ── */
.topbar{height:var(--topbar-h);background:var(--sidebar);display:flex;align-items:center;padding:0 20px;gap:14px;border-bottom:1px solid rgba(240,165,0,.12);flex-shrink:0;position:relative;}
.hamburger{background:none;border:none;cursor:pointer;display:flex;flex-direction:column;gap:5px;padding:4px;flex-shrink:0;}
.hamburger span{display:block;width:20px;height:2px;background:var(--text-muted);border-radius:2px;transition:all .25s;}
.hamburger:hover span{background:var(--gold);}
.search-box{flex:1;max-width:480px;background:var(--card);border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:8px 14px;display:flex;align-items:center;gap:8px;}
.search-box input{background:none;border:none;outline:none;color:#333;font-size:13px;flex:1;font-family:'Open Sans',sans-serif;}
.search-box input::placeholder{color:#999;}
.search-box svg{width:15px;height:15px;stroke:#999;fill:none;flex-shrink:0;}
.topbar-right{margin-left:auto;display:flex;align-items:center;gap:14px;}
.topbar-logo img{height:28px;width:auto;}
.notif-btn{position:relative;background:none;border:none;cursor:pointer;color:var(--text-muted);padding:4px;transition:color .2s;}
.notif-btn:hover{color:var(--gold);}
.notif-btn svg{width:20px;height:20px;stroke:currentColor;fill:none;}
.notif-badge{position:absolute;top:0;right:0;width:16px;height:16px;background:var(--red-accent);border-radius:50%;font-size:9px;font-weight:700;color:#fff;display:flex;align-items:center;justify-content:center;}
.logout-btn{background:var(--card);border:1px solid rgba(255,255,255,.15);color:#1c1c1c;padding:7px 18px;border-radius:8px;font-family:'Montserrat',sans-serif;font-size:12px;font-weight:700;letter-spacing:.8px;cursor:pointer;transition:all .2s;}
.logout-btn:hover{background:var(--red-bright);color:#fff;}

/* ── SEARCH RESULTS ── */
.search-results{position:absolute;top:calc(var(--topbar-h) + 6px);left:80px;width:440px;max-height:400px;overflow-y:auto;background:#fff;border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,0.35);z-index:999;display:none;}
.search-results.open{display:block;}
.sr-header{padding:10px 16px 6px;font-size:10px;font-weight:700;color:#888;font-family:'Montserrat',sans-serif;letter-spacing:1px;text-transform:uppercase;border-bottom:1px solid #f0e0e0;}
.sr-item{padding:10px 16px;display:flex;align-items:center;gap:12px;cursor:pointer;border-bottom:1px solid #faeaea;transition:background .15s;}
.sr-item:last-child{border-bottom:none;}
.sr-item:hover{background:#fef3f3;}
.sr-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0;}
.sr-dot.ongoing{background:#2980b9;}.sr-dot.solved{background:#27ae60;}.sr-dot.archived{background:#95a5a6;}.sr-dot.ignored{background:#bbb;}
.sr-info{flex:1;min-width:0;}
.sr-name{font-size:13px;font-weight:600;color:#1c1c1c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.sr-meta{font-size:11px;color:#888;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.sr-badge{font-size:10px;font-weight:700;padding:2px 8px;border-radius:10px;flex-shrink:0;font-family:'Montserrat',sans-serif;}
.sr-badge.ongoing{background:rgba(41,128,185,.15);color:#1a6fa0;}
.sr-badge.solved{background:rgba(39,174,96,.15);color:#1e8449;}
.sr-badge.archived{background:rgba(127,140,141,.15);color:#5d6d7e;}
.sr-badge.ignored{background:rgba(127,140,141,.1);color:#7f8c8d;}
.sr-empty{padding:20px 16px;text-align:center;color:#aaa;font-size:13px;}
.sr-count{padding:6px 16px 10px;font-size:11px;color:#aaa;text-align:right;}

/* ── CONTENT ── */
.content-area{flex:1;overflow-y:auto;padding:24px;}
.content-area::-webkit-scrollbar{width:5px;}
.content-area::-webkit-scrollbar-thumb{background:var(--red-bright);border-radius:3px;}
.page{display:none;}
.page.active{display:block;}
.page-title{font-family:'Montserrat',sans-serif;font-size:20px;font-weight:800;color:var(--gold);margin-bottom:6px;}
.page-sub{font-size:12px;color:var(--text-muted);margin-bottom:24px;}

/* ── STAT CARDS ── */
.stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:24px;}
.stat-card{background:var(--card);border:1px solid var(--card-border);border-radius:16px;padding:20px 22px;display:flex;align-items:center;gap:16px;transition:transform .2s,box-shadow .2s;}
.stat-card:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(0,0,0,.3);}
.stat-icon{width:48px;height:48px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.stat-icon svg{width:24px;height:24px;stroke:#fff;fill:none;}
.stat-icon.green{background:rgba(39,174,96,.25);border:1px solid rgba(39,174,96,.4);}
.stat-icon.yellow{background:rgba(243,156,18,.25);border:1px solid rgba(243,156,18,.4);}
.stat-icon.blue{background:rgba(41,128,185,.25);border:1px solid rgba(41,128,185,.4);}
.stat-val{font-family:'Montserrat',sans-serif;font-size:28px;font-weight:800;line-height:1;}
.stat-lbl{font-size:11px;color:#555;margin-top:4px;}
.stat-val.green{color:#27ae60;}.stat-val.yellow{color:#f39c12;}.stat-val.blue{color:#2980b9;}

/* ── CHARTS ── */
.charts-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px;}
@media(max-width:900px){.charts-grid{grid-template-columns:1fr;}}
.chart-card{background:var(--card);border:1px solid var(--card-border);border-radius:16px;padding:20px;}
.chart-title{font-family:'Montserrat',sans-serif;font-size:13px;font-weight:700;color:#430a0a;margin-bottom:16px;}
.chart-wrap{position:relative;height:220px;}

/* ── MAP ── */
.map-card{background:var(--card);border:1px solid var(--card-border);border-radius:16px;padding:20px;margin-bottom:24px;}
.map-title{font-family:'Montserrat',sans-serif;font-size:13px;font-weight:700;color:#430a0a;margin-bottom:14px;}
.map-box{border-radius:12px;height:380px;position:relative;overflow:hidden;border:1px solid rgba(240,165,0,.25);}
#leaflet-map{width:100%;height:100%;border-radius:12px;}

/* Leaflet popup custom style */
.leaflet-popup-content-wrapper{border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.25);}
.leaflet-popup-content{font-family:'Open Sans',sans-serif;font-size:13px;color:#333;line-height:1.6;}
.popup-title{font-family:'Montserrat',sans-serif;font-weight:700;font-size:14px;color:#430a0a;margin-bottom:4px;}
.popup-badge{display:inline-block;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700;font-family:'Montserrat',sans-serif;margin-top:4px;}
.popup-badge.ongoing{background:rgba(41,128,185,.15);color:#1a6fa0;}
.popup-badge.solved{background:rgba(39,174,96,.15);color:#1e8449;}
.popup-badge.archived{background:rgba(127,140,141,.15);color:#5d6d7e;}
.popup-badge.ignored{background:rgba(127,140,141,.1);color:#7f8c8d;}

/* Map legend */
.map-legend-box{
  position:absolute;bottom:16px;right:16px;z-index:1000;
  background:rgba(255,255,255,.92);border-radius:10px;
  padding:10px 14px;box-shadow:0 4px 16px rgba(0,0,0,.18);
  font-family:'Open Sans',sans-serif;font-size:12px;color:#333;
  display:flex;flex-direction:column;gap:6px;
  border:1px solid rgba(240,165,0,.3);
}
.map-legend-box .leg-title{font-family:'Montserrat',sans-serif;font-weight:700;font-size:10px;color:#430a0a;margin-bottom:2px;letter-spacing:.8px;text-transform:uppercase;}
.leg-item{display:flex;align-items:center;gap:7px;}
.leg-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0;}

/* ── TABLES ── */
.tbl-card{background:var(--card);border:1px solid var(--card-border);border-radius:16px;overflow:hidden;margin-bottom:20px;}
.tbl-head{padding:16px 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(139,26,26,.12);}
.tbl-head-title{font-family:'Montserrat',sans-serif;font-size:13px;font-weight:700;color:#430a0a;}
.tbl-search{background:rgba(139,26,26,.06);border:1px solid rgba(139,26,26,.15);border-radius:7px;padding:6px 12px;color:#333;font-size:12px;outline:none;font-family:'Open Sans',sans-serif;width:200px;}
.tbl-search::placeholder{color:#999;}
table{width:100%;border-collapse:collapse;}
thead tr{background:rgba(139,26,26,.08);}
th{padding:11px 16px;text-align:left;font-size:11px;font-family:'Montserrat',sans-serif;font-weight:700;color:#430a0a;letter-spacing:.8px;text-transform:uppercase;}
td{padding:11px 16px;font-size:12px;color:#333;border-top:1px solid rgba(139,26,26,.07);}
tbody tr:hover{background:rgba(139,26,26,.04);}
.badge{display:inline-flex;align-items:center;justify-content:center;padding:3px 10px;border-radius:20px;font-size:10px;font-weight:700;font-family:'Montserrat',sans-serif;letter-spacing:.5px;}
.badge.solved{background:rgba(39,174,96,.15);color:#1e8449;border:1px solid rgba(39,174,96,.3);}
.badge.ongoing{background:rgba(41,128,185,.15);color:#1a6fa0;border:1px solid rgba(41,128,185,.3);}
.badge.archived{background:rgba(127,140,141,.15);color:#5d6d7e;border:1px solid rgba(127,140,141,.3);}
.badge.ignored{background:rgba(44,62,80,.1);color:#5d6d7e;border:1px solid rgba(127,140,141,.2);}
.act-btn{background:none;border:1px solid rgba(139,26,26,.18);color:#555;padding:4px 10px;border-radius:6px;font-size:11px;cursor:pointer;transition:all .2s;margin-right:4px;}
.act-btn.solve:hover{border-color:#27ae60;color:#1e8449;background:rgba(39,174,96,.07);}
.act-btn.archive:hover{border-color:#95a5a6;color:#5d6d7e;background:rgba(127,140,141,.07);}
.act-btn.ignore:hover{border-color:#e74c3c;color:#c0392b;background:rgba(192,57,43,.07);}
.act-btn.retrieve:hover{border-color:#2980b9;color:#1a6fa0;background:rgba(41,128,185,.07);}
.act-btn.undo:hover{border-color:#f39c12;color:#d68910;background:rgba(243,156,18,.07);}

/* ── TABS ── */
.tabs{display:flex;gap:4px;margin-bottom:20px;}
.tab-btn{padding:9px 20px;border-radius:8px;border:1px solid rgba(139,26,26,.2);background:rgba(139,26,26,.05);color:#666;font-size:12px;font-weight:600;cursor:pointer;transition:all .2s;font-family:'Montserrat',sans-serif;}
.tab-btn.active{background:rgba(240,165,0,.15);color:var(--gold);border-color:rgba(240,165,0,.4);}
.tab-content{display:none;}
.tab-content.active{display:block;}

/* ── FORM ── */
.form-card{background:var(--card);border:1px solid var(--card-border);border-radius:16px;padding:28px;max-width:620px;}
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
@media(max-width:600px){.form-grid{grid-template-columns:1fr;}}
.fg{display:flex;flex-direction:column;gap:6px;}
.fg.full{grid-column:1/-1;}
.fg label{font-size:12px;font-weight:600;color:#444;}
.fi,.ft{background:rgba(139,26,26,.05);border:1.5px solid rgba(139,26,26,.15);border-radius:10px;padding:11px 14px;color:#222;font-size:13px;outline:none;font-family:'Open Sans',sans-serif;transition:border-color .2s;width:100%;}
.fi:focus,.ft:focus{border-color:var(--gold);background:#fff;}
.fi[readonly]{opacity:.65;cursor:not-allowed;}
.ft{resize:vertical;min-height:100px;}
.sub-btn{background:#1c1c1c;border:none;color:#fff;padding:13px 32px;border-radius:10px;font-family:'Montserrat',sans-serif;font-size:14px;font-weight:700;letter-spacing:1px;cursor:pointer;transition:background .2s;margin-top:8px;}
.sub-btn:hover{background:var(--red-bright);}
.sub-btn:disabled{opacity:.55;cursor:wait;}

/* ── NOTIFICATIONS ── */
.notif-sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin-bottom:24px;}
.notif-card{background:var(--card);border:1px solid var(--card-border);border-radius:14px;padding:18px;text-align:center;}
.notif-num{font-family:'Montserrat',sans-serif;font-size:36px;font-weight:800;line-height:1;}
.notif-lbl{font-size:11px;color:#555;margin-top:5px;}
.notif-list{display:flex;flex-direction:column;gap:10px;}
.notif-item{background:var(--card);border:1px solid var(--card-border);border-radius:12px;padding:14px 18px;display:flex;align-items:center;gap:14px;transition:transform .15s;}
.notif-item:hover{transform:translateX(4px);}
.notif-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0;}
.notif-dot.ongoing{background:#3498db;}.notif-dot.solved{background:#27ae60;}.notif-dot.archived{background:#95a5a6;}.notif-dot.ignored{background:#aaa;}
.notif-text{flex:1;font-size:13px;color:#333;}
.notif-time{font-size:11px;color:#888;text-align:right;}

/* ── SETTINGS ── */
.set-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px;}
@media(max-width:800px){.set-grid{grid-template-columns:1fr;}}
.set-card{background:var(--card);border:1px solid var(--card-border);border-radius:16px;padding:24px;}
.set-title{font-family:'Montserrat',sans-serif;font-size:13px;font-weight:700;color:#430a0a;margin-bottom:18px;padding-bottom:10px;border-bottom:1px solid rgba(139,26,26,.12);}

/* ── MODAL ── */
.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:100;display:none;align-items:center;justify-content:center;backdrop-filter:blur(3px);}
.modal-overlay.open{display:flex;}
.modal{background:var(--card);border:1px solid var(--card-border);border-radius:18px;padding:28px;width:90%;max-width:480px;box-shadow:0 20px 60px rgba(0,0,0,.4);}
.modal-title{font-family:'Montserrat',sans-serif;font-size:16px;font-weight:700;color:#430a0a;margin-bottom:20px;}
.modal-actions{display:flex;gap:10px;margin-top:20px;justify-content:flex-end;}
.modal-btn{padding:9px 22px;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;font-family:'Montserrat',sans-serif;border:none;transition:background .2s;}
.modal-btn.cancel{background:rgba(139,26,26,.1);color:#555;}
.modal-btn.confirm{background:var(--red-bright);color:#fff;}
.modal-btn.confirm:hover{background:#a93226;}

/* ── TOAST ── */
.toast{position:fixed;bottom:24px;right:24px;z-index:200;background:#1c1c1c;border:1px solid var(--gold);border-radius:10px;padding:12px 20px;font-size:13px;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.4);transform:translateY(80px);opacity:0;transition:transform .3s,opacity .3s;pointer-events:none;}
.toast.show{transform:translateY(0);opacity:1;}
</style>
</head>
<body>
<div class="app">

<!-- SIDEBAR -->
<aside class="sidebar" id="sidebar">
  <div class="sidebar-brand">
    <img src="ALERTANET_TEXTIMAGE.png" class="logo-icon" onerror="this.style.display='none'">
    <img src="ALERTANET_TEXTLOGO.png" class="logo-text" onerror="this.style.display='none'">
  </div>
  <nav class="sidebar-nav">
    <div class="nav-label">Main</div>
    <div class="nav-item active" onclick="showPage('dashboard',this)">
      <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>Dashboard
    </div>
    <div class="nav-label">Alerts</div>
    <div class="nav-item" onclick="showPage('report-form',this)">
      <svg viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>Report Form
    </div>
    <div class="nav-item" onclick="showPage('report-management',this)">
      <svg viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>Report Management
    </div>
    <div class="nav-label">Reports</div>
    <div class="nav-item" onclick="showPage('solved',this)">
      <svg viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>Solved Reports
    </div>
    <div class="nav-item" onclick="showPage('ongoing',this)">
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>Ongoing Reports
    </div>
    <div class="nav-div"></div>
    <div class="nav-item" onclick="showPage('notifications',document.querySelector('[onclick*=notifications]'))">
      <svg viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>Notifications
      <span id="badge-nav" style="margin-left:auto;background:#e74c3c;color:#fff;font-size:10px;padding:1px 7px;border-radius:10px;font-weight:700;">0</span>
    </div>
    <div class="nav-item" onclick="showPage('settings',this)">
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>Settings
    </div>
  </nav>
  <div class="sidebar-footer">
    <div class="user-avatar"><?= strtoupper(substr($currentUser,0,1)) ?></div>
    <div class="user-info">
      <div class="name"><?= htmlspecialchars($currentUser) ?></div>
      <div class="role">Admin</div>
    </div>
    <div class="chevron"><svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg></div>
  </div>
</aside>

<!-- MAIN -->
<div class="main">
  <header class="topbar">
    <button class="hamburger" onclick="toggleSidebar()">
      <span></span><span></span><span></span>
    </button>
    <div class="search-box">
      <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <input type="text" id="globalSearch" placeholder="Search alerts, reports..." autocomplete="off"
             oninput="globalSearchFn(this.value)"
             onkeydown="searchKeyNav(event)"
             onfocus="if(this.value.trim()) showSearchResults(this.value)">
    </div>
    <div class="search-results" id="searchResults"></div>
    <div class="topbar-right">
      <div class="topbar-logo">
        <img src="ALERTANET_TEXTLOGO.png" alt="AlertaNet" onerror="this.parentElement.innerHTML='<span style=\'font-family:Montserrat;font-weight:800;font-size:18px;color:#f0a500\'>ALERTANET</span>'">
      </div>
      <button class="notif-btn" onclick="showPage('notifications',document.querySelector('[onclick*=notifications]'))">
        <svg viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
        <span class="notif-badge" id="badge-top">0</span>
      </button>
      <a href="logout.php"><button class="logout-btn">Log Out</button></a>
    </div>
  </header>

  <div class="content-area">

    <!-- DASHBOARD -->
    <div class="page active" id="page-dashboard">
      <div class="page-title">Dashboard Overview</div>
      <div class="page-sub">AlertaNet — Barangay Alert Monitoring System</div>
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-icon green"><svg viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg></div><div><div class="stat-val green" id="s-total">0</div><div class="stat-lbl">Total Reports</div></div></div>
        <div class="stat-card"><div class="stat-icon blue"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div><div><div class="stat-val blue" id="s-ongoing">0</div><div class="stat-lbl">Ongoing Reports</div></div></div>
        <div class="stat-card"><div class="stat-icon yellow"><svg viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"/></svg></div><div><div class="stat-val yellow" id="s-archived">0</div><div class="stat-lbl">Archived Reports</div></div></div>
        <div class="stat-card"><div class="stat-icon green"><svg viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg></div><div><div class="stat-val green" id="s-solved">0</div><div class="stat-lbl">Solved Reports</div></div></div>
      </div>
      <div class="charts-grid">
        <div class="chart-card"><div class="chart-title">📊 Report Status Distribution</div><div class="chart-wrap"><canvas id="pieChart"></canvas></div></div>
        <div class="chart-card"><div class="chart-title">📈 Monthly Submissions</div><div class="chart-wrap"><canvas id="barChart"></canvas></div></div>
      </div>

      <!-- INTERACTIVE MAP -->
      <div class="map-card">
        <div class="map-title">🗺️ Interactive Barangay Alert Map — Urbiztondo, San Juan, La Union</div>
        <div class="map-box">
          <div id="leaflet-map"></div>
          <div class="map-legend-box">
            <div class="leg-title">Legend</div>
            <div class="leg-item"><div class="leg-dot" style="background:#e74c3c"></div>Ongoing Alert</div>
            <div class="leg-item"><div class="leg-dot" style="background:#27ae60"></div>Solved</div>
            <div class="leg-item"><div class="leg-dot" style="background:#95a5a6"></div>Archived</div>
            <div class="leg-item"><div class="leg-dot" style="background:#f0a500"></div>Ignored</div>
          </div>
        </div>
      </div>
    </div>

    <!-- REPORT FORM -->
    <div class="page" id="page-report-form">
      <div class="page-title">Report Form</div>
      <div class="page-sub">Submit a new alert or incident report</div>
      <div class="form-card">
        <form id="reportForm" onsubmit="submitReport(event)">
          <div class="form-grid">
            <div class="fg"><label>Reporter Name</label><input class="fi" type="text" id="f-reporter" placeholder="Full name" required></div>
            <div class="fg"><label>Contact Number</label><input class="fi" type="tel" id="f-contact" placeholder="09XXXXXXXXX"></div>
            <div class="fg full">
              <label>Date &amp; Time <span style="font-weight:400;color:#888;font-size:11px">(auto-filled with current date &amp; time)</span></label>
              <input class="fi" type="text" id="f-date" readonly>
            </div>
            <div class="fg full"><label>Incident Description</label><textarea class="ft" id="f-desc" placeholder="Describe the incident in detail..." required></textarea></div>
            <div class="fg full"><label>Exact Location / Landmark</label><input class="fi" type="text" id="f-location" placeholder="Street, landmark, or specific area" required></div>
          </div>
          <button type="submit" class="sub-btn" id="submitBtn">Submit Report</button>
        </form>
      </div>
    </div>

    <!-- REPORT MANAGEMENT -->
    <div class="page" id="page-report-management">
      <div class="page-title">Report Management</div>
      <div class="page-sub">View, update, archive, or ignore submitted reports</div>
      <div class="tabs">
        <button class="tab-btn active" onclick="switchTab(this,'tab-sub')">Submitted</button>
        <button class="tab-btn" onclick="switchTab(this,'tab-arc')">Archived</button>
        <button class="tab-btn" onclick="switchTab(this,'tab-ign')">Ignored</button>
      </div>
      <div class="tab-content active" id="tab-sub">
        <div class="tbl-card">
          <div class="tbl-head"><div class="tbl-head-title">Submitted Reports</div><input class="tbl-search" placeholder="Search..." oninput="filterTable(this,'tbl-submitted')"></div>
          <div style="overflow-x:auto"><table id="tbl-submitted"><thead><tr><th>#</th><th>Reporter</th><th>Contact</th><th>Date & Time</th><th>Location</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead><tbody id="tbody-sub"></tbody></table></div>
        </div>
      </div>
      <div class="tab-content" id="tab-arc">
        <div class="tbl-card">
          <div class="tbl-head"><div class="tbl-head-title">Archived Reports</div><input class="tbl-search" placeholder="Search..." oninput="filterTable(this,'tbl-archived')"></div>
          <div style="overflow-x:auto"><table id="tbl-archived"><thead><tr><th>#</th><th>Reporter</th><th>Contact</th><th>Date & Time</th><th>Location</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead><tbody id="tbody-arc"></tbody></table></div>
        </div>
      </div>
      <div class="tab-content" id="tab-ign">
        <div class="tbl-card">
          <div class="tbl-head"><div class="tbl-head-title">Ignored Reports</div><input class="tbl-search" placeholder="Search..." oninput="filterTable(this,'tbl-ignored')"></div>
          <div style="overflow-x:auto"><table id="tbl-ignored"><thead><tr><th>#</th><th>Reporter</th><th>Contact</th><th>Date & Time</th><th>Location</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead><tbody id="tbody-ign"></tbody></table></div>
        </div>
      </div>
    </div>

    <!-- SOLVED -->
    <div class="page" id="page-solved">
      <div class="page-title">Solved Reports</div>
      <div class="page-sub">Completed and resolved alert reports</div>
      <div class="tbl-card">
        <div class="tbl-head"><div class="tbl-head-title">✅ Solved Reports</div><input class="tbl-search" placeholder="Search..." oninput="filterTable(this,'tbl-solved')"></div>
        <div style="overflow-x:auto"><table id="tbl-solved"><thead><tr><th>#</th><th>Reporter</th><th>Contact</th><th>Date Reported</th><th>Location</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead><tbody id="tbody-sol"></tbody></table></div>
      </div>
    </div>

    <!-- ONGOING -->
    <div class="page" id="page-ongoing">
      <div class="page-title">Ongoing Reports</div>
      <div class="page-sub">Active alerts currently being addressed</div>
      <div class="tbl-card">
        <div class="tbl-head"><div class="tbl-head-title">🔵 Ongoing Reports</div><input class="tbl-search" placeholder="Search..." oninput="filterTable(this,'tbl-ongoing')"></div>
        <div style="overflow-x:auto"><table id="tbl-ongoing"><thead><tr><th>#</th><th>Reporter</th><th>Contact</th><th>Date</th><th>Location</th><th>Description</th><th>Status</th><th>Action</th></tr></thead><tbody id="tbody-ong"></tbody></table></div>
      </div>
    </div>

    <!-- NOTIFICATIONS -->
    <div class="page" id="page-notifications">
      <div class="page-title">Notifications</div>
      <div class="page-sub">Summary of all alert activities</div>
      <div class="notif-sum">
        <div class="notif-card"><div class="notif-num" style="color:#2980b9" id="n-total">0</div><div class="notif-lbl">Total Reports</div></div>
        <div class="notif-card"><div class="notif-num" style="color:#3498db" id="n-ongoing">0</div><div class="notif-lbl">Ongoing</div></div>
        <div class="notif-card"><div class="notif-num" style="color:#27ae60" id="n-solved">0</div><div class="notif-lbl">Resolved</div></div>
        <div class="notif-card"><div class="notif-num" style="color:#95a5a6" id="n-archived">0</div><div class="notif-lbl">Archived</div></div>
        <div class="notif-card"><div class="notif-num" style="color:#bdc3c7" id="n-ignored">0</div><div class="notif-lbl">Ignored</div></div>
      </div>
      <div class="notif-list" id="notif-list"></div>
    </div>

    <!-- SETTINGS -->
    <div class="page" id="page-settings">
      <div class="page-title">Settings</div>
      <div class="page-sub">Manage credentials and system security</div>
      <div class="set-grid">
        <div class="set-card">
          <div class="set-title">👤 Change Credentials</div>
          <form onsubmit="changeCreds(event)">
            <div class="fg" style="margin-bottom:14px"><label>Current Username</label><input class="fi" type="text" value="<?= htmlspecialchars($currentUser) ?>" readonly></div>
            <div class="fg" style="margin-bottom:14px"><label>New Username</label><input class="fi" type="text" id="nu" placeholder="Enter new username"></div>
            <div class="fg" style="margin-bottom:14px"><label>New Password</label><input class="fi" type="password" id="np" placeholder="Enter new password"></div>
            <div class="fg" style="margin-bottom:18px"><label>Confirm Password</label><input class="fi" type="password" id="cp" placeholder="Confirm new password"></div>
            <button type="submit" class="sub-btn">Update Credentials</button>
          </form>
        </div>
        <div class="set-card">
          <div class="set-title">🔐 Security Notice</div>
          <p style="font-size:13px;color:#555;line-height:1.7;margin-bottom:16px">Change your credentials immediately if you suspect unauthorized access.</p>
          <div style="background:rgba(192,57,43,.07);border:1px solid rgba(192,57,43,.2);border-radius:10px;padding:14px;font-size:12px;color:#a93226;line-height:1.7">
            ⚠️ <strong>Data Leak Protocol:</strong><br>
            1. Change password immediately<br>
            2. Log out all active sessions<br>
            3. Review recent report activity<br>
            4. Notify system administrator
          </div>
        </div>
        <div class="set-card" style="grid-column:1/-1">
          <div class="set-title">👥 Registered Users</div>
          <table><thead><tr><th>Username</th><th>Role</th><th>Status</th></tr></thead>
          <tbody id="users-tbody"></tbody></table>
        </div>
      </div>
    </div>

  </div>
</div>
</div>

<div class="modal-overlay" id="modalOverlay">
  <div class="modal">
    <div class="modal-title" id="modalTitle"></div>
    <div id="modalBody" style="font-size:13px;color:#555;line-height:1.6"></div>
    <div class="modal-actions">
      <button class="modal-btn cancel" onclick="closeModal()">Cancel</button>
      <button class="modal-btn confirm" id="modalConfirm">Confirm</button>
    </div>
  </div>
</div>
<div class="toast" id="toast"></div>

<script>
// ════════════════════════════════════════════
// DATA — loaded from MySQL on page load
// ════════════════════════════════════════════
let reports = [];

async function loadReports() {
  try {
    const res  = await fetch('dashboard.php?action=get_reports');
    reports    = await res.json();
    renderDash();
  } catch(e) {
    console.error('Could not load reports:', e);
  }
}

// ════════════════════════════════════════════
// AUTO DATE/TIME
// ════════════════════════════════════════════
function tickClock(){
  const el=document.getElementById('f-date');
  if(!el) return;
  el.value=new Date().toLocaleString('en-PH',{year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true});
}
tickClock();
setInterval(tickClock,1000);

// ════════════════════════════════════════════
// SIDEBAR
// ════════════════════════════════════════════
let sbOpen=true;
function toggleSidebar(){
  sbOpen=!sbOpen;
  document.getElementById('sidebar').classList.toggle('collapsed',!sbOpen);
  setTimeout(()=>{ if(leafletMap) leafletMap.invalidateSize(); },300);
}

// ════════════════════════════════════════════
// NAVIGATION
// ════════════════════════════════════════════
function showPage(id,el){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.getElementById('page-'+id).classList.add('active');
  if(el) el.classList.add('active');
  render(id);
}
function render(id){
  if(id==='dashboard')         { renderDash(); setTimeout(()=>{ if(leafletMap) leafletMap.invalidateSize(); },120); }
  if(id==='report-management') renderMgmt();
  if(id==='solved')            renderSolved();
  if(id==='ongoing')           renderOngoing();
  if(id==='notifications')     renderNotif();
  if(id==='settings')          renderSettings();
}

// ════════════════════════════════════════════
// LEAFLET MAP — Urbiztondo, San Juan, La Union
// ════════════════════════════════════════════
let leafletMap = null;
let reportMarkers = [];

const URBIZTONDO_CENTER = [16.6735, 120.3285];

const urbiztondoBoundary = [
  [16.6830, 120.3180],
  [16.6870, 120.3220],
  [16.6890, 120.3310],
  [16.6880, 120.3410],
  [16.6850, 120.3470],
  [16.6800, 120.3500],
  [16.6750, 120.3490],
  [16.6680, 120.3460],
  [16.6630, 120.3400],
  [16.6620, 120.3310],
  [16.6650, 120.3210],
  [16.6700, 120.3160],
  [16.6760, 120.3140],
  [16.6800, 120.3160],
  [16.6830, 120.3180],
];

function initLeafletMap() {
  if (leafletMap) return;
  leafletMap = L.map('leaflet-map', {
    center: URBIZTONDO_CENTER,
    zoom: 15,
    zoomControl: true,
    attributionControl: true,
  });
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(leafletMap);
  const boundary = L.polygon(urbiztondoBoundary, {
    color: '#e74c3c',
    weight: 2.5,
    opacity: 0.9,
    fillColor: '#904a00',
    fillOpacity: 0.10,
    dashArray: '5,4',
  }).addTo(leafletMap);
  boundary.bindTooltip(
    '<div class="popup-title">🏘️ Urbiztondo, San Juan, La Union</div><span style="font-size:12px;color:#555">Click markers to view report details</span>',
    { sticky: true, direction: 'top', className: '' }
  );
  leafletMap.fitBounds(boundary.getBounds(), { padding: [24, 24] });
  renderMapMarkers();
}

function getMarkerColor(status) {
  const colors = { ongoing: '#e74c3c', solved: '#27ae60', archived: '#95a5a6', ignored: '#f0a500' };
  return colors[status] || '#888';
}

function createMarkerIcon(status) {
  const color = getMarkerColor(status);
  return L.divIcon({
    className: '',
    html: `<div style="width:14px;height:14px;border-radius:50%;background:${color};border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.4);cursor:pointer;"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -10],
  });
}

function renderMapMarkers() {
  if (!leafletMap) return;
  reportMarkers.forEach(m => leafletMap.removeLayer(m));
  reportMarkers = [];
  const seed = (i, base) => base + ((i * 0.0031 + i * i * 0.00007) % 0.018) * (i % 2 === 0 ? 1 : -1);
  reports.forEach((r, i) => {
    const lat = URBIZTONDO_CENTER[0] + seed(i * 3 + 1, 0) * (i % 3 === 0 ? -1 : 1);
    const lng = URBIZTONDO_CENTER[1] + seed(i * 2 + 7, 0) * (i % 2 === 0 ? 1 : -1);
    const marker = L.marker([lat, lng], { icon: createMarkerIcon(r.status) })
      .addTo(leafletMap)
      .bindPopup(`
        <div class="popup-title">📋 Report #${r.id}</div>
        <div style="margin-bottom:4px"><strong>Reporter:</strong> ${escHtml(r.reporter || '—')}</div>
        <div style="margin-bottom:4px"><strong>Location:</strong> ${escHtml(r.location || '—')}</div>
        <div style="margin-bottom:6px;color:#555;font-size:12px">${escHtml((r.desc || '').substring(0, 80))}${r.desc && r.desc.length > 80 ? '…' : ''}</div>
        <div style="margin-bottom:4px;font-size:11px;color:#888">${escHtml(r.date || '')}</div>
        <span class="popup-badge ${r.status}">${r.status.toUpperCase()}</span>
      `, { maxWidth: 260 });
    reportMarkers.push(marker);
  });
}

// ════════════════════════════════════════════
// DASHBOARD STATS + CHARTS
// ════════════════════════════════════════════
let pieInst,barInst;
function renderDash(){
  const total    = reports.length;
  const ongoing  = reports.filter(r=>r.status==='ongoing').length;
  const archived = reports.filter(r=>r.status==='archived').length;
  const solved   = reports.filter(r=>r.status==='solved').length;
  document.getElementById('s-total').textContent   = total;
  document.getElementById('s-ongoing').textContent  = ongoing;
  document.getElementById('s-archived').textContent = archived;
  document.getElementById('s-solved').textContent   = solved;
  document.getElementById('badge-top').textContent  = ongoing;
  document.getElementById('badge-nav').textContent  = ongoing;
  setTimeout(()=>{ renderPie(solved,ongoing,archived); renderBar(); },80);
  if (!leafletMap) {
    setTimeout(initLeafletMap, 150);
  } else {
    renderMapMarkers();
    leafletMap.invalidateSize();
  }
}

function renderPie(solved,ongoing,archived){
  const ctx=document.getElementById('pieChart').getContext('2d');
  if(pieInst) pieInst.destroy();
  pieInst=new Chart(ctx,{type:'doughnut',data:{labels:['Solved','Ongoing','Archived'],datasets:[{data:[solved,ongoing,archived],backgroundColor:['rgba(39,174,96,.8)','rgba(41,128,185,.8)','rgba(127,140,141,.8)'],borderColor:['#27ae60','#2980b9','#95a5a6'],borderWidth:2}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#333',font:{family:'Open Sans',size:12}}}}}});
}
function renderBar(){
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const sub=Array(12).fill(0),sol=Array(12).fill(0),ong=Array(12).fill(0);
  reports.forEach(r=>{
    const d=new Date(r.iso);
    if(isNaN(d)) return;
    const m=d.getMonth();
    sub[m]++;
    if(r.status==='solved')   sol[m]++;
    if(r.status==='ongoing')  ong[m]++;
  });
  const ctx=document.getElementById('barChart').getContext('2d');
  if(barInst) barInst.destroy();
  barInst=new Chart(ctx,{type:'bar',data:{labels:months,datasets:[{label:'Submitted',data:sub,backgroundColor:'rgba(144,74,0,.7)',borderColor:'#904a00',borderWidth:1},{label:'Solved',data:sol,backgroundColor:'rgba(39,174,96,.7)',borderColor:'#27ae60',borderWidth:1},{label:'Ongoing',data:ong,backgroundColor:'rgba(41,128,185,.7)',borderColor:'#2980b9',borderWidth:1}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#333',font:{family:'Open Sans',size:11}}}},scales:{x:{ticks:{color:'#555'},grid:{color:'rgba(0,0,0,.05)'}},y:{ticks:{color:'#555'},grid:{color:'rgba(0,0,0,.05)'},beginAtZero:true}}}});
}

// ════════════════════════════════════════════
// SUBMIT REPORT → saves to MySQL
// ════════════════════════════════════════════
async function submitReport(e) {
  e.preventDefault();
  const btn = document.getElementById('submitBtn');
  btn.disabled = true;
  btn.textContent = 'Submitting…';
  const formData = new FormData();
  formData.append('action',      'submit_report');
  formData.append('reporter',    document.getElementById('f-reporter').value.trim());
  formData.append('contact',     document.getElementById('f-contact').value.trim());
  formData.append('description', document.getElementById('f-desc').value.trim());
  formData.append('location',    document.getElementById('f-location').value.trim());
  try {
    const res  = await fetch('dashboard.php', { method: 'POST', body: formData });
    const data = await res.json();
    if (data.success) {
      reports.unshift(data.report);
      document.getElementById('f-reporter').value = '';
      document.getElementById('f-contact').value  = '';
      document.getElementById('f-desc').value     = '';
      document.getElementById('f-location').value = '';
      renderDash();
      showToast('✅ Report submitted and saved to database!');
    } else {
      showToast('❌ ' + data.error);
    }
  } catch(err) {
    showToast('❌ Could not reach server.');
  }
  btn.disabled    = false;
  btn.textContent = 'Submit Report';
}

// ════════════════════════════════════════════
// TABLES
// ════════════════════════════════════════════
function td(v,max){return `<td style="max-width:${max||'auto'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${v||'—'}</td>`;}
function emptyRow(c){return `<tr><td colspan="${c}" style="text-align:center;padding:28px;color:#999">No records found</td></tr>`;}

function renderMgmt(){
  const sub=reports.filter(r=>r.status==='ongoing');
  const arc=reports.filter(r=>r.status==='archived');
  const ign=reports.filter(r=>r.status==='ignored');

  // Submitted (ongoing) tab — Solve / Archive / Ignore
  document.getElementById('tbody-sub').innerHTML=sub.length
    ?sub.map(r=>`<tr>
        ${td(r.id)}${td(r.reporter)}${td(r.contact)}${td(r.date)}${td(r.location,'160px')}${td(r.desc,'180px')}
        <td><span class="badge ongoing">Ongoing</span></td>
        <td>
          <button class="act-btn solve"   onclick="chg(${r.id},'solved')">Solve</button>
          <button class="act-btn archive" onclick="chg(${r.id},'archived')">Archive</button>
          <button class="act-btn ignore"  onclick="chg(${r.id},'ignored')">Ignore</button>
        </td>
      </tr>`).join('')
    :emptyRow(8);

  // Archived tab — Retrieve (back to ongoing)
  document.getElementById('tbody-arc').innerHTML=arc.length
    ?arc.map(r=>`<tr>
        ${td(r.id)}${td(r.reporter)}${td(r.contact)}${td(r.date)}${td(r.location,'160px')}${td(r.desc,'160px')}
        <td><span class="badge archived">Archived</span></td>
        <td><button class="act-btn retrieve" onclick="chg(${r.id},'ongoing')">↩ Retrieve</button></td>
      </tr>`).join('')
    :emptyRow(8);

  // Ignored tab — Retrieve (back to ongoing)
  document.getElementById('tbody-ign').innerHTML=ign.length
    ?ign.map(r=>`<tr>
        ${td(r.id)}${td(r.reporter)}${td(r.contact)}${td(r.date)}${td(r.location,'160px')}${td(r.desc,'160px')}
        <td><span class="badge ignored">Ignored</span></td>
        <td><button class="act-btn retrieve" onclick="chg(${r.id},'ongoing')">↩ Retrieve</button></td>
      </tr>`).join('')
    :emptyRow(8);
}

function renderSolved(){
  const s=reports.filter(r=>r.status==='solved');
  document.getElementById('tbody-sol').innerHTML=s.length
    ?s.map((r,i)=>`<tr>
        <td>${i+1}</td>${td(r.reporter)}${td(r.contact)}${td(r.date)}${td(r.location,'160px')}${td(r.desc,'180px')}
        <td><span class="badge solved">Solved</span></td>
        <td><button class="act-btn undo" onclick="chg(${r.id},'ongoing')">↩ Undo</button></td>
      </tr>`).join('')
    :emptyRow(8);
}

function renderOngoing(){
  const o=reports.filter(r=>r.status==='ongoing');
  document.getElementById('tbody-ong').innerHTML=o.length
    ?o.map((r,i)=>`<tr>
        <td>${i+1}</td>${td(r.reporter)}${td(r.contact)}${td(r.date)}${td(r.location,'160px')}${td(r.desc,'180px')}
        <td><span class="badge ongoing">Ongoing</span></td>
        <td><button class="act-btn solve" onclick="chg(${r.id},'solved')">Mark Solved</button></td>
      </tr>`).join('')
    :emptyRow(8);
}

// ── Universal status changer ──────────────────────────────
async function chg(id, status) {
  const r = reports.find(x => x.id === id);
  if (!r) return;

  const labels = {
    solved:   'mark as <strong>Solved</strong>',
    archived: 'move to <strong>Archived</strong>',
    ignored:  'mark as <strong>Ignored</strong>',
    ongoing:  'retrieve back to <strong>Ongoing</strong>',
  };

  openModal(
    'Change Report Status',
    `Are you sure you want to ${labels[status] || status} the report by <strong>${escHtml(r.reporter)}</strong>?`,
    async () => {
      const formData = new FormData();
      formData.append('action', 'update_status');
      formData.append('id',     id);
      formData.append('status', status);
      try {
        const res  = await fetch('dashboard.php', { method: 'POST', body: formData });
        const data = await res.json();
        if (data.success) {
          r.status = status;
          // Re-render all affected views
          renderMgmt();
          renderOngoing();
          renderSolved();
          renderDash();
          showToast(`✅ Report ${status === 'ongoing' ? 'retrieved' : 'marked as ' + status}`);
        } else {
          showToast('❌ ' + data.error);
        }
      } catch(err) {
        showToast('❌ Could not reach server.');
      }
    }
  );
}

// ════════════════════════════════════════════
// NOTIFICATIONS
// ════════════════════════════════════════════
function renderNotif(){
  const total    = reports.length;
  const ongoing  = reports.filter(r=>r.status==='ongoing').length;
  const solved   = reports.filter(r=>r.status==='solved').length;
  const archived = reports.filter(r=>r.status==='archived').length;
  const ignored  = reports.filter(r=>r.status==='ignored').length;
  document.getElementById('n-total').textContent    = total;
  document.getElementById('n-ongoing').textContent  = ongoing;
  document.getElementById('n-solved').textContent   = solved;
  document.getElementById('n-archived').textContent = archived;
  document.getElementById('n-ignored').textContent  = ignored;
  const recent = [...reports].sort((a,b)=>new Date(b.iso)-new Date(a.iso)).slice(0,20);
  document.getElementById('notif-list').innerHTML = recent.length
    ? recent.map(r=>`<div class="notif-item"><div class="notif-dot ${r.status}"></div><div class="notif-text"><strong>${escHtml(r.reporter)}</strong> — ${escHtml(r.location)}<br><span style="font-size:11px;color:#888">${escHtml(r.desc)}</span></div><div class="notif-time">${escHtml(r.date)}<br><span class="badge ${r.status}">${r.status}</span></div></div>`).join('')
    : '<p style="text-align:center;color:#888;padding:30px">No notifications yet</p>';
}

// ════════════════════════════════════════════
// SETTINGS
// ════════════════════════════════════════════
function renderSettings(){
  document.getElementById('users-tbody').innerHTML=
    `<tr><td><?= htmlspecialchars($currentUser) ?></td><td>Admin</td><td><span class="badge solved">Active</span></td></tr>`;
}
function changeCreds(e){
  e.preventDefault();
  const nu=document.getElementById('nu').value.trim();
  const np=document.getElementById('np').value;
  const cp=document.getElementById('cp').value;
  if(!nu&&!np){showToast('⚠️ Fill at least one field.');return;}
  if(np&&np!==cp){showToast('⚠️ Passwords do not match.');return;}
  if(np&&np.length<8){showToast('⚠️ Password must be at least 8 characters.');return;}
  openModal('Update Credentials','Are you sure? You will be logged out after updating.',()=>{
    showToast('✅ Updated! Logging out...');
    setTimeout(()=>window.location.href='logout.php',2000);
  });
}

// ════════════════════════════════════════════
// TABS
// ════════════════════════════════════════════
function switchTab(btn,id){
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t=>t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(id).classList.add('active');
}

// ════════════════════════════════════════════
// GLOBAL SEARCH
// ════════════════════════════════════════════
let srIndex=-1;
function globalSearchFn(val){
  val=val.trim();
  if(!val){closeSearchResults();return;}
  showSearchResults(val);
}
function showSearchResults(val){
  const q=val.toLowerCase();
  const panel=document.getElementById('searchResults');
  const matched=reports.filter(r=>
    (r.reporter&&r.reporter.toLowerCase().includes(q))||
    (r.contact&&r.contact.toLowerCase().includes(q))||
    (r.location&&r.location.toLowerCase().includes(q))||
    (r.desc&&r.desc.toLowerCase().includes(q))||
    (r.date&&r.date.toLowerCase().includes(q))||
    (r.status&&r.status.toLowerCase().includes(q))
  );
  srIndex=-1;
  if(matched.length===0){
    panel.innerHTML=`<div class="sr-header">Search Results</div><div class="sr-empty">No results for "<strong>${escHtml(val)}</strong>"</div>`;
    panel.classList.add('open');
    return;
  }
  const pageMap={ongoing:'ongoing',solved:'solved',archived:'report-management',ignored:'report-management'};
  let html=`<div class="sr-header">Search Results — ${matched.length} found</div>`;
  matched.slice(0,12).forEach(r=>{
    const dest=pageMap[r.status]||'report-management';
    html+=`<div class="sr-item" tabindex="-1" onclick="goToReport('${dest}','${r.id}')">
      <div class="sr-dot ${r.status}"></div>
      <div class="sr-info">
        <div class="sr-name">${highlight(escHtml(r.reporter||''),q)}</div>
        <div class="sr-meta">${highlight(escHtml(r.location||''),q)} &nbsp;·&nbsp; ${escHtml(r.date||'')}</div>
        <div class="sr-meta" style="color:#bbb">${highlight(escHtml((r.desc||'').substring(0,60)),q)}${r.desc&&r.desc.length>60?'…':''}</div>
      </div>
      <span class="sr-badge ${r.status}">${r.status}</span>
    </div>`;
  });
  if(matched.length>12) html+=`<div class="sr-count">+${matched.length-12} more — narrow your search</div>`;
  panel.innerHTML=html;
  panel.classList.add('open');
}
function highlight(text,q){
  if(!q) return text;
  const re=new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')})`,'gi');
  return text.replace(re,'<mark style="background:#ffe066;color:#1c1c1c;border-radius:2px;padding:0 1px">$1</mark>');
}
function escHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function closeSearchResults(){document.getElementById('searchResults').classList.remove('open');srIndex=-1;}
function goToReport(pageId,reportId){
  closeSearchResults();
  document.getElementById('globalSearch').value='';
  const navItem=document.querySelector(`[onclick*="${pageId}"]`);
  showPage(pageId,navItem);
  if(pageId==='report-management'){
    const r=reports.find(x=>String(x.id)===String(reportId));
    if(r){
      if(r.status==='archived'){const btn=document.querySelector('[onclick*="tab-arc"]');if(btn)switchTab(btn,'tab-arc');}
      else if(r.status==='ignored'){const btn=document.querySelector('[onclick*="tab-ign"]');if(btn)switchTab(btn,'tab-ign');}
    }
  }
  setTimeout(()=>{
    document.querySelectorAll('tbody tr').forEach(row=>{
      if(row.textContent.includes(String(reportId))){
        row.style.background='rgba(240,165,0,0.18)';
        row.scrollIntoView({behavior:'smooth',block:'center'});
        setTimeout(()=>row.style.background='',2500);
      }
    });
  },150);
}
function searchKeyNav(e){
  const panel=document.getElementById('searchResults');
  const items=panel.querySelectorAll('.sr-item');
  if(!panel.classList.contains('open')) return;
  if(e.key==='ArrowDown'){e.preventDefault();srIndex=Math.min(srIndex+1,items.length-1);items[srIndex]&&items[srIndex].focus();}
  else if(e.key==='ArrowUp'){e.preventDefault();srIndex=Math.max(srIndex-1,-1);if(srIndex===-1)document.getElementById('globalSearch').focus();else items[srIndex]&&items[srIndex].focus();}
  else if(e.key==='Escape'){closeSearchResults();document.getElementById('globalSearch').blur();}
  else if(e.key==='Enter'&&srIndex>=0){items[srIndex]&&items[srIndex].click();}
}
document.addEventListener('click',function(e){
  if(!e.target.closest('.search-box')&&!e.target.closest('.search-results'))closeSearchResults();
});

// ════════════════════════════════════════════
// MODAL
// ════════════════════════════════════════════
let mcb=null;
function openModal(title,body,cb){document.getElementById('modalTitle').innerHTML=title;document.getElementById('modalBody').innerHTML=body;document.getElementById('modalOverlay').classList.add('open');mcb=cb;}
function closeModal(){document.getElementById('modalOverlay').classList.remove('open');mcb=null;}
document.getElementById('modalConfirm').onclick=()=>{if(mcb)mcb();closeModal();};
document.getElementById('modalOverlay').onclick=e=>{if(e.target===e.currentTarget)closeModal();};

// ════════════════════════════════════════════
// TOAST
// ════════════════════════════════════════════
function showToast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3000);}

// ════════════════════════════════════════════
// TABLE FILTER
// ════════════════════════════════════════════
function filterTable(inp,id){
  const v=inp.value.toLowerCase();
  document.querySelectorAll(`#${id} tbody tr`).forEach(r=>{r.style.display=r.textContent.toLowerCase().includes(v)?'':'none';});
}

// ════════════════════════════════════════════
// INIT
// ════════════════════════════════════════════
loadReports();
</script>
</body>
</html>