import React from "react";
import { useReports } from "../context/ReportsContext";

const Notifications = () => {
  const { reports } = useReports();

  // STRICT FILTER: Only Active or Ongoing
  const activeNotifications = reports.filter((report) => {
    const s = report.status?.toLowerCase();
    return s === "active" || s === "ongoing";
  });

  const total    = reports.length;
  const ongoing  = reports.filter(r => r.status?.toLowerCase() === "ongoing").length;
  const solved   = reports.filter(r => r.status?.toLowerCase() === "solved").length;
  const archived = reports.filter(r => r.status?.toLowerCase() === "archive" || r.status?.toLowerCase() === "archived").length;
  const ignored  = reports.filter(r => r.status?.toLowerCase() === "ignored").length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .notif-wrap {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          background: #904a00;
          font-family: 'Open Sans', sans-serif;
        }
        .notif-wrap::-webkit-scrollbar { width: 5px; }
        .notif-wrap::-webkit-scrollbar-thumb { background: #c0392b; border-radius: 3px; }

        .notif-page-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 20px; font-weight: 800;
          color: #f0a500; margin-bottom: 6px;
        }
        .notif-page-sub { font-size: 12px; color: #c9a8a8; margin-bottom: 24px; }

        /* SUMMARY CARDS */
        .notif-sum {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 14px;
          margin-bottom: 24px;
        }
        .notif-sum-card {
          background: #fbe7e7;
          border: 1px solid rgba(139,26,26,0.15);
          border-radius: 14px;
          padding: 18px;
          text-align: center;
        }
        .notif-sum-num {
          font-family: 'Montserrat', sans-serif;
          font-size: 36px; font-weight: 800; line-height: 1;
        }
        .notif-sum-lbl { font-size: 11px; color: #555; margin-top: 5px; }

        /* NOTIFICATION ITEMS */
        .notif-list { display: flex; flex-direction: column; gap: 10px; }
        .notif-item {
          background: #fbe7e7;
          border: 1px solid rgba(139,26,26,0.15);
          border-left: 4px solid #f0a500;
          border-radius: 12px;
          padding: 14px 18px;
          display: flex; align-items: flex-start; gap: 14px;
          transition: transform 0.15s;
        }
        .notif-item:hover { transform: translateX(4px); }

        .notif-dot-wrap {
          width: 36px; height: 36px;
          border-radius: 50%;
          background: rgba(240,165,0,0.1);
          border: 1px solid rgba(240,165,0,0.25);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          margin-top: 2px;
        }
        .notif-dot-wrap svg { width: 18px; height: 18px; stroke: #f0a500; fill: none; }

        .notif-content { flex: 1; }
        .notif-reporter { font-weight: 700; font-size: 13px; color: #430a0a; }
        .notif-location { font-size: 11px; color: #f0a500; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 1px; }
        .notif-desc {
          font-size: 12px; color: #555;
          margin-top: 6px; line-height: 1.5;
          background: rgba(139,26,26,0.04);
          border: 1px solid rgba(139,26,26,0.07);
          border-radius: 8px;
          padding: 8px 10px;
        }
        .notif-meta {
          margin-top: 8px;
          padding-top: 8px;
          border-top: 1px solid rgba(139,26,26,0.07);
          display: flex; gap: 16px;
          font-size: 10px; color: #888;
        }
        .notif-meta span { display: flex; align-items: center; gap: 4px; }
        .notif-meta svg { width: 12px; height: 12px; stroke: currentColor; fill: none; }

        .notif-status-badge {
          display: inline-flex; align-items: center; justify-content: center;
          padding: 3px 10px; border-radius: 6px;
          font-size: 10px; font-weight: 700;
          font-family: 'Montserrat', sans-serif;
          letter-spacing: 0.5px;
          background: #f0a500; color: #430a0a;
          flex-shrink: 0; align-self: flex-start;
        }

        .notif-empty {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; padding: 60px 20px;
          background: rgba(139,26,26,0.04);
          border: 2px dashed rgba(139,26,26,0.15);
          border-radius: 16px; text-align: center;
          color: #888;
        }
        .notif-empty svg { width: 48px; height: 48px; opacity: 0.2; margin-bottom: 12px; }
        .notif-empty p { font-size: 13px; font-weight: 600; color: #555; }
        .notif-empty span { font-size: 11px; color: #888; }
      `}</style>

      <div className="notif-wrap">
        <div className="notif-page-title">Notifications</div>
        <div className="notif-page-sub">Summary of all alert activities</div>

        {/* Summary Cards */}
        <div className="notif-sum">
          <div className="notif-sum-card">
            <div className="notif-sum-num" style={{color:"#2980b9"}}>{total}</div>
            <div className="notif-sum-lbl">Total Reports</div>
          </div>
          <div className="notif-sum-card">
            <div className="notif-sum-num" style={{color:"#3498db"}}>{ongoing}</div>
            <div className="notif-sum-lbl">Ongoing</div>
          </div>
          <div className="notif-sum-card">
            <div className="notif-sum-num" style={{color:"#27ae60"}}>{solved}</div>
            <div className="notif-sum-lbl">Resolved</div>
          </div>
          <div className="notif-sum-card">
            <div className="notif-sum-num" style={{color:"#95a5a6"}}>{archived}</div>
            <div className="notif-sum-lbl">Archived</div>
          </div>
          <div className="notif-sum-card">
            <div className="notif-sum-num" style={{color:"#bdc3c7"}}>{ignored}</div>
            <div className="notif-sum-lbl">Ignored</div>
          </div>
        </div>

        {/* Notification List */}
        <div className="notif-list">
          {activeNotifications.length > 0 ? (
            activeNotifications.map((report) => (
              <div key={report.id} className="notif-item">
                <div className="notif-dot-wrap">
                  <svg viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
                <div className="notif-content">
                  <div className="notif-reporter">{report.reporter}</div>
                  <div className="notif-location">{report.location}</div>
                  <div className="notif-desc">{report.description}</div>
                  <div className="notif-meta">
                    <span>
                      <svg viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 004.516 4.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                      {report.contact}
                    </span>
                    <span>
                      <svg viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                      {new Date(report.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>
                <span className="notif-status-badge">{report.status}</span>
              </div>
            ))
          ) : (
            <div className="notif-empty">
              <svg viewBox="0 0 24 24" fill="none" stroke="#555">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p>No active alerts</p>
              <span>All reports have been solved or archived.</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Notifications;