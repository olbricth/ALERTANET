import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useReports } from "../context/ReportsContext";
import { useTheme } from "../context/ThemeContext";
import Footer from "../components/Footer";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell,
} from "recharts";

/* ══════════════════════════════════════════════════════════
   Leaflet loader — jsDelivr + cdnjs fallback
   (avoids Microsoft Tracking Prevention blocking unpkg)
══════════════════════════════════════════════════════════ */
let L_PROMISE = null;
function loadLeaflet() {
  if (L_PROMISE) return L_PROMISE;
  L_PROMISE = new Promise((resolve) => {
    if (window.L && window.L.circleMarker) return resolve(window.L);

    /* CSS */
    if (!document.querySelector('link[href*="leaflet"]')) {
      const css = document.createElement("link");
      css.rel   = "stylesheet";
      css.href  = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.min.css";
      document.head.appendChild(css);
    }

    /* JS — primary then fallback */
    const loadScript = (src, onErr) => {
      const s   = document.createElement("script");
      s.src     = src;
      s.onload  = () => resolve(window.L);
      s.onerror = onErr || (() => {});
      document.head.appendChild(s);
    };

    loadScript(
      "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.min.js",
      () => loadScript("https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js")
    );
  });
  return L_PROMISE;
}

/* ── dot colour by status ── */
const DOT_COLOR = (status) => {
  switch ((status || "").toLowerCase()) {
    case "ongoing":
    case "active":   return "#2980b9";   // blue
    case "solved":   return "#27ae60";   // green
    case "archive":
    case "archived": return "#7f8c8d";   // grey
    case "ignored":  return "#e67e22";   // orange
    default:         return "#e74c3c";   // red fallback
  }
};

/* ══════════════════════════════════════════════════════════
   AlertMap  — self-contained, handles async init correctly
══════════════════════════════════════════════════════════ */
const AlertMap = ({ reports }) => {
  const containerRef  = useRef(null);
  const mapRef        = useRef(null);
  const groupRef      = useRef(null);
  const isReadyRef    = useRef(false);
  const pendingRef    = useRef(reports); // hold latest reports while map loads

  /* always keep pendingRef current */
  useEffect(() => { pendingRef.current = reports; }, [reports]);

  /* draw / redraw dots */
  const drawDots = useCallback((L, group, reps) => {
    group.clearLayers();
    reps.forEach((r) => {
      const lat = parseFloat(r.latitude);
      const lng = parseFloat(r.longitude);
      if (isNaN(lat) || isNaN(lng)) return;

      const color  = DOT_COLOR(r.status);
      const circle = L.circleMarker([lat, lng], {
        radius: 10, fillColor: color,
        color: "#fff", weight: 2.5,
        opacity: 1, fillOpacity: 0.93,
      });

      const date = r.timestamp && !isNaN(new Date(r.timestamp))
        ? new Date(r.timestamp).toLocaleString() : "Unknown time";

      circle.bindPopup(`
        <div style="font-family:'Open Sans',sans-serif;font-size:12px;
                    min-width:190px;line-height:1.5;">
          <div style="font-weight:700;margin-bottom:3px;">
            ${r.reporter || "Anonymous"}
          </div>
          <div style="color:#555;font-style:italic;margin-bottom:4px;">
            ${r.description || ""}
          </div>
          <div style="color:#777;font-size:11px;">
            📍 ${r.pinpoint_address || r.pinpointAddress || r.location || "Unknown location"}
          </div>
          <div style="color:#777;font-size:11px;">🕐 ${date}</div>
          <div style="margin-top:6px;">
            <span style="display:inline-block;padding:2px 9px;border-radius:20px;
              font-size:10px;font-weight:700;font-family:'Montserrat',sans-serif;
              background:${color}22;color:${color};border:1px solid ${color}55;">
              ${r.status}
            </span>
          </div>
        </div>`);

      group.addLayer(circle);
    });
  }, []);

  /* ── init map once ── */
  useEffect(() => {
    let alive = true;
    loadLeaflet().then((L) => {
      if (!alive || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, { zoomControl: true })
                   .setView([16.6737, 120.4069], 13);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      const group = L.layerGroup().addTo(map);

      mapRef.current   = map;
      groupRef.current = group;
      isReadyRef.current = true;

      /* draw whatever reports arrived while we were loading */
      drawDots(L, group, pendingRef.current);
    });
    return () => { alive = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── redraw when reports change (map already ready) ── */
  useEffect(() => {
    if (!isReadyRef.current || !groupRef.current || !window.L) return;
    drawDots(window.L, groupRef.current, reports);
  }, [reports, drawDots]);

  return <div ref={containerRef} style={{ width:"100%", height:"100%" }} />;
};

/* ══════════════════════════════════════════════════════════
   DashboardHome
══════════════════════════════════════════════════════════ */
const DashboardHome = () => {
  const { reports } = useReports();
  const { theme }   = useTheme();

  /* ── stat cards ── */
  const [stats, setStats] = useState([
    { label:"Total Reports",    value:0, colorClass:"green",  key:"total"    },
    { label:"Ongoing Reports",  value:0, colorClass:"blue",   key:"ongoing"  },
    { label:"Archived Reports", value:0, colorClass:"yellow", key:"archived" },
    { label:"Solved Reports",   value:0, colorClass:"green2", key:"solved"   },
  ]);

  useEffect(() => {
    setStats(prev => prev.map(s => {
      if (s.key === "total")    return { ...s, value: reports.filter(r => r.status?.toLowerCase() !== "ignored").length };
      if (s.key === "ongoing")  return { ...s, value: reports.filter(r => r.status?.toLowerCase() === "ongoing").length };
      if (s.key === "archived") return { ...s, value: reports.filter(r => ["archive","archived"].includes(r.status?.toLowerCase())).length };
      if (s.key === "solved")   return { ...s, value: reports.filter(r => r.status?.toLowerCase() === "solved").length };
      return s;
    }));
  }, [reports]);

  /* ── charts ── */
  const ongoingCount  = reports.filter(r => r.status?.toLowerCase() === "ongoing").length;
  const solvedCount   = reports.filter(r => r.status?.toLowerCase() === "solved").length;
  const archivedCount = reports.filter(r => ["archive","archived"].includes(r.status?.toLowerCase())).length;

  const pieData    = [
    { name:"Solved",   value:solvedCount   },
    { name:"Ongoing",  value:ongoingCount  },
    { name:"Archived", value:archivedCount },
  ];
  const PIE_COLORS = ["rgba(39,174,96,0.85)","rgba(41,128,185,0.85)","rgba(127,140,141,0.85)"];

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
    return months.map((name, i) => ({ name, Submitted:sub[i], Solved:sol[i], Ongoing:ong[i] }));
  }, [reports]);

  /* ── mappable reports (have valid lat/lng, not ignored) ── */
  const mappableReports = useMemo(() =>
    reports.filter(r => {
      const lat = parseFloat(r.latitude);
      const lng = parseFloat(r.longitude);
      return !isNaN(lat) && !isNaN(lng) && r.status?.toLowerCase() !== "ignored";
    }),
  [reports]);

  const t = theme;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .dh-wrap{flex:1;overflow-y:auto;display:flex;flex-direction:column;background:${t.bg};font-family:'Open Sans',sans-serif;}
        .dh-inner{flex:1;padding:24px;}
        .dh-wrap::-webkit-scrollbar{width:5px;}
        .dh-wrap::-webkit-scrollbar-thumb{background:${t.accent}66;border-radius:3px;}

        .dh-page-title{font-family:'Montserrat',sans-serif;font-size:28px;font-weight:800;color:${t.accent};margin-bottom:6px;}
        .dh-page-sub{font-size:15px;color:${t.textMuted};margin-bottom:24px;}

        /* stat cards */
        .dh-stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:24px;}
        .dh-stat-card{background:${t.card};border:1px solid ${t.cardBorder};border-radius:16px;padding:20px 22px;display:flex;align-items:center;gap:16px;transition:transform 0.2s,box-shadow 0.2s;}
        .dh-stat-card:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(0,0,0,0.3);}
        .dh-stat-icon{width:48px;height:48px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
        .dh-stat-icon svg{width:24px;height:24px;stroke:#fff;fill:none;}
        .dh-stat-icon.green {background:rgba(39,174,96,0.25); border:1px solid rgba(39,174,96,0.4);}
        .dh-stat-icon.blue  {background:rgba(41,128,185,0.25);border:1px solid rgba(41,128,185,0.4);}
        .dh-stat-icon.yellow{background:rgba(243,156,18,0.25);border:1px solid rgba(243,156,18,0.4);}
        .dh-stat-icon.green2{background:rgba(39,174,96,0.25); border:1px solid rgba(39,174,96,0.4);}
        .dh-stat-val{font-family:'Montserrat',sans-serif;font-size:28px;font-weight:800;line-height:1;}
        .dh-stat-val.green {color:#27ae60;} .dh-stat-val.blue{color:#2980b9;}
        .dh-stat-val.yellow{color:#f39c12;} .dh-stat-val.green2{color:#27ae60;}
        .dh-stat-lbl{font-size:11px;color:${t.textMuted};margin-top:4px;}

        /* map card */
        .dh-map-card{background:${t.card};border:1px solid ${t.cardBorder};border-radius:16px;padding:20px;margin-bottom:24px;}
        .dh-map-header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;}
        .dh-map-header-title{font-family:'Montserrat',sans-serif;font-size:13px;font-weight:700;color:${t.text};}
        .dh-map-legend{display:flex;align-items:center;gap:12px;flex-wrap:wrap;}
        .dh-map-legend-item{display:flex;align-items:center;gap:5px;font-size:11px;color:${t.textMuted};}
        .dh-map-legend-dot{width:10px;height:10px;border-radius:50%;border:2px solid rgba(255,255,255,0.55);flex-shrink:0;}
        .dh-map-box{border-radius:12px;height:450px;position:relative;overflow:hidden;border:1px solid ${t.accent}1a;}
        .dh-map-no-pin{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);z-index:500;pointer-events:none;}
        .dh-map-no-pin span{background:rgba(0,0,0,0.6);color:#fff;padding:6px 18px;border-radius:20px;font-size:12px;white-space:nowrap;font-family:'Open Sans',sans-serif;}

        /* charts */
        .dh-charts-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px;}
        @media(max-width:900px){.dh-charts-grid{grid-template-columns:1fr;}}
        .dh-chart-card{background:${t.card};border:1px solid ${t.cardBorder};border-radius:16px;padding:20px;}
        .dh-chart-title{font-family:'Montserrat',sans-serif;font-size:13px;font-weight:700;color:${t.text};margin-bottom:16px;}
        .dh-chart-wrap{position:relative;height:220px;}

        /* live logs */
        .dh-log-card{background:${t.card};border:1px solid ${t.cardBorder};border-radius:16px;overflow:hidden;margin-bottom:24px;}
        .dh-log-head{padding:16px 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid ${t.cardBorder};background:${t.accent}08;}
        .dh-log-head-title{font-family:'Montserrat',sans-serif;font-size:13px;font-weight:700;color:${t.text};}
        .dh-ws-badge{font-size:10px;font-weight:700;color:${t.accent};background:${t.accent}1a;border:1px solid ${t.accent}4d;padding:2px 8px;border-radius:6px;font-family:'Montserrat',sans-serif;letter-spacing:1px;}
        .dh-log-body{padding:16px 20px;max-height:380px;overflow-y:auto;}
        .dh-log-body::-webkit-scrollbar{width:3px;}
        .dh-log-body::-webkit-scrollbar-thumb{background:${t.accent}66;border-radius:2px;}
        .dh-log-item{background:${t.accent}0d;border:1px solid ${t.cardBorder};border-radius:10px;padding:12px 16px;margin-bottom:10px;transition:transform 0.15s;}
        .dh-log-item:hover{transform:translateX(4px);}
        .dh-log-row{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;}
        .dh-log-reporter{font-weight:700;font-size:13px;color:${t.text};}
        .dh-log-desc{font-size:12px;color:${t.textMuted};font-style:italic;margin-bottom:8px;}
        .dh-log-footer{display:flex;justify-content:space-between;font-size:10px;color:${t.textMuted};padding-top:8px;border-top:1px solid ${t.cardBorder};}
        .dh-empty{text-align:center;padding:40px;color:${t.textMuted};font-size:12px;}

        .dh-badge{display:inline-flex;align-items:center;justify-content:center;padding:3px 10px;border-radius:20px;font-size:10px;font-weight:700;font-family:'Montserrat',sans-serif;letter-spacing:0.5px;}
        .dh-badge.ongoing {background:rgba(41,128,185,0.15);color:#1a6fa0;border:1px solid rgba(41,128,185,0.3);}
        .dh-badge.solved  {background:rgba(39,174,96,0.15); color:#1e8449;border:1px solid rgba(39,174,96,0.3);}
        .dh-badge.archived{background:rgba(127,140,141,0.15);color:#5d6d7e;border:1px solid rgba(127,140,141,0.3);}
        .dh-badge.ignored {background:rgba(44,62,80,0.1);   color:#5d6d7e;border:1px solid rgba(127,140,141,0.2);}

        /* Leaflet inside map box */
        .dh-map-box .leaflet-pane{z-index:1;}
        .dh-map-box .leaflet-top,.dh-map-box .leaflet-bottom{z-index:2;}
      `}</style>

      <div className="dh-wrap">
        <div className="dh-inner">
          <div className="dh-page-title">Dashboard Overview</div>
          <div className="dh-page-sub">AlertaNet — Barangay Alert Monitoring System</div>

          {/* ── Stat Cards ── */}
          <div className="dh-stats-grid">
            {stats.map((stat) => (
              <div key={stat.key} className="dh-stat-card">
                <div className={`dh-stat-icon ${stat.colorClass}`}>
                  {stat.key === "total"    && <svg viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>}
                  {stat.key === "ongoing"  && <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth="2"/><polyline points="12 6 12 12 16 14" strokeWidth="2" strokeLinecap="round"/></svg>}
                  {stat.key === "archived" && <svg viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"/></svg>}
                  {stat.key === "solved"   && <svg viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}
                </div>
                <div>
                  <div className={`dh-stat-val ${stat.colorClass}`}>{stat.value}</div>
                  <div className="dh-stat-lbl">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Leaflet Alert Map ── */}
          <div className="dh-map-card">
            <div className="dh-map-header">
              <div className="dh-map-header-title">🗺️ Interactive Barangay Alert Map</div>
              <div className="dh-map-legend">
                <div className="dh-map-legend-item">
                  <div className="dh-map-legend-dot" style={{ background:"#2980b9" }} /> Ongoing
                </div>
                <div className="dh-map-legend-item">
                  <div className="dh-map-legend-dot" style={{ background:"#27ae60" }} /> Solved
                </div>
                <div className="dh-map-legend-item">
                  <div className="dh-map-legend-dot" style={{ background:"#7f8c8d" }} /> Archived
                </div>
                <div className="dh-map-legend-item" style={{ fontSize:10, opacity:0.65 }}>
                  {mappableReports.length} pinned report{mappableReports.length !== 1 ? "s" : ""}
                </div>
              </div>
            </div>
            <div className="dh-map-box">
              <AlertMap reports={mappableReports} />
              {mappableReports.length === 0 && (
                <div className="dh-map-no-pin">
                  <span>📍 No pinned reports yet — submit a report with a map pin to see dots here</span>
                </div>
              )}
            </div>
          </div>

          {/* ── Charts ── */}
          <div className="dh-charts-grid">
            <div className="dh-chart-card">
              <div className="dh-chart-title">📊 Report Status Distribution</div>
              <div className="dh-chart-wrap">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i]} stroke={PIE_COLORS[i].replace("0.85","1")} strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background:t.card, border:`1px solid ${t.cardBorder}`, borderRadius:"8px", fontSize:"12px", color:t.text }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize:"12px", fontFamily:"Open Sans" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="dh-chart-card">
              <div className="dh-chart-title">📈 Monthly Submissions</div>
              <div className="dh-chart-wrap">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={barData} barSize={10}>
                    <CartesianGrid strokeDasharray="3 3" stroke={`${t.accent}14`} vertical={false} />
                    <XAxis dataKey="name" stroke={t.textMuted} fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke={t.textMuted} fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ background:t.card, border:`1px solid ${t.cardBorder}`, borderRadius:"8px", fontSize:"12px", color:t.text }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize:"11px", fontFamily:"Open Sans" }} />
                    <Bar dataKey="Submitted" fill={`${t.accent}cc`}          radius={[4,4,0,0]} />
                    <Bar dataKey="Solved"    fill="rgba(39,174,96,0.75)"     radius={[4,4,0,0]} />
                    <Bar dataKey="Ongoing"   fill="rgba(41,128,185,0.75)"    radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* ── Live Logs ── */}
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
                    const sk = (r.status || "").toLowerCase();
                    const bc = sk === "ongoing" ? "ongoing"
                             : sk === "solved"  ? "solved"
                             : sk === "archive" || sk === "archived" ? "archived"
                             : "ignored";
                    const dateStr = r.timestamp && !isNaN(new Date(r.timestamp))
                      ? new Date(r.timestamp).toLocaleString() : "Time Unknown";
                    return (
                      <div key={r.id} className="dh-log-item">
                        <div className="dh-log-row">
                          <span className="dh-log-reporter">{r.reporter || "Anonymous"}</span>
                          <span className={`dh-badge ${bc}`}>{r.status}</span>
                        </div>
                        <div className="dh-log-desc">"{r.description}"</div>
                        <div className="dh-log-footer">
                          <span>
                            📍 {r.pinpoint_address || r.pinpointAddress || r.location || "Unknown"}
                            {r.latitude && r.longitude
                              ? ` (${parseFloat(r.latitude).toFixed(4)}, ${parseFloat(r.longitude).toFixed(4)})`
                              : ""}
                          </span>
                          <span>{dateStr}</span>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </div>

        </div>
        <Footer />
      </div>
    </>
  );
};

export default DashboardHome;