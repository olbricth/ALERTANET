import React from "react";
import logoIcon from "../images/ALERTANET_TEXTIMAGE.png";
import { useReports } from "../context/ReportsContext";

const Sidebar = ({ activePage, setActivePage, isCollapsed, user }) => {
  const { reports } = useReports();

  const notificationCount = reports.filter((report) => {
    const s = report.status?.toLowerCase();
    return s === "active" || s === "ongoing";
  }).length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .sb-aside {
          width: 230px;
          background: #430a0a;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
          border-right: 1px solid rgba(240,165,0,0.12);
          z-index: 10;
          transition: width 0.25s ease;
          overflow: hidden;
          font-family: 'Open Sans', sans-serif;
        }
        .sb-aside.collapsed { width: 0; }

        .sb-brand {
          padding: 24px 18px 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          border-bottom: 1px solid rgba(240,165,0,0.15);
          white-space: nowrap;
        }
        .sb-brand img { width: 80px; height: auto; margin-bottom: 8px; }

        .sb-nav {
          flex: 1;
          padding: 14px 0;
          overflow-y: auto;
          overflow-x: hidden;
          white-space: nowrap;
        }
        .sb-nav::-webkit-scrollbar { width: 3px; }
        .sb-nav::-webkit-scrollbar-thumb { background: #c0392b; border-radius: 2px; }

        .sb-nav-label {
          font-size: 9px;
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          letter-spacing: 2px;
          color: #c9a8a8;
          padding: 10px 20px 4px;
          text-transform: uppercase;
        }

        .sb-nav-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 20px;
          font-size: 13px;
          font-weight: 500;
          color: #c9a8a8;
          cursor: pointer;
          border-left: 3px solid transparent;
          transition: all 0.2s;
          user-select: none;
        }
        .sb-nav-item:hover { background: rgba(255,255,255,0.06); color: #f5e6e6; }
        .sb-nav-item.active {
          background: rgba(240,165,0,0.1);
          color: #f0a500;
          border-left-color: #f0a500;
          font-weight: 600;
        }
        .sb-nav-item svg {
          width: 16px; height: 16px;
          flex-shrink: 0;
          stroke: currentColor;
          fill: none;
        }
        .sb-nav-item-inner { display: flex; align-items: center; gap: 10px; flex: 1; }

        .sb-nav-div { height: 1px; background: rgba(255,255,255,0.07); margin: 8px 16px; }

        .sb-badge {
          margin-left: auto;
          background: #e74c3c;
          color: #fff;
          font-size: 10px;
          padding: 1px 7px;
          border-radius: 10px;
          font-weight: 700;
          font-family: 'Montserrat', sans-serif;
        }

        .sb-footer {
          padding: 14px 16px;
          border-top: 1px solid rgba(240,165,0,0.12);
          display: flex;
          align-items: center;
          gap: 10px;
          white-space: nowrap;
        }
        .sb-avatar {
          width: 34px; height: 34px;
          border-radius: 50%;
          background: #c0392b;
          border: 2px solid #f0a500;
          display: flex; align-items: center; justify-content: center;
          font-size: 13px; font-weight: 700;
          color: #f0a500;
          flex-shrink: 0;
        }
        .sb-user-info { flex: 1; min-width: 0; }
        .sb-user-name {
          font-size: 12px; font-weight: 600;
          color: #f5e6e6;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .sb-user-role { font-size: 10px; color: #c9a8a8; }
        .sb-chevron svg { width: 14px; height: 14px; stroke: #c9a8a8; fill: none; }
      `}</style>

      <aside className={`sb-aside${isCollapsed ? " collapsed" : ""}`}>
        {/* Brand */}
        <div className="sb-brand">
          <img src={logoIcon} alt="AlertaNet Logo" />
        </div>

        {/* Nav */}
        <nav className="sb-nav">
          <div className="sb-nav-label">Main</div>
          <div
            className={`sb-nav-item${activePage === "dashboard" ? " active" : ""}`}
            onClick={() => setActivePage("dashboard")}
          >
            <svg viewBox="0 0 24 24">
              <rect x="3" y="3" width="7" height="7" rx="1" strokeWidth="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1" strokeWidth="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1" strokeWidth="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1" strokeWidth="1.5" />
            </svg>
            Dashboard
          </div>

          <div className="sb-nav-label">Alerts</div>
          <div
            className={`sb-nav-item${activePage === "report-form" ? " active" : ""}`}
            onClick={() => setActivePage("report-form")}
          >
            <svg viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Report Form
          </div>
          <div
            className={`sb-nav-item${activePage === "report-management" ? " active" : ""}`}
            onClick={() => setActivePage("report-management")}
          >
            <svg viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Report Management
          </div>

          <div className="sb-nav-label">Reports</div>
          <div
            className={`sb-nav-item${activePage === "solved" ? " active" : ""}`}
            onClick={() => setActivePage("solved")}
          >
            <svg viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Solved Reports
          </div>
          <div
            className={`sb-nav-item${activePage === "ongoing" ? " active" : ""}`}
            onClick={() => setActivePage("ongoing")}
          >
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" strokeWidth="2" />
              <polyline points="12 6 12 12 16 14" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Ongoing Reports
          </div>

          <div className="sb-nav-div" />

          <div
            className={`sb-nav-item${activePage === "notifications" ? " active" : ""}`}
            onClick={() => setActivePage("notifications")}
          >
            <div className="sb-nav-item-inner">
              <svg viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              Notifications
            </div>
            {notificationCount > 0 && (
              <span className="sb-badge">{notificationCount}</span>
            )}
          </div>

          <div
            className={`sb-nav-item${activePage === "settings" ? " active" : ""}`}
            onClick={() => setActivePage("settings")}
          >
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="3" strokeWidth="2" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
            </svg>
            Settings
          </div>
        </nav>

        {/* Footer */}
        <div className="sb-footer">
          <div className="sb-avatar">
            {user?.username?.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="sb-user-info">
            <div className="sb-user-name">{user?.username}</div>
            <div className="sb-user-role">{user?.role}</div>
          </div>
          <div className="sb-chevron">
            <svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9" strokeWidth="2" strokeLinecap="round" /></svg>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;