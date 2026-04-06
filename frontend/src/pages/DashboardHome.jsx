import React, { useEffect, useMemo, useState, useRef } from "react";
import { useReports } from "../context/ReportsContext";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell
} from "recharts";

// ─────────────────────────────────────────────────────────────
// Leaflet CDN URLs — injected dynamically, no npm install needed
// ─────────────────────────────────────────────────────────────
const LEAFLET_CSS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
const LEAFLET_JS  = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";

const URBIZTONDO_CENTER = [16.6735, 120.3285];

// Corrected boundary matching actual Urbiztondo coastline
const URBIZTONDO_BOUNDARY = [
  [16.6920, 120.3350],
  [16.6900, 120.3430],
  [16.6860, 120.3490],
  [16.6800, 120.3530],
  [16.6740, 120.3540],
  [16.6680, 120.3510],
  [16.6620, 120.3460],
  [16.6570, 120.3390],
  [16.6560, 120.3310],
  [16.6590, 120.3230],
  [16.6650, 120.3170],
  [16.6720, 120.3140],
  [16.6800, 120.3150],
  [16.6860, 120.3200],
  [16.6900, 120.3270],
  [16.6920, 120.3350],
];

const STATUS_COLORS = {
  ongoing:  "#e74c3c",
  solved:   "#27ae60",
  archived: "#95a5a6",
  archive:  "#95a5a6",
  ignored:  "#f0a500",
};

function getStatusColor(status) {
  return STATUS_COLORS[status?.toLowerCase()] || "#888";
}

function escHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function scatterOffset(index) {
  const lat = ((index * 0.0018 + index * index * 0.00004) % 0.012) * (index % 2 === 0 ? 1 : -1);
  const lng = ((index * 0.0014 + index * index * 0.00003) % 0.010) * (index % 3 === 0 ? -1 : 1);
  return [lat, lng];
}

// ── Dynamically inject Leaflet CSS + JS into <head> ──────────
function loadLeaflet(callback) {
  if (window.L) { callback(); return; }

  if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
    const link = document.createElement("link");
    link.rel  = "stylesheet";
    link.href = LEAFLET_CSS;
    document.head.appendChild(link);
  }

  if (!document.querySelector(`script[src="${LEAFLET_JS}"]`)) {
    const script   = document.createElement("script");
    script.src     = LEAFLET_JS;
    script.onload  = () => { if (window.L) callback(); };
    script.onerror = () => console.error("AlertaNet: Failed to load Leaflet JS from CDN.");
    document.head.appendChild(script);
  } else {
    // Script tag already injected, poll until window.L is ready
    const poll = setInterval(() => {
      if (window.L) { clearInterval(poll); callback(); }
    }, 80);
  }
}

// ── Leaflet Map React Component ──────────────────────────────
const UrbiztondoMap = ({ reports }) => {
  const containerRef = useRef(null);
  const mapRef       = useRef(null);
  const markersRef   = useRef([]);
  const [ready, setReady] = useState(!!window.L);

  // Load Leaflet once
  useEffect(() => {
    if (window.L) { setReady(true); return; }
    loadLeaflet(() => setReady(true));
  }, []);

  // Init map after Leaflet is ready and DOM container is mounted
  useEffect(() => {
    if (!ready || !containerRef.current || mapRef.current) return;

    const L   = window.L;
    const map = L.map(containerRef.current, {
      center: URBIZTONDO_CENTER,
      zoom: 14,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors",
      maxZoom: 19,
    }).addTo(map);

    const boundary = L.polygon(URBIZTONDO_BOUNDARY, {
      color:       "#e74c3c",
      weight:      2.5,
      opacity:     0.9,
      fillColor:   "#904a00",
      fillOpacity: 0.10,
      dashArray:   "6,5",
    }).addTo(map);

    boundary.bindTooltip(
      "<strong style='font-family:Montserrat,sans-serif;color:#430a0a;font-size:13px'>🏘️ Urbiztondo, San Juan, La Union</strong>",
      { sticky: true, direction: "top" }
    );

    map.fitBounds(boundary.getBounds(), { padding: [30, 30] });
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [ready]);

  // Update markers whenever reports or ready state changes
  useEffect(() => {
    const L   = window.L;
    const map = mapRef.current;
    if (!L || !map) return;

    markersRef.current.forEach(m => map.removeLayer(m));
    markersRef.current = [];

    reports.forEach((r, i) => {
      const [dLat, dLng] = scatterOffset(i);
      const lat       = URBIZTONDO_CENTER[0] + dLat;
      const lng       = URBIZTONDO_CENTER[1] + dLng;
      const statusKey = r.status?.toLowerCase() || "ongoing";
      const color     = getStatusColor(statusKey);

      const icon = L.divIcon({
        className: "",
        html: `<div style="
          width:13px;height:13px;border-radius:50%;
          background:${color};border:2.5px solid #fff;
          box-shadow:0 2px 8px rgba(0,0,0,0.45);
          cursor:pointer;
        "></div>`,
        iconSize:    [13, 13],
        iconAnchor:  [6, 6],
        popupAnchor: [0, -10],
      });

      const dateStr = r.timestamp && !isNaN(new Date(r.timestamp))
        ? new Date(r.timestamp).toLocaleString()
        : (r.date || "Unknown time");

      const marker = L.marker([lat, lng], { icon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family:'Open Sans',sans-serif;min-width:210px">
            <div style="font-family:'Montserrat',sans-serif;font-weight:700;font-size:13px;color:#430a0a;margin-bottom:6px">
              📋 Report #${escHtml(String(r.id || i + 1))}
            </div>
            <div style="font-size:12px;margin-bottom:3px"><strong>Reporter:</strong> ${escHtml(r.reporter)}</div>
            <div style="font-size:12px;margin-bottom:3px"><strong>Location:</strong> ${escHtml(r.location || "—")}</div>
            <div style="font-size:12px;color:#666;margin-bottom:6px;font-style:italic">
              ${escHtml((r.description || "").substring(0, 90))}${(r.description || "").length > 90 ? "…" : ""}
            </div>
            <div style="font-size:10px;color:#888;margin-bottom:6px">${escHtml(dateStr)}</div>
            <span style="
              display:inline-block;padding:2px 10px;border-radius:10px;
              font-size:10px;font-weight:700;font-family:'Montserrat',sans-serif;
              background:${color}22;color:${color};border:1px solid ${color}66;
            ">${statusKey.toUpperCase()}</span>
          </div>
        `, { maxWidth: 270 });

      markersRef.current.push(marker);
    });
  }, [reports, ready]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {!ready && (
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(251,231,231,0.9)", borderRadius: "12px", zIndex: 10,
          fontFamily: "'Montserrat',sans-serif", fontSize: "13px",
          color: "#430a0a", fontWeight: 600,
        }}>
          🗺️ Loading map…
        </div>
      )}
      <div ref={containerRef} style={{ width: "100%", height: "100%", borderRadius: "12px" }} />
    </div>
  );
};

// ── Main Dashboard Component ─────────────────────────────────
const DashboardHome = () => {
  const { reports } = useReports();

  const [stats, setStats] = useState([
    { label: "Total Reports",    value: 0, colorClass: "green",  key: "total"    },
    { label: "Ongoing Reports",  value: 0, colorClass: "blue",   key: "ongoing"  },
    { label: "Archived Reports", value: 0, colorClass: "yellow", key: "archived" },
    { label: "Solved Reports",   value: 0, colorClass: "green2", key: "solved"   },
  ]);

  useEffect(() => {
    setStats(prev => prev.map(stat => {
      if (stat.key === "total")    return { ...stat, value: reports.length };
      if (stat.key === "ongoing")  return { ...stat, value: reports.filter(r => r.status?.toLowerCase() === "ongoing").length };
      if (stat.key === "archived") return { ...stat, value: reports.filter(r => r.status?.toLowerCase() === "archive" || r.status?.toLowerCase() === "archived").length };
      if (stat.key === "solved")   return { ...stat, value: reports.filter(r => r.status?.toLowerCase() === "solved").length };
      return stat;
    }));
  }, [reports]);

  const ongoingCount  = reports.filter(r => r.status?.toLowerCase() === "ongoing").length;
  const solvedCount   = reports.filter(r => r.status?.toLowerCase() === "solved").length;
  const archivedCount = reports.filter(r => r.status?.toLowerCase() === "archive" || r.status?.toLowerCase() === "archived").length;

  const pieData = [
    { name: "Solved",   value: solvedCount   },
    { name: "Ongoing",  value: ongoingCount  },
    { name: "Archived", value: archivedCount },
  ];
  const PIE_COLORS = ["rgba(39,174,96,0.85)", "rgba(41,128,185,0.85)", "rgba(127,140,141,0.85)"];

  const barData = useMemo(() => {
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const sub = Array(12).fill(0), sol = Array(12).fill(0), ong = Array(12).fill(0);
    reports.forEach(r => {
      const d = new Date(r.timestamp || r.iso);
      if (isNaN(d)) return;
      const m = d.getMonth();
      sub[m]++;
      if (r.status?.toLowerCase() === "solved")  sol[m]++;
      if (r.status?.toLowerCase() === "ongoing") ong[m]++;
    });
    return months.map((name, i) => ({ name, Submitted: sub[i], Solved: sol[i], Ongoing: ong[i] }));
  }, [reports]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .dh-wrap { flex:1; overflow-y:auto; padding:24px; background:#904a00; font-family:'Open Sans',sans-serif; }
        .dh-wrap::-webkit-scrollbar { width:5px; }
        .dh-wrap::-webkit-scrollbar-thumb { background:#c0392b; border-radius:3px; }
        .dh-page-title { font-family:'Montserrat',sans-serif; font-size:20px; font-weight:800; color:#f0a500; margin-bottom:6px; }
        .dh-page-sub   { font-size:12px; color:#c9a8a8; margin-bottom:24px; }

        .dh-stats-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:16px; margin-bottom:24px; }
        .dh-stat-card  { background:#fbe7e7; border:1px solid rgba(139,26,26,0.15); border-radius:16px; padding:20px 22px; display:flex; align-items:center; gap:16px; transition:transform .2s,box-shadow .2s; }
        .dh-stat-card:hover { transform:translateY(-2px); box-shadow:0 8px 24px rgba(0,0,0,.3); }
        .dh-stat-icon  { width:48px; height:48px; border-radius:12px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .dh-stat-icon svg { width:24px; height:24px; stroke:#fff; fill:none; }
        .dh-stat-icon.green  { background:rgba(39,174,96,.25);  border:1px solid rgba(39,174,96,.4);  }
        .dh-stat-icon.blue   { background:rgba(41,128,185,.25); border:1px solid rgba(41,128,185,.4); }
        .dh-stat-icon.yellow { background:rgba(243,156,18,.25); border:1px solid rgba(243,156,18,.4); }
        .dh-stat-icon.green2 { background:rgba(39,174,96,.25);  border:1px solid rgba(39,174,96,.4);  }
        .dh-stat-val   { font-family:'Montserrat',sans-serif; font-size:28px; font-weight:800; line-height:1; }
        .dh-stat-val.green  { color:#27ae60; }
        .dh-stat-val.blue   { color:#2980b9; }
        .dh-stat-val.yellow { color:#f39c12; }
        .dh-stat-val.green2 { color:#27ae60; }
        .dh-stat-lbl { font-size:11px; color:#555; margin-top:4px; }

        .dh-charts-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:24px; }
        @media(max-width:900px) { .dh-charts-grid { grid-template-columns:1fr; } }
        .dh-chart-card  { background:#fbe7e7; border:1px solid rgba(139,26,26,0.15); border-radius:16px; padding:20px; }
        .dh-chart-title { font-family:'Montserrat',sans-serif; font-size:13px; font-weight:700; color:#430a0a; margin-bottom:16px; }
        .dh-chart-wrap  { position:relative; height:220px; }

        .dh-map-card  { background:#fbe7e7; border:1px solid rgba(139,26,26,0.15); border-radius:16px; padding:20px; margin-bottom:24px; }
        .dh-map-title { font-family:'Montserrat',sans-serif; font-size:13px; font-weight:700; color:#430a0a; margin-bottom:14px; }
        .dh-map-box   { border-radius:12px; height:380px; position:relative; overflow:hidden; border:1px solid rgba(240,165,0,0.25); }

        /* Critical: fix Leaflet z-index inside React overflow:hidden wrappers */
        .dh-map-box .leaflet-pane         { z-index:4  !important; }
        .dh-map-box .leaflet-tile-pane    { z-index:2  !important; }
        .dh-map-box .leaflet-overlay-pane { z-index:4  !important; }
        .dh-map-box .leaflet-marker-pane  { z-index:6  !important; }
        .dh-map-box .leaflet-popup-pane   { z-index:8  !important; }
        .dh-map-box .leaflet-control      { z-index:10 !important; }
        .dh-map-box .leaflet-top,
        .dh-map-box .leaflet-bottom       { z-index:10 !important; }

        .leaflet-popup-content-wrapper { border-radius:10px !important; box-shadow:0 6px 24px rgba(0,0,0,.25) !important; }
        .leaflet-popup-content { font-family:'Open Sans',sans-serif !important; font-size:13px !important; color:#333 !important; line-height:1.6 !important; margin:12px 14px !important; }

        .dh-map-legend-box {
          position:absolute; bottom:16px; right:16px; z-index:1000;
          background:rgba(255,255,255,0.93); border-radius:10px;
          padding:10px 14px; box-shadow:0 4px 16px rgba(0,0,0,.18);
          font-family:'Open Sans',sans-serif; font-size:12px; color:#333;
          display:flex; flex-direction:column; gap:6px;
          border:1px solid rgba(240,165,0,0.3); pointer-events:none;
        }
        .dh-map-legend-box .leg-title { font-family:'Montserrat',sans-serif; font-weight:700; font-size:10px; color:#430a0a; margin-bottom:2px; letter-spacing:.8px; text-transform:uppercase; }
        .dh-leg-item { display:flex; align-items:center; gap:7px; }
        .dh-leg-dot  { width:10px; height:10px; border-radius:50%; flex-shrink:0; }

        .dh-log-card { background:#fbe7e7; border:1px solid rgba(139,26,26,0.15); border-radius:16px; overflow:hidden; margin-bottom:20px; }
        .dh-log-head { padding:16px 20px; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(139,26,26,0.12); background:rgba(139,26,26,0.04); }
        .dh-log-head-title { font-family:'Montserrat',sans-serif; font-size:13px; font-weight:700; color:#430a0a; }
        .dh-ws-badge { font-size:10px; font-weight:700; color:#f0a500; background:rgba(240,165,0,0.1); border:1px solid rgba(240,165,0,0.3); padding:2px 8px; border-radius:6px; font-family:'Montserrat',sans-serif; letter-spacing:1px; }
        .dh-log-body { padding:16px 20px; max-height:380px; overflow-y:auto; }
        .dh-log-body::-webkit-scrollbar { width:3px; }
        .dh-log-body::-webkit-scrollbar-thumb { background:#c0392b; border-radius:2px; }
        .dh-log-item { background:rgba(67,10,10,0.08); border:1px solid rgba(139,26,26,0.08); border-radius:10px; padding:12px 16px; margin-bottom:10px; transition:transform .15s; }
        .dh-log-item:hover { transform:translateX(4px); }
        .dh-log-row { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px; }
        .dh-log-reporter { font-weight:700; font-size:13px; color:#430a0a; }
        .dh-log-desc { font-size:12px; color:#555; font-style:italic; margin-bottom:8px; }
        .dh-log-footer { display:flex; justify-content:space-between; font-size:10px; color:#888; padding-top:8px; border-top:1px solid rgba(139,26,26,0.07); }
        .dh-empty { text-align:center; padding:40px; color:#999; font-size:12px; }

        .dh-badge { display:inline-flex; align-items:center; justify-content:center; padding:3px 10px; border-radius:20px; font-size:10px; font-weight:700; font-family:'Montserrat',sans-serif; letter-spacing:.5px; }
        .dh-badge.ongoing  { background:rgba(41,128,185,.15); color:#1a6fa0; border:1px solid rgba(41,128,185,.3); }
        .dh-badge.solved   { background:rgba(39,174,96,.15);  color:#1e8449; border:1px solid rgba(39,174,96,.3);  }
        .dh-badge.archived { background:rgba(127,140,141,.15);color:#5d6d7e; border:1px solid rgba(127,140,141,.3);}
        .dh-badge.ignored  { background:rgba(44,62,80,.1);    color:#5d6d7e; border:1px solid rgba(127,140,141,.2);}
      `}</style>

      <div className="dh-wrap">
        <div className="dh-page-title">Dashboard Overview</div>
        <div className="dh-page-sub">AlertaNet — Barangay Alert Monitoring System</div>

        {/* Stat Cards */}
        <div className="dh-stats-grid">
          <div className="dh-stat-card">
            <div className="dh-stat-icon green">
              <svg viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
            </div>
            <div>
              <div className="dh-stat-val green">{stats.find(s => s.key === "total")?.value || 0}</div>
              <div className="dh-stat-lbl">Total Reports</div>
            </div>
          </div>
          <div className="dh-stat-card">
            <div className="dh-stat-icon blue">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth="2"/><polyline points="12 6 12 12 16 14" strokeWidth="2" strokeLinecap="round"/></svg>
            </div>
            <div>
              <div className="dh-stat-val blue">{stats.find(s => s.key === "ongoing")?.value || 0}</div>
              <div className="dh-stat-lbl">Ongoing Reports</div>
            </div>
          </div>
          <div className="dh-stat-card">
            <div className="dh-stat-icon yellow">
              <svg viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"/></svg>
            </div>
            <div>
              <div className="dh-stat-val yellow">{stats.find(s => s.key === "archived")?.value || 0}</div>
              <div className="dh-stat-lbl">Archived Reports</div>
            </div>
          </div>
          <div className="dh-stat-card">
            <div className="dh-stat-icon green2">
              <svg viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
            <div>
              <div className="dh-stat-val green2">{stats.find(s => s.key === "solved")?.value || 0}</div>
              <div className="dh-stat-lbl">Solved Reports</div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="dh-charts-grid">
          <div className="dh-chart-card">
            <div className="dh-chart-title">📊 Report Status Distribution</div>
            <div className="dh-chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={PIE_COLORS[i]} stroke={PIE_COLORS[i].replace("0.85","1")} strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background:"#fbe7e7", border:"1px solid rgba(139,26,26,0.2)", borderRadius:"8px", fontSize:"12px" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize:"12px", fontFamily:"Open Sans" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="dh-chart-card">
            <div className="dh-chart-title">📈 Monthly Submissions</div>
            <div className="dh-chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} barSize={10}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,26,26,0.08)" vertical={false} />
                  <XAxis dataKey="name" stroke="#555" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#555" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ background:"#fbe7e7", border:"1px solid rgba(139,26,26,0.2)", borderRadius:"8px", fontSize:"12px" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize:"11px", fontFamily:"Open Sans" }} />
                  <Bar dataKey="Submitted" fill="rgba(144,74,0,0.75)"  radius={[4,4,0,0]} />
                  <Bar dataKey="Solved"    fill="rgba(39,174,96,0.75)" radius={[4,4,0,0]} />
                  <Bar dataKey="Ongoing"   fill="rgba(41,128,185,0.75)"radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Interactive Leaflet Map */}
        <div className="dh-map-card">
          <div className="dh-map-title">🗺️ Interactive Barangay Alert Map — Urbiztondo, San Juan, La Union</div>
          <div className="dh-map-box">
            <UrbiztondoMap reports={reports} />
            <div className="dh-map-legend-box">
              <div className="leg-title">Legend</div>
              <div className="dh-leg-item"><div className="dh-leg-dot" style={{background:"#e74c3c"}}></div>Ongoing Alert</div>
              <div className="dh-leg-item"><div className="dh-leg-dot" style={{background:"#27ae60"}}></div>Solved</div>
              <div className="dh-leg-item"><div className="dh-leg-dot" style={{background:"#95a5a6"}}></div>Archived</div>
              <div className="dh-leg-item"><div className="dh-leg-dot" style={{background:"#f0a500"}}></div>Ignored</div>
            </div>
          </div>
        </div>

        {/* Live Logs */}
        <div className="dh-log-card">
          <div className="dh-log-head">
            <div className="dh-log-head-title">Live Logs</div>
            <span className="dh-ws-badge">WS CONNECTED</span>
          </div>
          <div className="dh-log-body">
            {reports.filter(r => r.status?.toLowerCase() !== "ignored").length === 0 ? (
              <div className="dh-empty">No active reports found</div>
            ) : (
              [...reports]
                .filter(r => r.status?.toLowerCase() !== "ignored")
                .sort((a, b) => new Date(b.timestamp || b.iso) - new Date(a.timestamp || a.iso))
                .map(r => {
                  const statusKey  = r.status?.toLowerCase();
                  const badgeClass = statusKey === "ongoing"  ? "ongoing"
                    : statusKey === "solved"   ? "solved"
                    : statusKey === "archive" || statusKey === "archived" ? "archived"
                    : "ignored";
                  const dateStr = r.timestamp && !isNaN(new Date(r.timestamp))
                    ? new Date(r.timestamp).toLocaleString() : "Time Unknown";
                  return (
                    <div key={r.id} className="dh-log-item">
                      <div className="dh-log-row">
                        <span className="dh-log-reporter">{r.reporter}</span>
                        <span className={`dh-badge ${badgeClass}`}>{r.status}</span>
                      </div>
                      <div className="dh-log-desc">"{r.description}"</div>
                      <div className="dh-log-footer">
                        <span>Location: {r.location || "Unknown"}</span>
                        <span>{dateStr}</span>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default DashboardHome;