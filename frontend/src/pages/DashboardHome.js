import React, { useEffect, useMemo, useState } from "react";
import { useReports } from "../context/ReportsContext";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell
} from "recharts";

const DashboardHome = () => {
  const { reports } = useReports();

  const [stats, setStats] = useState([
    { label: "Total Reports",   value: 0, colorClass: "green", key: "total"    },
    { label: "Ongoing Reports", value: 0, colorClass: "blue",  key: "ongoing"  },
    { label: "Archived Reports",value: 0, colorClass: "yellow",key: "archived" },
    { label: "Solved Reports",  value: 0, colorClass: "green2",key: "solved"   },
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

  const ongoingCount = reports.filter(r => r.status?.toLowerCase() === "ongoing").length;
  const solvedCount  = reports.filter(r => r.status?.toLowerCase() === "solved").length;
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

  function showBrgy(name) {
    const n = reports.filter(r => r.location && r.location.toLowerCase().includes(name.toLowerCase())).length;
    // simple toast via alert — replace with your toast system if needed
    console.log(`${name}: ${n} report(s)`);
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .dh-wrap {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          background: #904a00;
          font-family: 'Open Sans', sans-serif;
        }
        .dh-wrap::-webkit-scrollbar { width: 5px; }
        .dh-wrap::-webkit-scrollbar-thumb { background: #c0392b; border-radius: 3px; }

        .dh-page-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 20px;
          font-weight: 800;
          color: #f0a500;
          margin-bottom: 6px;
        }
        .dh-page-sub { font-size: 12px; color: #c9a8a8; margin-bottom: 24px; }

        /* STAT CARDS */
        .dh-stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }
        .dh-stat-card {
          background: #fbe7e7;
          border: 1px solid rgba(139,26,26,0.15);
          border-radius: 16px;
          padding: 20px 22px;
          display: flex;
          align-items: center;
          gap: 16px;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .dh-stat-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.3); }

        .dh-stat-icon {
          width: 48px; height: 48px;
          border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .dh-stat-icon svg { width: 24px; height: 24px; stroke: #fff; fill: none; }
        .dh-stat-icon.green  { background: rgba(39,174,96,0.25);  border: 1px solid rgba(39,174,96,0.4);  }
        .dh-stat-icon.blue   { background: rgba(41,128,185,0.25); border: 1px solid rgba(41,128,185,0.4); }
        .dh-stat-icon.yellow { background: rgba(243,156,18,0.25); border: 1px solid rgba(243,156,18,0.4); }
        .dh-stat-icon.green2 { background: rgba(39,174,96,0.25);  border: 1px solid rgba(39,174,96,0.4);  }

        .dh-stat-val {
          font-family: 'Montserrat', sans-serif;
          font-size: 28px; font-weight: 800; line-height: 1;
        }
        .dh-stat-val.green  { color: #27ae60; }
        .dh-stat-val.blue   { color: #2980b9; }
        .dh-stat-val.yellow { color: #f39c12; }
        .dh-stat-val.green2 { color: #27ae60; }
        .dh-stat-lbl { font-size: 11px; color: #555; margin-top: 4px; }

        /* CHARTS */
        .dh-charts-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 24px;
        }
        @media(max-width: 900px) { .dh-charts-grid { grid-template-columns: 1fr; } }

        .dh-chart-card {
          background: #fbe7e7;
          border: 1px solid rgba(139,26,26,0.15);
          border-radius: 16px;
          padding: 20px;
        }
        .dh-chart-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 13px; font-weight: 700;
          color: #430a0a;
          margin-bottom: 16px;
        }
        .dh-chart-wrap { position: relative; height: 220px; }

        /* MAP */
        .dh-map-card {
          background: #fbe7e7;
          border: 1px solid rgba(139,26,26,0.15);
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 24px;
        }
        .dh-map-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 13px; font-weight: 700;
          color: #430a0a;
          margin-bottom: 14px;
        }
        .dh-map-box {
          background: rgba(67,10,10,0.7);
          border-radius: 12px;
          height: 320px;
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(240,165,0,0.1);
        }
        .dh-map-box svg { width: 100%; height: 100%; }
        .dh-brgy-zone { cursor: pointer; transition: opacity 0.2s; }
        .dh-brgy-zone:hover { opacity: 0.7; }
        .dh-map-legend {
          position: absolute; bottom: 12px; right: 12px;
          background: rgba(0,0,0,0.5);
          border-radius: 8px;
          padding: 8px 12px;
          display: flex; flex-direction: column; gap: 5px;
        }
        .dh-legend-item { display: flex; align-items: center; gap: 6px; font-size: 11px; color: #fff; }
        .dh-legend-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }

        /* LIVE LOGS */
        .dh-log-card {
          background: #fbe7e7;
          border: 1px solid rgba(139,26,26,0.15);
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 20px;
        }
        .dh-log-head {
          padding: 16px 20px;
          display: flex; align-items: center; justify-content: space-between;
          border-bottom: 1px solid rgba(139,26,26,0.12);
          background: rgba(139,26,26,0.04);
        }
        .dh-log-head-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 13px; font-weight: 700;
          color: #430a0a;
        }
        .dh-ws-badge {
          font-size: 10px; font-weight: 700;
          color: #f0a500;
          background: rgba(240,165,0,0.1);
          border: 1px solid rgba(240,165,0,0.3);
          padding: 2px 8px;
          border-radius: 6px;
          font-family: 'Montserrat', sans-serif;
          letter-spacing: 1px;
        }
        .dh-log-body { padding: 16px 20px; max-height: 380px; overflow-y: auto; }
        .dh-log-body::-webkit-scrollbar { width: 3px; }
        .dh-log-body::-webkit-scrollbar-thumb { background: #c0392b; border-radius: 2px; }
        .dh-log-item {
          background: rgba(67,10,10,0.08);
          border: 1px solid rgba(139,26,26,0.08);
          border-radius: 10px;
          padding: 12px 16px;
          margin-bottom: 10px;
          transition: transform 0.15s;
        }
        .dh-log-item:hover { transform: translateX(4px); }
        .dh-log-row { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px; }
        .dh-log-reporter { font-weight: 700; font-size: 13px; color: #430a0a; }
        .dh-log-desc { font-size: 12px; color: #555; font-style: italic; margin-bottom: 8px; }
        .dh-log-footer { display: flex; justify-content: space-between; font-size: 10px; color: #888; padding-top: 8px; border-top: 1px solid rgba(139,26,26,0.07); }
        .dh-empty { text-align: center; padding: 40px; color: #999; font-size: 12px; }

        /* BADGES (reused from PHP) */
        .dh-badge {
          display: inline-flex; align-items: center; justify-content: center;
          padding: 3px 10px; border-radius: 20px;
          font-size: 10px; font-weight: 700;
          font-family: 'Montserrat', sans-serif;
          letter-spacing: 0.5px;
        }
        .dh-badge.ongoing  { background: rgba(41,128,185,0.15); color: #1a6fa0; border: 1px solid rgba(41,128,185,0.3); }
        .dh-badge.solved   { background: rgba(39,174,96,0.15);  color: #1e8449; border: 1px solid rgba(39,174,96,0.3);  }
        .dh-badge.archived { background: rgba(127,140,141,0.15);color: #5d6d7e; border: 1px solid rgba(127,140,141,0.3);}
        .dh-badge.ignored  { background: rgba(44,62,80,0.1);    color: #5d6d7e; border: 1px solid rgba(127,140,141,0.2);}
      `}</style>

      <div className="dh-wrap">
        <div className="dh-page-title">Dashboard Overview</div>
        <div className="dh-page-sub">AlertaNet — Barangay Alert Monitoring System</div>

        {/* Stat Cards */}
        <div className="dh-stats-grid">
          {/* Total */}
          <div className="dh-stat-card">
            <div className="dh-stat-icon green">
              <svg viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
            </div>
            <div>
              <div className="dh-stat-val green">{stats.find(s => s.key === "total")?.value || 0}</div>
              <div className="dh-stat-lbl">Total Reports</div>
            </div>
          </div>
          {/* Ongoing */}
          <div className="dh-stat-card">
            <div className="dh-stat-icon blue">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth="2"/><polyline points="12 6 12 12 16 14" strokeWidth="2" strokeLinecap="round"/></svg>
            </div>
            <div>
              <div className="dh-stat-val blue">{stats.find(s => s.key === "ongoing")?.value || 0}</div>
              <div className="dh-stat-lbl">Ongoing Reports</div>
            </div>
          </div>
          {/* Archived */}
          <div className="dh-stat-card">
            <div className="dh-stat-icon yellow">
              <svg viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"/></svg>
            </div>
            <div>
              <div className="dh-stat-val yellow">{stats.find(s => s.key === "archived")?.value || 0}</div>
              <div className="dh-stat-lbl">Archived Reports</div>
            </div>
          </div>
          {/* Solved */}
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
          {/* Pie */}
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
                  <Tooltip contentStyle={{ background: "#fbe7e7", border: "1px solid rgba(139,26,26,0.2)", borderRadius: "8px", fontSize: "12px" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: "12px", fontFamily: "Open Sans" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          {/* Bar */}
          <div className="dh-chart-card">
            <div className="dh-chart-title">📈 Monthly Submissions</div>
            <div className="dh-chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} barSize={10}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,26,26,0.08)" vertical={false} />
                  <XAxis dataKey="name" stroke="#555" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#555" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: "#fbe7e7", border: "1px solid rgba(139,26,26,0.2)", borderRadius: "8px", fontSize: "12px" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", fontFamily: "Open Sans" }} />
                  <Bar dataKey="Submitted" fill="rgba(144,74,0,0.75)"  radius={[4,4,0,0]} />
                  <Bar dataKey="Solved"    fill="rgba(39,174,96,0.75)" radius={[4,4,0,0]} />
                  <Bar dataKey="Ongoing"   fill="rgba(41,128,185,0.75)"radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="dh-map-card">
          <div className="dh-map-title">🗺️ Interactive Barangay Alert Map</div>
          <div className="dh-map-box">
            <svg viewBox="0 0 600 340" xmlns="http://www.w3.org/2000/svg">
              <g className="dh-brgy-zone" onClick={() => showBrgy("Barangay 1")}><polygon points="60,40 180,40 180,120 60,120" fill="rgba(231,76,60,.5)" stroke="rgba(240,165,0,.6)" strokeWidth="1.5"/><text x="120" y="85" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="Montserrat">Brgy 1</text></g>
              <g className="dh-brgy-zone" onClick={() => showBrgy("Barangay 2")}><polygon points="180,40 310,40 310,130 180,130" fill="rgba(243,156,18,.4)" stroke="rgba(240,165,0,.6)" strokeWidth="1.5"/><text x="245" y="90" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="Montserrat">Brgy 2</text></g>
              <g className="dh-brgy-zone" onClick={() => showBrgy("Barangay 3")}><polygon points="310,40 450,40 450,120 310,120" fill="rgba(39,174,96,.35)" stroke="rgba(240,165,0,.6)" strokeWidth="1.5"/><text x="380" y="85" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="Montserrat">Brgy 3</text></g>
              <g className="dh-brgy-zone" onClick={() => showBrgy("Barangay 4")}><polygon points="450,40 570,40 570,130 450,130" fill="rgba(243,156,18,.4)" stroke="rgba(240,165,0,.6)" strokeWidth="1.5"/><text x="510" y="90" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="Montserrat">Brgy 4</text></g>
              <g className="dh-brgy-zone" onClick={() => showBrgy("Barangay 5")}><polygon points="30,120 180,120 160,210 30,210" fill="rgba(231,76,60,.5)" stroke="rgba(240,165,0,.6)" strokeWidth="1.5"/><text x="100" y="170" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="Montserrat">Brgy 5</text></g>
              <g className="dh-brgy-zone" onClick={() => showBrgy("Barangay 6")}><polygon points="160,130 310,130 310,210 160,210" fill="rgba(39,174,96,.35)" stroke="rgba(240,165,0,.6)" strokeWidth="1.5"/><text x="235" y="175" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="Montserrat">Brgy 6</text></g>
              <g className="dh-brgy-zone" onClick={() => showBrgy("Barangay 7")}><polygon points="310,120 450,120 450,210 310,210" fill="rgba(243,156,18,.4)" stroke="rgba(240,165,0,.6)" strokeWidth="1.5"/><text x="380" y="170" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="Montserrat">Brgy 7</text></g>
              <g className="dh-brgy-zone" onClick={() => showBrgy("Barangay 8")}><polygon points="450,130 570,130 570,210 450,210" fill="rgba(39,174,96,.35)" stroke="rgba(240,165,0,.6)" strokeWidth="1.5"/><text x="510" y="175" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="Montserrat">Brgy 8</text></g>
              <g className="dh-brgy-zone" onClick={() => showBrgy("Barangay 9")}><polygon points="60,210 200,210 200,300 60,300" fill="rgba(231,76,60,.5)" stroke="rgba(240,165,0,.6)" strokeWidth="1.5"/><text x="130" y="260" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="Montserrat">Brgy 9</text></g>
              <g className="dh-brgy-zone" onClick={() => showBrgy("Barangay 10")}><polygon points="200,210 370,210 370,300 200,300" fill="rgba(243,156,18,.4)" stroke="rgba(240,165,0,.6)" strokeWidth="1.5"/><text x="285" y="260" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="Montserrat">Brgy 10</text></g>
              <g className="dh-brgy-zone" onClick={() => showBrgy("Barangay 11")}><polygon points="370,210 540,210 540,300 370,300" fill="rgba(100,100,100,.25)" stroke="rgba(240,165,0,.6)" strokeWidth="1.5"/><text x="455" y="260" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="Montserrat">Brgy 11</text></g>
            </svg>
            <div className="dh-map-legend">
              <div className="dh-legend-item"><div className="dh-legend-dot" style={{background:"#e74c3c"}}></div>High Risk</div>
              <div className="dh-legend-item"><div className="dh-legend-dot" style={{background:"#f39c12"}}></div>Medium Risk</div>
              <div className="dh-legend-item"><div className="dh-legend-dot" style={{background:"#27ae60"}}></div>Low Risk</div>
              <div className="dh-legend-item"><div className="dh-legend-dot" style={{background:"#666"}}></div>No Alert</div>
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
                  const statusKey = r.status?.toLowerCase();
                  const badgeClass = statusKey === "ongoing" ? "ongoing" : statusKey === "solved" ? "solved" : statusKey === "archive" || statusKey === "archived" ? "archived" : "ignored";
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