import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import logoText from "../images/ALERTANET_TEXTLOGO.png";
import { API_URL } from "../config";
import Sidebar from "../components/Sidebar";
import NotificationBell from "../components/NotificationBell";
import DashboardHome from "./DashboardHome";
import ReportForm from "./ReportForm";
import ReportManagement from "./ReportManagement";
import SolvedReports from "./SolvedReports";
import OngoingReports from "./OngoingReports";
import Notifications from "./Notifications";
import Settings from "./Settings";
import { useReports } from "../context/ReportsContext";
import { useTheme } from "../context/ThemeContext";

const Dashboard = () => {
  const [activePage, setActivePage] = useState("dashboard");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [user, setUser] = useState({ username: "", role: "User" });
  const [globalSearch, setGlobalSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const { reports } = useReports();
  const { theme } = useTheme();
  const searchRef = useRef(null);
  const navigate = useNavigate();

  const searchResults = globalSearch.trim().length > 0
    ? reports.filter(r =>
        Object.values(r).join(" ").toLowerCase().includes(globalSearch.toLowerCase())
      ).slice(0, 6)
    : [];

  const handleSelectResult = (report) => {
    setGlobalSearch(report.reporter || globalSearch);
    setShowDropdown(false);
    setActivePage("report-management");
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter" && globalSearch.trim()) {
      setShowDropdown(false);
      setActivePage("report-management");
    }
    if (e.key === "Escape") setShowDropdown(false);
  };

  useEffect(() => {
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/login"); return; }
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      setUser({ username: payload.sub || payload.username || "User", role: payload.role || "User" });
    } catch {
      setUser({ username: "User", role: "User" });
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("googleUser");
    localStorage.removeItem("alertaNet_reports");
    navigate("/login");
  };

  const renderPage = () => {
    switch (activePage) {
      case "dashboard": return <DashboardHome />;
      case "report-form": return <ReportForm />;
      case "report-management": return <ReportManagement initialSearch={globalSearch} onSearchClear={() => setGlobalSearch("")} />;
      case "solved": return <SolvedReports />;
      case "ongoing": return <OngoingReports />;
      case "notifications": return <Notifications />;
      case "settings": return <Settings user={user} />;
      default: return <DashboardHome />;
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }

        .db-app { display: flex; height: 100vh; overflow: hidden; font-family: 'Open Sans', sans-serif; background: ${theme.bg}; }
        .db-main { flex: 1; display: flex; flex-direction: column; overflow: hidden; }

        .db-topbar {
          height: 56px; background: ${theme.topbar}; display: flex; align-items: center;
          padding: 0 20px; gap: 14px; border-bottom: 1px solid ${theme.accent}1e; flex-shrink: 0;
        }

        .db-hamburger { background: none; border: none; cursor: pointer; display: flex; flex-direction: column; gap: 5px; padding: 4px; flex-shrink: 0; }
        .db-hamburger span { display: block; width: 20px; height: 2px; background: ${theme.navText}; border-radius: 2px; transition: all 0.25s; }
        .db-hamburger:hover span { background: ${theme.accent}; }

        .db-search-box { flex: 1; max-width: 480px; background: ${theme.searchBg}; border: 1px solid ${theme.accent}1e; border-radius: 8px; padding: 8px 14px; display: flex; align-items: center; gap: 8px; position: relative; }
        .db-search-box input { background: none; border: none; outline: none; color: ${theme.searchText}; font-size: 13px; flex: 1; font-family: 'Open Sans', sans-serif; }
        .db-search-box input::placeholder { color: ${theme.textMuted}; }
        .db-search-box svg { width: 15px; height: 15px; stroke: ${theme.textMuted}; fill: none; flex-shrink: 0; }

        .db-search-dropdown {
          position: absolute;
          top: calc(100% + 6px);
          left: 0; right: 0;
          background: ${theme.searchBg};
          border: 1px solid ${theme.accent}33;
          border-radius: 10px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.25);
          z-index: 999;
          overflow: hidden;
        }
        .db-search-result {
          padding: 10px 14px;
          cursor: pointer;
          border-bottom: 1px solid ${theme.accent}11;
          transition: background 0.15s;
        }
        .db-search-result:last-child { border-bottom: none; }
        .db-search-result:hover { background: ${theme.accent}1a; }
        .db-search-result-name { font-size: 13px; font-weight: 600; color: ${theme.text}; }
        .db-search-result-meta { font-size: 11px; color: ${theme.textMuted}; margin-top: 2px; display: flex; gap: 10px; }
        .db-search-result-badge {
          font-size: 10px; font-weight: 700; padding: 1px 7px; border-radius: 10px;
          font-family: 'Montserrat', sans-serif;
        }
        .db-search-result-badge.ongoing  { background: rgba(41,128,185,0.15); color: #1a6fa0; }
        .db-search-result-badge.solved   { background: rgba(39,174,96,0.15);  color: #1e8449; }
        .db-search-result-badge.archived { background: rgba(127,140,141,0.15);color: #5d6d7e; }
        .db-search-result-badge.ignored  { background: rgba(44,62,80,0.1);    color: #5d6d7e; }
        .db-search-no-result { padding: 12px 14px; font-size: 12px; color: ${theme.textMuted}; text-align: center; }

        .db-topbar-right { margin-left: auto; display: flex; align-items: center; gap: 14px; }
        .db-topbar-logo img { height: 28px; width: auto; }
        .db-topbar-logo-text { font-family: 'Montserrat', sans-serif; font-weight: 800; font-size: 18px; color: ${theme.accent}; letter-spacing: 1px; }

        .db-logout-btn {
          background: ${theme.logoutBg}; border: 1px solid ${theme.accent}33;
          color: ${theme.logoutText}; padding: 7px 18px; border-radius: 8px;
          font-family: 'Montserrat', sans-serif; font-size: 12px; font-weight: 700;
          letter-spacing: 0.8px; cursor: pointer; transition: all 0.2s; white-space: nowrap;
        }
        .db-logout-btn:hover { background: ${theme.accent}; color: #fff; border-color: ${theme.accent}; }

        .db-content { flex: 1; display: flex; overflow: hidden; }

        .db-notif-btn {
          position: relative; background: none; border: none; cursor: pointer;
          color: ${theme.navText}; padding: 4px; transition: color 0.2s;
        }
        .db-notif-btn:hover { color: ${theme.accent}; }
        .db-notif-btn svg { width: 20px; height: 20px; stroke: currentColor; fill: none; }

        .db-notif-badge {
          position: absolute; top: 0; right: 0;
          width: 16px; height: 16px;
          background: #e74c3c; border-radius: 50%;
          font-size: 9px; font-weight: 700; color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-family: 'Montserrat', sans-serif;
        }
      `}</style>

      <div className="db-app">
        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
          isCollapsed={isCollapsed}
          user={user}
        />

        <div className="db-main">
          <header className="db-topbar">
            <button className="db-hamburger" onClick={() => setIsCollapsed(!isCollapsed)}>
              <span /><span /><span />
            </button>

            <div className="db-search-box" ref={searchRef}>
              <svg viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" strokeWidth="2" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                placeholder="Search alerts, reports..."
                value={globalSearch}
                onChange={(e) => { setGlobalSearch(e.target.value); setShowDropdown(true); }}
                onFocus={() => globalSearch.trim() && setShowDropdown(true)}
                onKeyDown={handleSearchKeyDown}
              />
              {showDropdown && globalSearch.trim() && (
                <div className="db-search-dropdown">
                  {searchResults.length === 0 ? (
                    <div className="db-search-no-result">No reports found</div>
                  ) : (
                    searchResults.map((r) => {
                      const statusKey = r.status?.toLowerCase();
                      return (
                        <div key={r.id} className="db-search-result" onMouseDown={() => handleSelectResult(r)}>
                          <div className="db-search-result-name">{r.reporter || "Unknown"}</div>
                          <div className="db-search-result-meta">
                            <span>{r.location || "—"}</span>
                            <span className={`db-search-result-badge ${statusKey}`}>{r.status}</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <div className="db-topbar-right">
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

              {/* Live Notification Bell */}
              <NotificationBell />

              {/* Log Out */}
              <button className="db-logout-btn" onClick={handleLogout}>Log Out</button>
            </div>
          </header>

          <div className="db-content">
            {renderPage()}
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;