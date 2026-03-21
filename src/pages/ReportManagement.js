import React, { useState, useEffect } from "react";

const ReportManagement = () => {
  const [reports, setReports] = useState([]);
  const [activeTab, setActiveTab] = useState("active"); // 'active', 'archived', or 'ignored'

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("alertaNet_reports") || "[]");
    setReports(saved);
  }, []);

  const updateStatus = (id, newStatus) => {
    const updated = reports.map(report => 
      report.id === id ? { ...report, status: newStatus } : report
    );
    setReports(updated);
    localStorage.setItem("alertaNet_reports", JSON.stringify(updated));
  };

  // Filter reports based on the selected tab
  const filteredReports = reports.filter(report => {
    if (activeTab === "archived") return report.status === "Archive";
    if (activeTab === "ignored") return report.status === "Ignored";
    // Active tab shows everything that isn't Archive or Ignored
    return report.status !== "Archive" && report.status !== "Ignored";
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case "Solved": return "bg-[#27ae6026] text-[#27ae60]";
      case "Ongoing": return "bg-[#2980b926] text-[#2980b9]";
      case "Archive": return "bg-[#f39c1226] text-[#f39c12]";
      case "Ignored": return "bg-[#95a5a626] text-[#7f8c8d]";
      default: return "bg-[#8b1a1a0d] text-[#444]";
    }
  };

  return (
    <div className="animate-fadeIn">
      <h1 className="font-['Montserrat'] text-xl font-extrabold text-[#f0a500] mb-1">Report Management</h1>
      <p className="text-xs text-[#c9a8a8] mb-6 uppercase tracking-wider">Manage and filter Barangay incident reports</p>

      {/* TABS NAVIGATION */}
      <div className="flex gap-2 mb-6 border-b border-[#8b1a1a1a] pb-1">
        {["active", "archived", "ignored"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 text-xs font-bold uppercase tracking-widest transition-all rounded-t-xl ${
              activeTab === tab 
              ? "bg-[#430a0a] text-[#f0a500] shadow-sm" 
              : "text-[#c9a8a8] hover:text-[#430a0a]"
            }`}
          >
            {tab} {reports.filter(r => {
              if (tab === "archived") return r.status === "Archive";
              if (tab === "ignored") return r.status === "Ignored";
              return r.status !== "Archive" && r.status !== "Ignored";
            }).length > 0 && `(${reports.filter(r => {
              if (tab === "archived") return r.status === "Archive";
              if (tab === "ignored") return r.status === "Ignored";
              return r.status !== "Archive" && r.status !== "Ignored";
            }).length})`}
          </button>
        ))}
      </div>

      {/* TABLE */}
      <div className="bg-[#fbe7e7] border border-[#8b1a1a26] rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#430a0a] text-[#f0a500] text-[10px] uppercase tracking-widest font-bold">
              <th className="p-4 border-b border-[#f0a5001a]">Reporter Details</th>
              <th className="p-4 border-b border-[#f0a5001a]">Incident Info</th>
              <th className="p-4 border-b border-[#f0a5001a]">Current Status</th>
              <th className="p-4 border-b border-[#f0a5001a] text-center">Control Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#8b1a1a1a]">
            {filteredReports.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-16 text-center text-[#c9a8a8] text-sm italic font-['Montserrat']">
                  No {activeTab} reports found in the system.
                </td>
              </tr>
            ) : (
              filteredReports.map((report) => (
                <tr key={report.id} className="hover:bg-[#8b1a1a05] transition-colors">
                  <td className="p-4">
                    <p className="font-bold text-[#430a0a] text-sm">{report.reporter}</p>
                    <p className="text-[10px] text-[#8b1a1a80] font-mono">{report.contact}</p>
                  </td>
                  <td className="p-4">
                    <p className="text-xs text-[#555] font-bold">{report.location}</p>
                    <p className="text-[11px] text-[#8b1a1a99] line-clamp-1 italic">{report.description}</p>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter ${getStatusStyle(report.status)}`}>
                      {report.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-center gap-2">
                      {activeTab === "active" ? (
                        <>
                          <button onClick={() => updateStatus(report.id, "Ongoing")} className="px-3 py-1.5 bg-blue-600 text-white text-[9px] font-bold rounded-lg hover:bg-blue-700 transition-all uppercase">Active</button>
                          <button onClick={() => updateStatus(report.id, "Solved")} className="px-3 py-1.5 bg-green-600 text-white text-[9px] font-bold rounded-lg hover:bg-green-700 transition-all uppercase">Solved</button>
                          <button onClick={() => updateStatus(report.id, "Archive")} className="px-3 py-1.5 bg-orange-500 text-white text-[9px] font-bold rounded-lg hover:bg-orange-600 transition-all uppercase">Archive</button>
                          <button onClick={() => updateStatus(report.id, "Ignored")} className="px-3 py-1.5 bg-gray-500 text-white text-[9px] font-bold rounded-lg hover:bg-gray-600 transition-all uppercase">Ignore</button>
                        </>
                      ) : (
                        // RESTORE BUTTON for Archive and Ignored Tabs
                        <button 
                          onClick={() => updateStatus(report.id, "Ongoing")}
                          className="px-5 py-2 bg-[#430a0a] text-[#f0a500] text-[9px] font-bold rounded-lg hover:scale-105 transition-all uppercase border border-[#f0a50050]"
                        >
                          Restore to Management
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportManagement;