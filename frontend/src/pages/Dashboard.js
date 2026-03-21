import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import logoText from "../images/ALERTANET_TEXTLOGO.png";
import Sidebar from "../components/Sidebar";
import DashboardHome from "./DashboardHome";
import ReportForm from "./ReportForm";
import ReportManagement from "./ReportManagement";
import SolvedReports from "./SolvedReports";
import OngoingReports from "./OngoingReports";
import Notifications from "./Notifications";
import Settings from "./Settings";

const Dashboard = () => {
  const [activePage, setActivePage] = useState("dashboard");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [user, setUser] = useState({ username: "", role: "User" });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/login"); return; }
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      setUser({ username: payload.sub || payload.username || "User", role: payload.role || "User" });
    } catch { setUser({ username: "User", role: "User" }); }
  }, [navigate]);

  const handleLogout = async () => {
    try { await axios.post("http://localhost:8080/api/auth/logout", {}, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }); }
    catch {}
    localStorage.removeItem("token");
    navigate("/login");
  };

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":          return <DashboardHome />;
      case "report-form":        return <ReportForm />;
      case "report-management":  return <ReportManagement />;
      case "solved":             return <SolvedReports />;
      case "ongoing":            return <OngoingReports />;
      case "notifications":      return <Notifications />;
      case "settings":           return <Settings user={user} />;
      default:                   return <DashboardHome />;
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }

        .db-app {
          display: flex;
          height: 100vh;
          overflow: hidden;
          font-family: 'Open Sans', sans-serif;
          background: #904a00;
        }

        /* ── MAIN ── */
        .db-main { flex: 1; display: flex; flex-direction: column; overflow: hidden; }

        /* ── TOPBAR ── */
        .db-topbar {
          height: 56px;
          background: #430a0a;
          display: flex;
          align-items: center;
          padding: 0 20px;
          gap: 14px;
          border-bottom: 1px solid rgba(240,165,0,0.12);
          flex-shrink: 0;
        }

        .db-hamburger {
          background: none; border: none; cursor: pointer;
          display: flex; flex-direction: column; gap: 5px;
          padding: 4px; flex-shrink: 0;
        }
        .db-hamburger span {
          display: block; width: 20px; height: 2px;
          background: #c9a8a8; border-radius: 2px; transition: all 0.25s;
        }
        .db-hamburger:hover span { background: #f0a500; }

        .db-search-box {
          flex: 1; max-width: 480px;
          background: #fbe7e7;
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 8px;
          padding: 8px 14px;
          display: flex; align-items: center; gap: 8px;
        }
        .db-search-box input {
          background: none; border: none; outline: none;
          color: #333; font-size: 13px; flex: 1;
          font-family: 'Open Sans', sans-serif;
        }
        .db-search-box input::placeholder { color: #999; }
        .db-search-box svg { width: 15px; height: 15px; stroke: #999; fill: none; flex-shrink: 0; }

        .db-topbar-right {
          margin-left: auto;
          display: flex; align-items: center; gap: 14px;
        }

        .db-topbar-logo img { height: 28px; width: auto; }
        .db-topbar-logo-text {
          font-family: 'Montserrat', sans-serif;
          font-weight: 800; font-size: 18px;
          color: #f0a500; letter-spacing: 1px;
        }

        /* Notification bell */
        .db-notif-btn {
          position: relative; background: none; border: none;
          cursor: pointer; color: #c9a8a8; padding: 4px; transition: color 0.2s;
        }
        .db-notif-btn:hover { color: #f0a500; }
        .db-notif-btn svg { width: 20px; height: 20px; stroke: currentColor; fill: none; }
        .db-notif-badge {
          position: absolute; top: 0; right: 0;
          width: 16px; height: 16px;
          background: #e74c3c; border-radius: 50%;
          font-size: 9px; font-weight: 700; color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-family: 'Montserrat', sans-serif;
        }

        /* LOG OUT BUTTON — matches PHP exactly */
        .db-logout-btn {
          background: #fbe7e7;
          border: 1px solid rgba(255,255,255,0.15);
          color: #1c1c1c;
          padding: 7px 18px;
          border-radius: 8px;
          font-family: 'Montserrat', sans-serif;
          font-size: 12px; font-weight: 700;
          letter-spacing: 0.8px;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .db-logout-btn:hover { background: #c0392b; color: #fff; border-color: #c0392b; }

        /* ── CONTENT ── */
        .db-content { flex: 1; display: flex; overflow: hidden; }
      `}</style>

      <div className="db-app">
        {/* Sidebar */}
        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
          isCollapsed={isCollapsed}
          user={user}
        />

        {/* Main */}
        <div className="db-main">
          {/* Topbar */}
          <header className="db-topbar">
            <button className="db-hamburger" onClick={() => setIsCollapsed(!isCollapsed)}>
              <span /><span /><span />
            </button>

            <div className="db-search-box">
              <svg viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" strokeWidth="2" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input type="text" placeholder="Search alerts, reports..." />
            </div>

            <div className="db-topbar-right">
              {/* Logo */}
              <div className="db-topbar-logo">
                <img
                  src={logoText}
                  alt="AlertaNet"
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextSibling.style.display = "block";
                  }}
                />
                <span className="db-topbar-logo-text" style={{ display: "none" }}>ALERTANET</span>
              </div>

              {/* Notification Bell */}
              <button
                className="db-notif-btn"
                onClick={() => setActivePage("notifications")}
              >
                <svg viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <span className="db-notif-badge">0</span>
              </button>

              {/* Log Out */}
              <button className="db-logout-btn" onClick={handleLogout}>
                Log Out
              </button>
            </div>
          </header>

          {/* Page Content */}
          <div className="db-content">
            {renderPage()}
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;