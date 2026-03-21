import React, { useState } from "react";
import { useReports } from "../context/ReportsContext";

const ReportManagement = () => {
  const { reports, updateReportStatus } = useReports();
  const [activeTab, setActiveTab] = useState("active");

  // Counter Logic
  const counts = {
    active: reports.filter(r => r.status !== "Archive" && r.status !== "Ignored").length,
    archived: reports.filter(r => r.status === "Archive").length,
    ignored: reports.filter(r => r.status === "Ignored").length
  };

  const filteredReports = reports.filter(report => {
    if (activeTab === "archived") return report.status === "Archive";
    if (activeTab === "ignored") return report.status === "Ignored";
    return report.status !== "Archive" && report.status !== "Ignored";
  });

  return (
    <div className="p-8 min-h-screen bg-[#8b1a1a] font-['Inter',_sans-serif]">
      
      {/* HEADER SECTION */}
      <div className="max-w-6xl mx-auto mb-6 bg-white rounded-xl shadow-2xl border-b-4 border-[#f0a500] overflow-hidden">
        <div className="p-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-[#8b1a1a] uppercase tracking-tighter">Command Center</h1>
              <span className="animate-pulse bg-green-500 w-2 h-2 rounded-full shadow-[0_0_8px_#22c55e]"></span>
            </div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Live Signal Management // WS Active</p>
          </div>

          {/* RECTANGULAR TABS WITH COUNTERS */}
          <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200">
            {["active", "archived", "ignored"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 ${
                  activeTab === tab 
                  ? "bg-[#8b1a1a] text-white shadow-lg" 
                  : "text-gray-400 hover:text-[#8b1a1a]"
                }`}
              >
                {tab}
                <span className={`px-1.5 py-0.5 rounded text-[9px] ${
                  activeTab === tab ? "bg-white/20 text-white" : "bg-gray-200 text-gray-500"
                }`}>
                  {counts[tab]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* THE BOXED STACK */}
      <div className="max-w-6xl mx-auto space-y-4">
        {filteredReports.length === 0 ? (
          <div className="bg-white/5 border-2 border-dashed border-white/10 p-24 rounded-2xl text-center">
            <p className="text-white font-black uppercase tracking-[0.4em] text-[10px] opacity-30">No Data Packets Found</p>
          </div>
        ) : (
          filteredReports.map((report) => (
            <div 
              key={report.id} 
              className="bg-white rounded-xl overflow-hidden shadow-xl flex flex-col md:flex-row transition-transform hover:scale-[1.005]"
            >
              {/* SIDE INDICATOR BORDER */}
              <div className={`w-2 ${
                report.status === 'Solved' ? 'bg-green-500' : 
                report.status === 'Ongoing' ? 'bg-blue-500' : 'bg-[#f0a500]'
              }`}></div>

              {/* REPORTER INFO BOX */}
              <div className="p-6 md:w-64 bg-gray-50/80 border-b md:border-b-0 md:border-r border-gray-100">
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-2">Source Intel</span>
                <h3 className="text-sm font-bold text-[#8b1a1a] leading-tight mb-1">{report.reporter}</h3>
                <p className="text-[11px] font-mono text-gray-500 bg-gray-200/50 px-2 py-0.5 rounded w-fit">{report.contact}</p>
              </div>

              {/* CONTENT BOX */}
              <div className="p-6 flex-1 flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-[10px] font-black text-[#8b1a1a] uppercase tracking-widest border border-[#8b1a1a20] px-2 py-1 rounded">
                    {report.location}
                  </span>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">
                    Recv: {new Date(report.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed font-medium">
                  "{report.description}"
                </p>
              </div>

              {/* ACTIONS BOX */}
              <div className="p-6 md:w-72 bg-gray-50 flex flex-col justify-center border-t md:border-t-0 md:border-l border-gray-100">
                <div className="grid grid-cols-2 gap-2">
                  {activeTab === "active" ? (
                    <>
                      <button onClick={() => updateReportStatus(report.id, "Ongoing")} className="py-2.5 border-2 border-blue-600 text-blue-600 text-[9px] font-black uppercase rounded-lg hover:bg-blue-600 hover:text-white transition-all">Respond</button>
                      <button onClick={() => updateReportStatus(report.id, "Solved")} className="py-2.5 border-2 border-green-600 text-green-600 text-[9px] font-black uppercase rounded-lg hover:bg-green-600 hover:text-white transition-all">Resolve</button>
                      <button onClick={() => updateReportStatus(report.id, "Archive")} className="py-2.5 border-2 border-gray-400 text-gray-500 text-[9px] font-black uppercase rounded-lg hover:bg-gray-400 hover:text-white transition-all">Archive</button>
                      <button onClick={() => updateReportStatus(report.id, "Ignored")} className="py-2.5 border-2 border-red-600 text-red-600 text-[9px] font-black uppercase rounded-lg hover:bg-red-600 hover:text-white transition-all">Ignore</button>
                    </>
                  ) : (
                    <button onClick={() => updateReportStatus(report.id, "Ongoing")} className="col-span-2 py-3.5 bg-[#8b1a1a] text-white text-[10px] font-black uppercase rounded-lg tracking-[0.2em] hover:brightness-125 transition-all shadow-md">
                      Restore Signal
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReportManagement;