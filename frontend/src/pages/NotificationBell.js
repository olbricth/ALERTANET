import React, { useState, useEffect } from "react";
import { connectWS, disconnectWS } from "../ws";

const NotificationBell = () => {
  const [count, setCount] = useState(0);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const savedReports = JSON.parse(localStorage.getItem("alertaNet_reports") || "[]");
    setCount(savedReports.length);
    setNotifications(savedReports.slice(0, 5).reverse());

    connectWS(
      (newReport) => {
        setCount(prev => prev + 1);
        setNotifications(prev => [newReport, ...prev].slice(0, 5));
        const reports = [newReport, ...JSON.parse(localStorage.getItem("alertaNet_reports") || "[]")];
        localStorage.setItem("alertaNet_reports", JSON.stringify(reports));
      },
      (updatedReport) => {
        setNotifications(prev => prev.map(r => r.id === updatedReport.id ? updatedReport : r));
      }
    );

    return () => disconnectWS();
  }, []);

  return (
    <>
      <style>{`
        .nb-wrap { position: relative; display: inline-block; }

        .nb-btn {
          position: relative;
          background: none;
          border: none;
          cursor: pointer;
          color: #c9a8a8;
          padding: 4px;
          transition: color 0.2s;
          display: flex; align-items: center;
        }
        .nb-btn:hover { color: #f0a500; }
        .nb-btn svg { width: 20px; height: 20px; stroke: currentColor; fill: none; }

        .nb-badge {
          position: absolute;
          top: 0; right: 0;
          width: 16px; height: 16px;
          background: #e74c3c;
          border-radius: 50%;
          font-size: 9px; font-weight: 700;
          color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-family: 'Montserrat', sans-serif;
        }

        .nb-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          width: 280px;
          background: #fbe7e7;
          border: 1px solid rgba(139,26,26,0.15);
          border-radius: 14px;
          overflow: hidden;
          z-index: 50;
          box-shadow: 0 8px 24px rgba(0,0,0,0.35);
        }
        .nb-dropdown-head {
          padding: 12px 16px;
          background: rgba(139,26,26,0.06);
          border-bottom: 1px solid rgba(139,26,26,0.1);
          font-family: 'Montserrat', sans-serif;
          font-size: 11px; font-weight: 700;
          color: #430a0a; letter-spacing: 0.5px;
          text-transform: uppercase;
        }
        .nb-dropdown-item {
          padding: 10px 16px;
          border-bottom: 1px solid rgba(139,26,26,0.07);
          font-size: 12px;
          color: #333;
          cursor: pointer;
          transition: background 0.15s;
        }
        .nb-dropdown-item:hover { background: rgba(139,26,26,0.05); }
        .nb-dropdown-item:last-child { border-bottom: none; }

        .nb-reporter-ongoing { font-weight: 700; color: #1a6fa0; }
        .nb-reporter-solved  { font-weight: 700; color: #1e8449; }
        .nb-reporter-default { font-weight: 700; color: #555; }

        .nb-empty { padding: 16px; text-align: center; font-size: 12px; color: #888; }
      `}</style>

      <div className="nb-wrap">
        <button className="nb-btn">
          <svg viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          {count > 0 && <span className="nb-badge">{count}</span>}
        </button>

        <div className="nb-dropdown">
          <div className="nb-dropdown-head">Notifications</div>
          {notifications.length === 0 ? (
            <div className="nb-empty">No notifications</div>
          ) : (
            notifications.map((report) => (
              <div key={report.id} className="nb-dropdown-item">
                <span className={
                  report.status === "Ongoing" ? "nb-reporter-ongoing" :
                  report.status === "Solved"  ? "nb-reporter-solved"  :
                  "nb-reporter-default"
                }>
                  {report.reporter}
                </span>{" "}
                submitted a report ({report.status})
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default NotificationBell;