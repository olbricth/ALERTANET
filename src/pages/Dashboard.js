import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// 1. Sidebar is one folder UP in 'components'
import Sidebar from "../components/Sidebar"; 

// 2. These are in the SAME folder (src/pages/), so just use './'
import DashboardHome from "./DashboardHome";
import ReportForm from "./ReportForm";
import ReportManagement from "./ReportManagement";
import Notifications from "./Notifications";
import Settings from "./Settings";

// 3. Logo is one folder UP in 'images'
import logoText from "../images/ALERTANET_TEXTLOGO.png";

const Dashboard = () => {
  const [activePage, setActivePage] = useState("dashboard");
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [user, setUser] = useState({ username: "Admin", role: "Administrator" });
  const navigate = useNavigate();

  // Basic Auth Guard
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/");
  }, [navigate]);

  const toggleSidebar = () => setSidebarCollapsed(!isSidebarCollapsed);

  const renderActivePage = () => {
    switch (activePage) {
      case "dashboard": return <DashboardHome />;
      case "report-form": return <ReportForm />;
      case "report-management": return <ReportManagement />;
      case "notifications": return <Notifications />;
      case "settings": return <Settings user={user} />;
      default: return <DashboardHome />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#904a00] font-['Open_Sans']">
      <Sidebar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        isCollapsed={isSidebarCollapsed}
        user={user}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* TOPBAR */}
        <header className="h-[56px] bg-[#430a0a] flex items-center px-5 gap-3.5 border-b border-[#f0a5001f] shrink-0">
          <button onClick={toggleSidebar} className="flex flex-col gap-[5px] p-1 cursor-pointer group">
            <span className={`block w-5 h-[2px] bg-[#c9a8a8] transition-all group-hover:bg-[#f0a500]`}></span>
            <span className={`block w-5 h-[2px] bg-[#c9a8a8] transition-all group-hover:bg-[#f0a500]`}></span>
            <span className={`block w-5 h-[2px] bg-[#c9a8a8] transition-all group-hover:bg-[#f0a500]`}></span>
          </button>

          <div className="flex-1 max-w-[480px] bg-[#fbe7e7] border border-white/10 rounded-lg px-3.5 py-2 flex items-center gap-2">
            <svg className="w-4 h-4 stroke-[#999] fill-none" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" placeholder="Search alerts..." className="bg-transparent border-none outline-none text-[13px] flex-1 text-[#333]" />
          </div>

          <div className="ml-auto flex items-center gap-4">
            <img src={logoText} alt="AlertaNet" className="h-7 hidden md:block" />
            <button 
              onClick={() => { localStorage.removeItem("token"); navigate("/"); }}
              className="bg-[#fbe7e7] border border-white/15 text-[#1c1c1c] px-4.5 py-1.5 rounded-lg font-['Montserrat'] text-xs font-bold tracking-wider hover:bg-[#c0392b] hover:text-white transition-all"
            >
              LOG OUT
            </button>
          </div>
        </header>

        {/* CONTENT AREA */}
        <main className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-[#c0392b]">
          {renderActivePage()}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;