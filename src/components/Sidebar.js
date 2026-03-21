import React from "react";
import logoIcon from "../images/ALERTANET_TEXTIMAGE.png";
import { useReports } from "../context/ReportsContext";

const Sidebar = ({ activePage, setActivePage, isCollapsed, user }) => {
  const { reports } = useReports();

  // STRICT FILTER: Matches the logic in Notifications.js
  // Only counts reports that are "Active" or "Ongoing" (case-insensitive)
  const notificationCount = reports.filter((report) => {
    const s = report.status?.toLowerCase();
    return s === "active" || s === "ongoing";
  }).length;

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z", section: "Main" },
    { id: "report-form", label: "Report Form", icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z", section: "Alerts" },
    { id: "report-management", label: "Management", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2", section: "Alerts" },
    { id: "notifications", label: "Notifications", icon: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9", section: "System" },
    { id: "settings", label: "Settings", icon: "M12 15a3 3 0 100-6 3 3 0 000 6z", section: "System" },
  ];

  return (
    <aside className={`bg-[#430a0a] transition-all duration-300 flex flex-col border-r border-[#f0a5001f] z-20 ${isCollapsed ? 'w-0' : 'w-[230px]'}`}>
      <div className="p-6 flex flex-col items-center border-b border-[#f0a50026] whitespace-nowrap">
        <img src={logoIcon} alt="Logo" className="w-20 mb-2" />
      </div>

      <nav className="flex-1 py-4 overflow-y-auto overflow-x-hidden">
        {menuItems.map((item, index) => (
          <React.Fragment key={item.id}>
            {(index === 0 || menuItems[index-1].section !== item.section) && (
              <div className="px-5 pt-4 pb-1 text-[9px] font-bold text-[#c9a8a8] uppercase tracking-[2px]">
                {item.section}
              </div>
            )}

            <div
              onClick={() => setActivePage(item.id)}
              className={`flex items-center justify-between px-5 py-2.5 text-[13px] font-medium cursor-pointer transition-all border-l-4 ${
                activePage === item.id
                  ? 'bg-[#f0a5001a] text-[#f0a500] border-[#f0a500]'
                  : 'text-[#c9a8a8] border-transparent hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <svg className="w-4 h-4 shrink-0 stroke-current fill-none" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} />
                </svg>
                <span>{item.label}</span>
              </div>

              {/* Notification Badge: Matches the filtered count */}
              {item.id === "notifications" && notificationCount > 0 && (
                <span className="inline-flex items-center justify-center px-2 py-0.5 text-[10px] font-bold leading-none text-white bg-red-600 rounded-full min-w-[18px]">
                  {notificationCount}
                </span>
              )}
            </div>
          </React.Fragment>
        ))}
      </nav>

      <div className="p-4 border-t border-[#f0a5001f] flex items-center gap-3 whitespace-nowrap">
        <div className="w-8 h-8 rounded-full bg-[#c0392b] border-2 border-[#f0a500] flex items-center justify-center text-xs font-bold text-[#f0a500]">
          {user?.username?.charAt(0).toUpperCase() || "U"}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-[#f5e6e6] truncate">{user?.username}</p>
          <p className="text-[10px] text-[#c9a8a8]">{user?.role}</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;