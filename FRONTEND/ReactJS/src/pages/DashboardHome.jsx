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

        /* REAL INTERACTIVE MAP */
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
          height: 450px;
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(240,165,0,0.1);
        }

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

        /* BADGES */
        .dh-badge {
          display: inline-flex; align-items: center; justify-content: center;
          padding: 3px 10px; border-radius: 20px;
          font-size: 10px; font-weight: 700;
          font-family: 'Montserrat', sans-serif;
          letter-spacing: 0.5px;
        }
        .dh-badge.ongoing   { background: rgba(41,128,185,0.15); color: #1a6fa0; border: 1px solid rgba(41,128,185,0.3); }
        .dh-badge.solved    { background: rgba(39,174,96,0.15);  color: #1e8449; border: 1px solid rgba(39,174,96,0.3);  }
        .dh-badge.archived { background: rgba(127,140,141,0.15);color: #5d6d7e; border: 1px solid rgba(127,140,141,0.3);}
        .dh-badge.ignored   { background: rgba(44,62,80,0.1);    color: #5d6d7e; border: 1px solid rgba(127,140,141,0.2);}
      `}</style>

      <div className="dh-wrap">
        <div className="dh-page-title">Dashboard Overview</div>
        <div className="dh-page-sub">AlertaNet — Barangay Alert Monitoring System</div>

        {/* Stat Cards */}
        <div className="dh-stats-grid">
          {stats.map((stat) => (
            <div key={stat.key} className="dh-stat-card">
              <div className={`dh-stat-icon ${stat.colorClass}`}>
                {stat.key === "total" && <svg viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>}
                {stat.key === "ongoing" && <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth="2"/><polyline points="12 6 12 12 16 14" strokeWidth="2" strokeLinecap="round"/></svg>}
                {stat.key === "archived" && <svg viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"/></svg>}
                {stat.key === "solved" && <svg viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}
              </div>
              <div>
                <div className={`dh-stat-val ${stat.colorClass}`}>{stat.value}</div>
                <div className="dh-stat-lbl">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Real Interactive Map */}
        <div className="dh-map-card">
          <div className="dh-map-title">🗺️ Interactive Barangay Alert Map</div>
          <div className="dh-map-box">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d61153.027473014175!2d120.37319805000001!3d16.67366965!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x33918d81f654ce1d%3A0x212561683a40ebb4!2sSan%20Juan%2C%20La%20Union!5e0!3m2!1sen!2sph!4v1774945584467!5m2!1sen!2sph" 
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen="" 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              title="Interactive Alert Map"
            />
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
                  <Tooltip contentStyle={{ background: "#fbe7e7", border: "1px solid rgba(139,26,26,0.2)", borderRadius: "8px", fontSize: "12px" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: "12px", fontFamily: "Open Sans" }} />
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
                  <Tooltip contentStyle={{ background: "#fbe7e7", border: "1px solid rgba(139,26,26,0.2)", borderRadius: "8px", fontSize: "12px" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", fontFamily: "Open Sans" }} />
                  <Bar dataKey="Submitted" fill="rgba(144,74,0,0.75)"   radius={[4,4,0,0]} />
                  <Bar dataKey="Solved"     fill="rgba(39,174,96,0.75)" radius={[4,4,0,0]} />
                  <Bar dataKey="Ongoing"    fill="rgba(41,128,185,0.75)"radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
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