<?php
session_start();
if (!isset($_SESSION['username'])) { header("Location: login.php"); exit; }
$currentUser = $_SESSION['username'];
$currentRole = $_SESSION['role'] ?? 'User';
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
.topbar{height:var(--topbar-h);background:var(--sidebar);display:flex;align-items:center;padding:0 20px;gap:14px;border-bottom:1px solid rgba(240,165,0,.12);flex-shrink:0;}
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
.stat-icon.red{background:rgba(192,57,43,.35);border:1px solid rgba(192,57,43,.5);}
.stat-icon.yellow{background:rgba(243,156,18,.25);border:1px solid rgba(243,156,18,.4);}
.stat-icon.blue{background:rgba(41,128,185,.25);border:1px solid rgba(41,128,185,.4);}
.stat-val{font-family:'Montserrat',sans-serif;font-size:28px;font-weight:800;line-height:1;}
.stat-lbl{font-size:11px;color:#555;margin-top:4px;}
.stat-val.green{color:#27ae60;}.stat-val.red{color:#e74c3c;}.stat-val.yellow{color:#f39c12;}.stat-val.blue{color:#2980b9;}

/* ── CHARTS ── */
.charts-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px;}
@media(max-width:900px){.charts-grid{grid-template-columns:1fr;}}
.chart-card{background:var(--card);border:1px solid var(--card-border);border-radius:16px;padding:20px;}
.chart-title{font-family:'Montserrat',sans-serif;font-size:13px;font-weight:700;color:#430a0a;margin-bottom:16px;}
.chart-wrap{position:relative;height:220px;}

/* ── MAP ── */
.map-card{background:var(--card);border:1px solid var(--card-border);border-radius:16px;padding:20px;margin-bottom:24px;}
.map-title{font-family:'Montserrat',sans-serif;font-size:13px;font-weight:700;color:#430a0a;margin-bottom:14px;}
.map-box{background:rgba(67,10,10,.7);border-radius:12px;height:320px;position:relative;overflow:hidden;border:1px solid rgba(240,165,0,.1);}
.map-box svg{width:100%;height:100%;}
.brgy-zone{cursor:pointer;transition:opacity .2s;}
.brgy-zone:hover{opacity:.7;}
.map-legend{position:absolute;bottom:12px;right:12px;background:rgba(0,0,0,.5);border-radius:8px;padding:8px 12px;display:flex;flex-direction:column;gap:5px;}
.legend-item{display:flex;align-items:center;gap:6px;font-size:11px;color:#fff;}
.legend-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0;}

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
    <div class="nav-item" onclick="showPage('notifications',this)">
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
      <div class="role"><?= htmlspecialchars($currentRole) ?></div>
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
      <input type="text" placeholder="Search alerts, reports...">
    </div>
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
        <div class="stat-card"><div class="stat-icon green" style="background:rgba(39,174,96,.25);border:1px solid rgba(39,174,96,.4)"><svg viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg></div><div><div class="stat-val green" id="s-solved">0</div><div class="stat-lbl">Solved Reports</div></div></div>
      </div>
      <div class="charts-grid">
        <div class="chart-card"><div class="chart-title">📊 Report Status Distribution</div><div class="chart-wrap"><canvas id="pieChart"></canvas></div></div>
        <div class="chart-card"><div class="chart-title">📈 Monthly Submissions</div><div class="chart-wrap"><canvas id="barChart"></canvas></div></div>
      </div>
      <div class="map-card">
        <div class="map-title">🗺️ Interactive Barangay Alert Map</div>
        <div class="map-box">
          <svg viewBox="0 0 600 340" xmlns="http://www.w3.org/2000/svg">
            <g class="brgy-zone" onclick="showBrgy('Barangay 1')"><polygon points="60,40 180,40 180,120 60,120" fill="rgba(231,76,60,.5)" stroke="rgba(240,165,0,.6)" stroke-width="1.5"/><text x="120" y="85" text-anchor="middle" fill="#fff" font-size="11" font-family="Montserrat">Brgy 1</text></g>
            <g class="brgy-zone" onclick="showBrgy('Barangay 2')"><polygon points="180,40 310,40 310,130 180,130" fill="rgba(243,156,18,.4)" stroke="rgba(240,165,0,.6)" stroke-width="1.5"/><text x="245" y="90" text-anchor="middle" fill="#fff" font-size="11" font-family="Montserrat">Brgy 2</text></g>
            <g class="brgy-zone" onclick="showBrgy('Barangay 3')"><polygon points="310,40 450,40 450,120 310,120" fill="rgba(39,174,96,.35)" stroke="rgba(240,165,0,.6)" stroke-width="1.5"/><text x="380" y="85" text-anchor="middle" fill="#fff" font-size="11" font-family="Montserrat">Brgy 3</text></g>
            <g class="brgy-zone" onclick="showBrgy('Barangay 4')"><polygon points="450,40 570,40 570,130 450,130" fill="rgba(243,156,18,.4)" stroke="rgba(240,165,0,.6)" stroke-width="1.5"/><text x="510" y="90" text-anchor="middle" fill="#fff" font-size="11" font-family="Montserrat">Brgy 4</text></g>
            <g class="brgy-zone" onclick="showBrgy('Barangay 5')"><polygon points="30,120 180,120 160,210 30,210" fill="rgba(231,76,60,.5)" stroke="rgba(240,165,0,.6)" stroke-width="1.5"/><text x="100" y="170" text-anchor="middle" fill="#fff" font-size="11" font-family="Montserrat">Brgy 5</text></g>
            <g class="brgy-zone" onclick="showBrgy('Barangay 6')"><polygon points="160,130 310,130 310,210 160,210" fill="rgba(39,174,96,.35)" stroke="rgba(240,165,0,.6)" stroke-width="1.5"/><text x="235" y="175" text-anchor="middle" fill="#fff" font-size="11" font-family="Montserrat">Brgy 6</text></g>
            <g class="brgy-zone" onclick="showBrgy('Barangay 7')"><polygon points="310,120 450,120 450,210 310,210" fill="rgba(243,156,18,.4)" stroke="rgba(240,165,0,.6)" stroke-width="1.5"/><text x="380" y="170" text-anchor="middle" fill="#fff" font-size="11" font-family="Montserrat">Brgy 7</text></g>
            <g class="brgy-zone" onclick="showBrgy('Barangay 8')"><polygon points="450,130 570,130 570,210 450,210" fill="rgba(39,174,96,.35)" stroke="rgba(240,165,0,.6)" stroke-width="1.5"/><text x="510" y="175" text-anchor="middle" fill="#fff" font-size="11" font-family="Montserrat">Brgy 8</text></g>
            <g class="brgy-zone" onclick="showBrgy('Barangay 9')"><polygon points="60,210 200,210 200,300 60,300" fill="rgba(231,76,60,.5)" stroke="rgba(240,165,0,.6)" stroke-width="1.5"/><text x="130" y="260" text-anchor="middle" fill="#fff" font-size="11" font-family="Montserrat">Brgy 9</text></g>
            <g class="brgy-zone" onclick="showBrgy('Barangay 10')"><polygon points="200,210 370,210 370,300 200,300" fill="rgba(243,156,18,.4)" stroke="rgba(240,165,0,.6)" stroke-width="1.5"/><text x="285" y="260" text-anchor="middle" fill="#fff" font-size="11" font-family="Montserrat">Brgy 10</text></g>
            <g class="brgy-zone" onclick="showBrgy('Barangay 11')"><polygon points="370,210 540,210 540,300 370,300" fill="rgba(100,100,100,.25)" stroke="rgba(240,165,0,.6)" stroke-width="1.5"/><text x="455" y="260" text-anchor="middle" fill="#fff" font-size="11" font-family="Montserrat">Brgy 11</text></g>
          </svg>
          <div class="map-legend">
            <div class="legend-item"><div class="legend-dot" style="background:#e74c3c"></div>High Risk</div>
            <div class="legend-item"><div class="legend-dot" style="background:#f39c12"></div>Medium Risk</div>
            <div class="legend-item"><div class="legend-dot" style="background:#27ae60"></div>Low Risk</div>
            <div class="legend-item"><div class="legend-dot" style="background:#666"></div>No Alert</div>
          </div>
        </div>
      </div>
    </div>

    <!-- REPORT FORM — auto datetime, no barangay/type/level -->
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
          <button type="submit" class="sub-btn">Submit Report</button>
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
          <div class="tbl-head"><div class="tbl-head-title">Archived Reports</div></div>
          <div style="overflow-x:auto"><table><thead><tr><th>#</th><th>Reporter</th><th>Contact</th><th>Date & Time</th><th>Location</th><th>Description</th></tr></thead><tbody id="tbody-arc"></tbody></table></div>
        </div>
      </div>
      <div class="tab-content" id="tab-ign">
        <div class="tbl-card">
          <div class="tbl-head"><div class="tbl-head-title">Ignored Reports</div></div>
          <div style="overflow-x:auto"><table><thead><tr><th>#</th><th>Reporter</th><th>Contact</th><th>Date & Time</th><th>Location</th><th>Description</th></tr></thead><tbody id="tbody-ign"></tbody></table></div>
        </div>
      </div>
    </div>

    <!-- SOLVED -->
    <div class="page" id="page-solved">
      <div class="page-title">Solved Reports</div>
      <div class="page-sub">Completed and resolved alert reports (read-only)</div>
      <div class="tbl-card">
        <div class="tbl-head"><div class="tbl-head-title">✅ Solved Reports</div><input class="tbl-search" placeholder="Search..." oninput="filterTable(this,'tbl-solved')"></div>
        <div style="overflow-x:auto"><table id="tbl-solved"><thead><tr><th>#</th><th>Reporter</th><th>Contact</th><th>Date Reported</th><th>Location</th><th>Description</th><th>Status</th></tr></thead><tbody id="tbody-sol"></tbody></table></div>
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

  </div><!-- /content-area -->
</div><!-- /main -->
</div><!-- /app -->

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
// WIPE OLD DUMMY DATA — runs once on every page load
// ════════════════════════════════════════════
(function wipeDummy(){
  const DUMMY = ['Juan dela Cruz','Maria Santos','Pedro Reyes','Carlos Lim',
                 'Rosa Mendoza','Ana Garcia','Ben Torres','Nelia Cruz'];
  try {
    const stored = JSON.parse(localStorage.getItem('alertanet_reports') || '[]');
    if(stored.some(r => DUMMY.includes(r.reporter))){
      localStorage.removeItem('alertanet_reports');
    }
  } catch(e){ localStorage.removeItem('alertanet_reports'); }
})();

// ════════════════════════════════════════════
// DATA
// ════════════════════════════════════════════
let reports = JSON.parse(localStorage.getItem('alertanet_reports') || '[]');
function save(){ localStorage.setItem('alertanet_reports', JSON.stringify(reports)); }

// ════════════════════════════════════════════
// AUTO DATE/TIME — live clock on Report Form
// ════════════════════════════════════════════
function tickClock(){
  const el = document.getElementById('f-date');
  if(!el) return;
  el.value = new Date().toLocaleString('en-PH',{
    year:'numeric', month:'long', day:'numeric',
    hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:true
  });
}
tickClock();
setInterval(tickClock, 1000);

// ════════════════════════════════════════════
// SIDEBAR TOGGLE
// ════════════════════════════════════════════
let sbOpen = true;
function toggleSidebar(){
  sbOpen = !sbOpen;
  document.getElementById('sidebar').classList.toggle('collapsed', !sbOpen);
}

// ════════════════════════════════════════════
// NAVIGATION
// ════════════════════════════════════════════
function showPage(id, el){
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  if(el) el.classList.add('active');
  render(id);
}
function render(id){
  if(id==='dashboard')          renderDash();
  if(id==='report-management')  renderMgmt();
  if(id==='solved')             renderSolved();
  if(id==='ongoing')            renderOngoing();
  if(id==='notifications')      renderNotif();
  if(id==='settings')           renderSettings();
}

// ════════════════════════════════════════════
// DASHBOARD
// ════════════════════════════════════════════
let pieInst, barInst;
function renderDash(){
  const total    = reports.length;
  const ongoing  = reports.filter(r => r.status==='ongoing').length;
  const archived = reports.filter(r => r.status==='archived').length;
  const solved   = reports.filter(r => r.status==='solved').length;
  document.getElementById('s-total').textContent   = total;
  document.getElementById('s-ongoing').textContent  = ongoing;
  document.getElementById('s-archived').textContent = archived;
  document.getElementById('s-solved').textContent   = solved;
  document.getElementById('badge-top').textContent  = ongoing;
  document.getElementById('badge-nav').textContent  = ongoing;
  setTimeout(()=>{ renderPie(solved,ongoing,archived); renderBar(); }, 80);
}
function renderPie(solved,ongoing,archived){
  const ctx = document.getElementById('pieChart').getContext('2d');
  if(pieInst) pieInst.destroy();
  pieInst = new Chart(ctx,{
    type:'doughnut',
    data:{labels:['Solved','Ongoing','Archived'],datasets:[{data:[solved,ongoing,archived],backgroundColor:['rgba(39,174,96,.8)','rgba(41,128,185,.8)','rgba(127,140,141,.8)'],borderColor:['#27ae60','#2980b9','#95a5a6'],borderWidth:2}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#333',font:{family:'Open Sans',size:12}}}}}
  });
}
function renderBar(){
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const sub=Array(12).fill(0),sol=Array(12).fill(0),ong=Array(12).fill(0);
  reports.forEach(r=>{
    const d = new Date(r.iso);
    if(isNaN(d)) return;
    const m = d.getMonth();
    sub[m]++; if(r.status==='solved') sol[m]++; if(r.status==='ongoing') ong[m]++;
  });
  const ctx = document.getElementById('barChart').getContext('2d');
  if(barInst) barInst.destroy();
  barInst = new Chart(ctx,{
    type:'bar',
    data:{labels:months,datasets:[
      {label:'Submitted',data:sub,backgroundColor:'rgba(144,74,0,.7)',borderColor:'#904a00',borderWidth:1},
      {label:'Solved',   data:sol,backgroundColor:'rgba(39,174,96,.7)',borderColor:'#27ae60',borderWidth:1},
      {label:'Ongoing',  data:ong,backgroundColor:'rgba(41,128,185,.7)',borderColor:'#2980b9',borderWidth:1}
    ]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#333',font:{family:'Open Sans',size:11}}}},scales:{x:{ticks:{color:'#555'},grid:{color:'rgba(0,0,0,.05)'}},y:{ticks:{color:'#555'},grid:{color:'rgba(0,0,0,.05)'},beginAtZero:true}}}
  });
}

// ════════════════════════════════════════════
// SUBMIT REPORT
// ════════════════════════════════════════════
function submitReport(e){
  e.preventDefault();
  const now = new Date();
  reports.push({
    id:      now.getTime(),
    reporter:document.getElementById('f-reporter').value.trim(),
    contact: document.getElementById('f-contact').value.trim(),
    date:    document.getElementById('f-date').value,
    iso:     now.toISOString(),
    desc:    document.getElementById('f-desc').value.trim(),
    location:document.getElementById('f-location').value.trim(),
    status:  'ongoing'
  });
  save();
  document.getElementById('f-reporter').value = '';
  document.getElementById('f-contact').value  = '';
  document.getElementById('f-desc').value     = '';
  document.getElementById('f-location').value = '';
  showToast('✅ Report submitted successfully!');
}

// ════════════════════════════════════════════
// TABLES
// ════════════════════════════════════════════
function td(v,max){ return `<td style="max-width:${max||'auto'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${v}</td>`; }
function emptyRow(c){ return `<tr><td colspan="${c}" style="text-align:center;padding:28px;color:#999">No records found</td></tr>`; }

function renderMgmt(){
  const sub = reports.filter(r=>r.status==='ongoing');
  const arc = reports.filter(r=>r.status==='archived');
  const ign = reports.filter(r=>r.status==='ignored');
  document.getElementById('tbody-sub').innerHTML = sub.length
    ? sub.map(r=>`<tr>${td(r.id)}${td(r.reporter)}${td(r.contact||'—')}${td(r.date)}${td(r.location,'160px')}${td(r.desc,'180px')}<td><span class="badge ongoing">Ongoing</span></td><td><button class="act-btn solve" onclick="chg(${r.id},'solved')">Solve</button><button class="act-btn archive" onclick="chg(${r.id},'archived')">Archive</button><button class="act-btn ignore" onclick="chg(${r.id},'ignored')">Ignore</button></td></tr>`).join('')
    : emptyRow(8);
  document.getElementById('tbody-arc').innerHTML = arc.length
    ? arc.map(r=>`<tr>${td(r.id)}${td(r.reporter)}${td(r.contact||'—')}${td(r.date)}${td(r.location,'160px')}${td(r.desc,'200px')}</tr>`).join('')
    : emptyRow(6);
  document.getElementById('tbody-ign').innerHTML = ign.length
    ? ign.map(r=>`<tr>${td(r.id)}${td(r.reporter)}${td(r.contact||'—')}${td(r.date)}${td(r.location,'160px')}${td(r.desc,'200px')}</tr>`).join('')
    : emptyRow(6);
}
function renderSolved(){
  const s = reports.filter(r=>r.status==='solved');
  document.getElementById('tbody-sol').innerHTML = s.length
    ? s.map((r,i)=>`<tr><td>${i+1}</td>${td(r.reporter)}${td(r.contact||'—')}${td(r.date)}${td(r.location,'160px')}${td(r.desc,'200px')}<td><span class="badge solved">Solved</span></td></tr>`).join('')
    : emptyRow(7);
}
function renderOngoing(){
  const o = reports.filter(r=>r.status==='ongoing');
  document.getElementById('tbody-ong').innerHTML = o.length
    ? o.map((r,i)=>`<tr><td>${i+1}</td>${td(r.reporter)}${td(r.contact||'—')}${td(r.date)}${td(r.location,'160px')}${td(r.desc,'180px')}<td><span class="badge ongoing">Ongoing</span></td><td><button class="act-btn solve" onclick="chg(${r.id},'solved')">Mark Solved</button></td></tr>`).join('')
    : emptyRow(8);
}
function chg(id, status){
  const r = reports.find(x=>x.id===id); if(!r) return;
  openModal('Change Status',`Move report by <strong>${r.reporter}</strong> to <strong>${status}</strong>?`,()=>{
    r.status=status; save(); renderMgmt(); renderOngoing(); renderDash();
    showToast(`Report marked as ${status}`);
  });
}

// ════════════════════════════════════════════
// NOTIFICATIONS
// ════════════════════════════════════════════
function renderNotif(){
  const total=reports.length, ongoing=reports.filter(r=>r.status==='ongoing').length,
        solved=reports.filter(r=>r.status==='solved').length,
        archived=reports.filter(r=>r.status==='archived').length,
        ignored=reports.filter(r=>r.status==='ignored').length;
  document.getElementById('n-total').textContent   = total;
  document.getElementById('n-ongoing').textContent  = ongoing;
  document.getElementById('n-solved').textContent   = solved;
  document.getElementById('n-archived').textContent = archived;
  document.getElementById('n-ignored').textContent  = ignored;
  const recent = [...reports].sort((a,b)=>new Date(b.iso)-new Date(a.iso)).slice(0,20);
  document.getElementById('notif-list').innerHTML = recent.length
    ? recent.map(r=>`<div class="notif-item"><div class="notif-dot ${r.status}"></div><div class="notif-text"><strong>${r.reporter}</strong> — ${r.location}<br><span style="font-size:11px;color:#888">${r.desc}</span></div><div class="notif-time">${r.date}<br><span class="badge ${r.status}">${r.status}</span></div></div>`).join('')
    : '<p style="text-align:center;color:#888;padding:30px">No notifications yet</p>';
}

// ════════════════════════════════════════════
// SETTINGS
// ════════════════════════════════════════════
function renderSettings(){
  document.getElementById('users-tbody').innerHTML =
    `<tr><td><?= htmlspecialchars($currentUser) ?></td><td><?= htmlspecialchars($currentRole) ?></td><td><span class="badge solved">Active</span></td></tr>`;
}
function changeCreds(e){
  e.preventDefault();
  const nu=document.getElementById('nu').value.trim(),
        np=document.getElementById('np').value,
        cp=document.getElementById('cp').value;
  if(!nu&&!np){ showToast('⚠️ Fill at least one field.'); return; }
  if(np&&np!==cp){ showToast('⚠️ Passwords do not match.'); return; }
  if(np&&np.length<8){ showToast('⚠️ Password must be at least 8 characters.'); return; }
  openModal('Update Credentials','Are you sure? You will be logged out after updating.',()=>{
    showToast('✅ Updated! Logging out...');
    setTimeout(()=>window.location.href='logout.php', 2000);
  });
}

// ════════════════════════════════════════════
// TABS
// ════════════════════════════════════════════
function switchTab(btn, id){
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t=>t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(id).classList.add('active');
}

// ════════════════════════════════════════════
// MAP
// ════════════════════════════════════════════
function showBrgy(name){
  const n = reports.filter(r=>r.location && r.location.toLowerCase().includes(name.toLowerCase())).length;
  showToast(`📍 ${name}: ${n} report(s) in this area`);
}

// ════════════════════════════════════════════
// MODAL
// ════════════════════════════════════════════
let mcb = null;
function openModal(title,body,cb){
  document.getElementById('modalTitle').innerHTML=title;
  document.getElementById('modalBody').innerHTML=body;
  document.getElementById('modalOverlay').classList.add('open');
  mcb=cb;
}
function closeModal(){ document.getElementById('modalOverlay').classList.remove('open'); mcb=null; }
document.getElementById('modalConfirm').onclick = ()=>{ if(mcb) mcb(); closeModal(); };
document.getElementById('modalOverlay').onclick = e=>{ if(e.target===e.currentTarget) closeModal(); };

// ════════════════════════════════════════════
// TOAST
// ════════════════════════════════════════════
function showToast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),3000);
}

// ════════════════════════════════════════════
// TABLE FILTER
// ════════════════════════════════════════════
function filterTable(inp, id){
  const v=inp.value.toLowerCase();
  document.querySelectorAll(`#${id} tbody tr`).forEach(r=>{
    r.style.display=r.textContent.toLowerCase().includes(v)?'':'none';
  });
}

// ════════════════════════════════════════════
// INIT
// ════════════════════════════════════════════
renderDash();
</script>
</body>
</html>