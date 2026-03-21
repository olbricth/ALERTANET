import React from "react";
import { useReports } from "../context/ReportsContext";

const Notifications = () => {
  const { reports } = useReports();

  // STRICT FILTER: Only include Active or Ongoing
  // This ensures "Solved", "Ignored", and "Archive" are all excluded
  const activeNotifications = reports.filter((report) => {
    const s = report.status?.toLowerCase();
    return s === "active" || s === "ongoing";
  });

  return (
    <div className="p-6 animate-fadeIn min-h-screen bg-[#2d0505]">
      <div className="flex items-center justify-between mb-8 border-b border-[#f0a50026] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#f5e6e6]">Live Notifications</h1>
          <p className="text-xs text-[#c9a8a8] mt-1">Real-time active emergency alerts</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
          </span>
          <span className="bg-red-600/20 text-red-400 text-xs font-bold px-3 py-1 rounded-full border border-red-600/30">
            {activeNotifications.length} Reports
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {activeNotifications.length > 0 ? (
          activeNotifications.map((report) => (
            <div 
              key={report.id} 
              className="bg-[#430a0a] border-l-4 border-l-[#f0a500] border-y border-r border-[#f0a50026] p-5 rounded-r-lg shadow-lg hover:bg-[#4d0c0c] transition-all group"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex gap-3 items-center">
                   <div className="w-10 h-10 rounded-full bg-[#f0a5001a] flex items-center justify-center border border-[#f0a50033]">
                      <svg className="w-5 h-5 text-[#f0a500]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                      </svg>
                   </div>
                   <div>
                    <h3 className="text-[#f5e6e6] font-bold group-hover:text-[#f0a500] transition-colors">{report.reporter}</h3>
                    <p className="text-[11px] text-[#f0a500] font-medium uppercase tracking-wider">{report.location}</p>
                   </div>
                </div>
                <span className="text-[10px] font-black px-2 py-1 rounded bg-[#f0a500] text-[#430a0a] uppercase">
                  {report.status}
                </span>
              </div>
              
              <div className="pl-13">
                <p className="text-sm text-[#c9a8a8] leading-relaxed mb-4 bg-black/20 p-3 rounded border border-white/5">
                  {report.description}
                </p>
                
                <div className="flex items-center justify-between text-[11px] text-[#8e6e6e] font-medium">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 004.516 4.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                      {report.contact}
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      {new Date(report.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-[#c9a8a8] bg-[#430a0a26] rounded-xl border border-dashed border-[#f0a50026]">
            <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-lg font-medium">No active alerts</p>
            <p className="text-sm opacity-60">All reports have been solved or archived.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;