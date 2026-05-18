// src/components/Sidebar.js
import React from "react";
import logoIcon from "../images/ALERTANET_TEXTIMAGE.png";
import { useReports } from "../context/ReportsContext";
import { useTheme } from "../context/ThemeContext";

const Sidebar = ({ activePage, setActivePage, isCollapsed, user }) => {
  const { reports } = useReports();
  const { theme } = useTheme();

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
          background: ${theme.sidebarBg};
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
          border-right: 1px solid ${theme.accent}1e;
          z-index: 10;
          transition: width 0.25s ease;
          overflow: hidden;
          font-family: 'Open Sans', sans-serif;
          height: 100vh;
          position: sticky;
          top: 0;
        }
        .sb-aside.collapsed { width: 0; border-right: none; }

        .sb-brand {
          padding: 24px 18px 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          border-bottom: 1px solid ${theme.accent}26;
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
        .sb-nav::-webkit-scrollbar-thumb { background: ${theme.accent}66; border-radius: 2px; }

        .sb-nav-label {
          font-size: 9px;
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          letter-spacing: 2px;
          color: ${theme.navText};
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
          color: ${theme.navText};
          cursor: pointer;
          border-left: 3px solid transparent;
          transition: all 0.2s;
          user-select: none;
        }
        .sb-nav-item:hover { background: rgba(255,255,255,0.06); color: ${theme.text}; }
        
        .sb-nav-item.active {
          background: ${theme.accent}1a;
          color: ${theme.navActive};
          border-left-color: ${theme.navActive};
          font-weight: 600;
        }

        .sb-nav-item svg {
          width: 16px; height: 16px;
          flex-shrink: 0;
          stroke: currentColor;
          fill: none;
          stroke-width: 2;
        }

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
          border-top: 1px solid ${theme.accent}1e;
          display: flex;
          align-items: center;
          gap: 10px;
          white-space: nowrap;
        }
        .sb-avatar {
          width: 34px; height: 34px;
          border-radius: 50%;
          background: ${theme.accent}33;
          border: 2px solid ${theme.accent};
          display: flex; align-items: center; justify-content: center;
          font-size: 13px; font-weight: 700;
          color: ${theme.accent};
          flex-shrink: 0;
        }
        .sb-user-info { flex: 1; min-width: 0; }
        .sb-user-name {
          font-size: 12px; font-weight: 600;
          color: ${theme.text};
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .sb-user-role { font-size: 10px; color: ${theme.navText}; }
      `}</style>

      <aside className={`sb-aside${isCollapsed ? " collapsed" : ""}`}>
        <div className="sb-brand">
          <img src={logoIcon} alt="AlertaNet Logo" />
        </div>

        <nav className="sb-nav">
          <div className="sb-nav-label">Main</div>
          <div
            className={`sb-nav-item${activePage === "dashboard" ? " active" : ""}`}
            onClick={() => setActivePage("dashboard")}
          >
            <svg viewBox="0 0 24 24">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
            Dashboard
          </div>

          <div className="sb-nav-label">Alerts</div>
          <div
            className={`sb-nav-item${activePage === "report-management" ? " active" : ""}`}
            onClick={() => setActivePage("report-management")}
          >
            <svg viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Report Management
          </div>

          <div className="sb-nav-label">Reports</div>
          <div
            className={`sb-nav-item${activePage === "solved" ? " active" : ""}`}
            onClick={() => setActivePage("solved")}
          >
            <svg viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Solved Reports
          </div>
          <div
            className={`sb-nav-item${activePage === "ongoing" ? " active" : ""}`}
            onClick={() => setActivePage("ongoing")}
          >
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            Ongoing Reports
          </div>

          <div style={{ height: '1px', background: 'rgba(255,255,255,0.07)', margin: '8px 16px' }} />

          <div
            className={`sb-nav-item${activePage === "notifications" ? " active" : ""}`}
            onClick={() => setActivePage("notifications")}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
              <svg viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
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
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </div>
        </nav>

        <div className="sb-footer">
          <div className="sb-avatar">
            {user?.username?.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="sb-user-info">
            <div className="sb-user-name">{user?.username}</div>
            <div className="sb-user-role">{user?.role}</div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;