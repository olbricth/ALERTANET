import React, { useEffect, useMemo, useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useReports } from "../context/ReportsContext";
import { useTheme } from "../context/ThemeContext";
import Footer from "../components/Footer";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell
} from "recharts";

// Fix Leaflet default marker icons broken by webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Custom red marker for ongoing reports
const redIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});
const greenIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

// Urbiztondo, San Juan, La Union — near Lorma Colleges San Juan Campus (coastal)
const CENTER = [16.6590, 120.4175];

// Geocode cache to avoid duplicate requests
const geocodeCache = {};

async function geocodeLocation(location) {
  if (!location) return null;
  if (geocodeCache[location]) return geocodeCache[location];
  try {
    const query = encodeURIComponent(location + ", San Juan, La Union, Philippines");
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`,
      { headers: { "Accept-Language": "en", "User-Agent": "AlertaNet/1.0" } }
    );
    const data = await res.json();
    if (data && data[0]) {
      const coords = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
      geocodeCache[location] = coords;
      return coords;
    }
  } catch { /* silent fail */ }
  return null;
}

// Component to fit map bounds when markers change
function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
    }
  }, [positions, map]);
  return null;
}

const DashboardHome = () => {
  const { reports } = useReports();
  const { theme } = useTheme();

  const [stats, setStats] = useState([
    { label: "Total Reports",    value: 0, colorClass: "green",  key: "total"    },
    { label: "Ongoing Reports",  value: 0, colorClass: "blue",   key: "ongoing"  },
    { label: "Archived Reports", value: 0, colorClass: "yellow", key: "archived" },
    { label: "Solved Reports",   value: 0, colorClass: "green2", key: "solved"   },
  ]);

  useEffect(() => {
    setStats(prev => prev.map(stat => {
      if (stat.key === "total")    return { ...stat, value: reports.filter(r => r.status?.toLowerCase() !== "ignored").length };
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
      sub[m]++; if (r.status?.toLowerCase() === "solved") sol[m]++; if (r.status?.toLowerCase() === "ongoing") ong[m]++;
    });
    return months.map((name, i) => ({ name, Submitted: sub[i], Solved: sol[i], Ongoing: ong[i] }));
  }, [reports]);

  const t = theme;

  // ── Geocode report locations ──────────────────────────────
  const [reportMarkers, setReportMarkers] = useState([]);

  useEffect(() => {
    const activeReports = reports.filter(r =>
      r.status?.toLowerCase() !== "ignored" && r.location
    );
    let cancelled = false;

    const geocodeAll = async () => {
      const results = [];
      for (const r of activeReports) {
        const coords = await geocodeLocation(r.location);
        if (cancelled) return;
        if (coords) results.push({ ...r, coords });
        // Small delay to respect Nominatim rate limit (1 req/sec)
        await new Promise(res => setTimeout(res, 1100));
      }
      if (!cancelled) setReportMarkers(results);
    };

    geocodeAll();
    return () => { cancelled = true; };
  }, [reports]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .dh-wrap { flex:1; overflow-y:auto; display:flex; flex-direction:column; background:${t.bg}; font-family:'Open Sans',sans-serif; }
        .dh-inner { flex:1; padding:24px; }
        .dh-wrap::-webkit-scrollbar { width:5px; }
        .dh-wrap::-webkit-scrollbar-thumb { background:${t.accent}66; border-radius:3px; }

        .dh-page-title { font-family:'Montserrat',sans-serif; font-size:28px; font-weight:800; color:${t.accent}; margin-bottom:6px; }
        .dh-page-sub { font-size:15px; color:${t.textMuted}; margin-bottom:24px; }

        .dh-stats-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:16px; margin-bottom:24px; }
        .dh-stat-card {
          background:${t.card}; border:1px solid ${t.cardBorder}; border-radius:16px;
          padding:20px 22px; display:flex; align-items:center; gap:16px;
          transition:transform 0.2s,box-shadow 0.2s;
        }
        .dh-stat-card:hover { transform:translateY(-2px); box-shadow:0 8px 24px rgba(0,0,0,0.3); }

        .dh-stat-icon { width:48px; height:48px; border-radius:12px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .dh-stat-icon svg { width:24px; height:24px; stroke:#fff; fill:none; }
        .dh-stat-icon.green  { background:rgba(39,174,96,0.25);  border:1px solid rgba(39,174,96,0.4);  }
        .dh-stat-icon.blue   { background:rgba(41,128,185,0.25); border:1px solid rgba(41,128,185,0.4); }
        .dh-stat-icon.yellow { background:rgba(243,156,18,0.25); border:1px solid rgba(243,156,18,0.4); }
        .dh-stat-icon.green2 { background:rgba(39,174,96,0.25);  border:1px solid rgba(39,174,96,0.4);  }

        .dh-stat-val { font-family:'Montserrat',sans-serif; font-size:28px; font-weight:800; line-height:1; }
        .dh-stat-val.green  { color:#27ae60; }
        .dh-stat-val.blue   { color:#2980b9; }
        .dh-stat-val.yellow { color:#f39c12; }
        .dh-stat-val.green2 { color:#27ae60; }
        .dh-stat-lbl { font-size:11px; color:${t.textMuted}; margin-top:4px; }

        .dh-charts-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:24px; }
        @media(max-width:900px) { .dh-charts-grid { grid-template-columns:1fr; } }

        .dh-chart-card { background:${t.card}; border:1px solid ${t.cardBorder}; border-radius:16px; padding:20px; }
        .dh-chart-title { font-family:'Montserrat',sans-serif; font-size:13px; font-weight:700; color:${t.text}; margin-bottom:16px; }
        .dh-chart-wrap { position:relative; height:220px; }

        .dh-map-card { background:${t.card}; border:1px solid ${t.cardBorder}; border-radius:16px; padding:20px; margin-bottom:24px; }
        .dh-map-title { font-family:'Montserrat',sans-serif; font-size:13px; font-weight:700; color:${t.text}; margin-bottom:14px; }
        .dh-map-box { background:rgba(0,0,0,0.3); border-radius:12px; height:450px; position:relative; overflow:hidden; border:1px solid ${t.accent}1a; }

        .dh-log-card { background:${t.card}; border:1px solid ${t.cardBorder}; border-radius:16px; overflow:hidden; margin-bottom:24px; }
        .dh-log-head { padding:16px 20px; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid ${t.cardBorder}; background:${t.accent}08; }
        .dh-log-head-title { font-family:'Montserrat',sans-serif; font-size:13px; font-weight:700; color:${t.text}; }
        .dh-ws-badge { font-size:10px; font-weight:700; color:${t.accent}; background:${t.accent}1a; border:1px solid ${t.accent}4d; padding:2px 8px; border-radius:6px; font-family:'Montserrat',sans-serif; letter-spacing:1px; }
        .dh-log-body { padding:16px 20px; max-height:380px; overflow-y:auto; }
        .dh-log-body::-webkit-scrollbar { width:3px; }
        .dh-log-body::-webkit-scrollbar-thumb { background:${t.accent}66; border-radius:2px; }
        .dh-log-item { background:${t.accent}0d; border:1px solid ${t.cardBorder}; border-radius:10px; padding:12px 16px; margin-bottom:10px; transition:transform 0.15s; }
        .dh-log-item:hover { transform:translateX(4px); }
        .dh-log-row { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px; }
        .dh-log-reporter { font-weight:700; font-size:13px; color:${t.text}; }
        .dh-log-desc { font-size:12px; color:${t.textMuted}; font-style:italic; margin-bottom:8px; }
        .dh-log-footer { display:flex; justify-content:space-between; font-size:10px; color:${t.textMuted}; padding-top:8px; border-top:1px solid ${t.cardBorder}; }
        .dh-empty { text-align:center; padding:40px; color:${t.textMuted}; font-size:12px; }

        .dh-badge { display:inline-flex; align-items:center; justify-content:center; padding:3px 10px; border-radius:20px; font-size:10px; font-weight:700; font-family:'Montserrat',sans-serif; letter-spacing:0.5px; }
        .dh-badge.ongoing  { background:rgba(41,128,185,0.15); color:#1a6fa0; border:1px solid rgba(41,128,185,0.3); }
        .dh-badge.solved   { background:rgba(39,174,96,0.15);  color:#1e8449; border:1px solid rgba(39,174,96,0.3);  }
        .dh-badge.archived { background:rgba(127,140,141,0.15);color:#5d6d7e; border:1px solid rgba(127,140,141,0.3);}
        .dh-badge.ignored  { background:rgba(44,62,80,0.1);    color:#5d6d7e; border:1px solid rgba(127,140,141,0.2);}
      `}</style>

      <div className="dh-wrap">
        <div className="dh-inner">
          <div className="dh-page-title">Dashboard Overview</div>
          <div className="dh-page-sub">AlertaNet — Barangay Alert Monitoring System</div>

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

          <div className="dh-map-card">
            <div className="dh-map-title">🗺️ Interactive Barangay Alert Map
              <span style={{ fontSize: "11px", fontWeight: 400, color: t.textMuted, marginLeft: 10 }}>
                🔴 Ongoing &nbsp; 🟢 Solved
              </span>
            </div>
            <div className="dh-map-box">
              <MapContainer
                center={CENTER}
                zoom={15}
                style={{ width: "100%", height: "100%" }}
                scrollWheelZoom={true}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {reportMarkers.length > 0 && (
                  <FitBounds positions={reportMarkers.map(r => r.coords)} />
                )}
                {reportMarkers.map(r => (
                  <Marker
                    key={r.id}
                    position={r.coords}
                    icon={r.status?.toLowerCase() === "ongoing" ? redIcon : greenIcon}
                  >
                    <Popup>
                      <div style={{ fontFamily: "Open Sans, sans-serif", minWidth: 160 }}>
                        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>
                          {r.reporter || "Unknown"}
                        </div>
                        <div style={{ fontSize: 11, color: "#666", marginBottom: 3 }}>
                          📍 {r.location}
                        </div>
                        <div style={{ fontSize: 11, color: "#444", marginBottom: 3 }}>
                          {r.description}
                        </div>
                        <div style={{
                          display: "inline-block", fontSize: 10, fontWeight: 700,
                          padding: "2px 8px", borderRadius: 10,
                          background: r.status?.toLowerCase() === "ongoing" ? "rgba(192,57,43,0.15)" : "rgba(39,174,96,0.15)",
                          color: r.status?.toLowerCase() === "ongoing" ? "#c0392b" : "#1e8449",
                        }}>
                          {r.status?.toUpperCase()}
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </div>

          <div className="dh-charts-grid">
            <div className="dh-chart-card">
              <div className="dh-chart-title">📊 Report Status Distribution</div>
              <div className="dh-chart-wrap" style={{ minHeight: 220 }}>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                      {pieData.map((entry, i) => <Cell key={i} fill={PIE_COLORS[i]} stroke={PIE_COLORS[i].replace("0.85","1")} strokeWidth={2} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: t.card, border: `1px solid ${t.cardBorder}`, borderRadius: "8px", fontSize: "12px", color: t.text }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: "12px", fontFamily: "Open Sans" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="dh-chart-card">
              <div className="dh-chart-title">📈 Monthly Submissions</div>
              <div className="dh-chart-wrap" style={{ minHeight: 220 }}>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={barData} barSize={10}>
                    <CartesianGrid strokeDasharray="3 3" stroke={`${t.accent}14`} vertical={false} />
                    <XAxis dataKey="name" stroke={t.textMuted} fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke={t.textMuted} fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ background: t.card, border: `1px solid ${t.cardBorder}`, borderRadius: "8px", fontSize: "12px", color: t.text }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", fontFamily: "Open Sans" }} />
                    <Bar dataKey="Submitted" fill={`${t.accent}cc`} radius={[4,4,0,0]} />
                    <Bar dataKey="Solved"    fill="rgba(39,174,96,0.75)"  radius={[4,4,0,0]} />
                    <Bar dataKey="Ongoing"   fill="rgba(41,128,185,0.75)" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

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
                    const statusKey = r.status?.toLowerCase();
                    const badgeClass = statusKey === "ongoing" ? "ongoing" : statusKey === "solved" ? "solved" : statusKey === "archive" || statusKey === "archived" ? "archived" : "ignored";
                    const dateStr = r.timestamp && !isNaN(new Date(r.timestamp)) ? new Date(r.timestamp).toLocaleString() : "Time Unknown";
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

        {/* ── Footer ── */}
        <Footer />
      </div>
    </>
  );
};

export default DashboardHome;