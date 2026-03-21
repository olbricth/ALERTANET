import React, { useState, useEffect } from "react";

const DashboardHome = () => {
  // Initialize stats at 0
  const [stats, setStats] = useState([
    { label: "Total Reports", value: 0, color: "text-[#27ae60]", bg: "bg-[#27ae6026]", key: "total" },
    { label: "Ongoing", value: 0, color: "text-[#2980b9]", bg: "bg-[#2980b926]", key: "ongoing" },
    { label: "Archived", value: 0, color: "text-[#f39c12]", bg: "bg-[#f39c1226]", key: "archived" },
    { label: "Solved", value: 0, color: "text-[#27ae60]", bg: "bg-[#27ae6026]", key: "solved" },
  ]);

  useEffect(() => {
    // 1. Pull the reports you saved in ReportForm.js
    const savedReports = JSON.parse(localStorage.getItem("alertaNet_reports") || "[]");

    // 2. Calculate the real numbers
    const totalCount = savedReports.length;
    const ongoingCount = savedReports.filter(r => r.status === "Ongoing").length;
    const solvedCount = savedReports.filter(r => r.status === "Solved").length;
    const archivedCount = savedReports.filter(r => r.status === "Archived").length;

    // 3. Update the UI state
    setStats(prevStats => prevStats.map(stat => {
      if (stat.label === "Total Reports") return { ...stat, value: totalCount };
      if (stat.label === "Ongoing") return { ...stat, value: ongoingCount };
      if (stat.label === "Solved") return { ...stat, value: solvedCount };
      if (stat.label === "Archived") return { ...stat, value: archivedCount };
      return stat;
    }));
  }, []); // Runs every time the Dashboard is viewed

  return (
    <div className="animate-fadeIn p-4">
      <h1 className="font-['Montserrat'] text-xl font-extrabold text-[#f0a500] mb-1">
        Dashboard Overview
      </h1>
      <p className="text-xs text-[#c9a8a8] mb-6 tracking-wide">
        AlertaNet — Barangay Alert Monitoring System
      </p>

      {/* Stats Grid - Now reflects REAL submissions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="bg-[#fbe7e7] p-5 rounded-2xl flex items-center gap-4 border border-[#8b1a1a26] hover:-translate-y-1 transition-transform shadow-sm"
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
              <svg className="w-6 h-6 stroke-current fill-none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <p className={`text-2xl font-extrabold font-['Montserrat'] ${stat.color}`}>
                {stat.value}
              </p>
              <p className="text-[11px] text-[#555] font-bold uppercase tracking-tight">
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Map Card */}
      <div className="bg-[#fbe7e7] p-5 rounded-2xl border border-[#8b1a1a26] shadow-sm">
        <h3 className="font-bold text-sm text-[#430a0a] mb-4 uppercase tracking-wider">
          🗺️ Real-Time Area Monitoring
        </h3>
        <div className="h-[450px] rounded-xl overflow-hidden border border-[#f0a5001a] bg-[#430a0ab3]">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d15303.44747713404!2d120.5925!3d16.4164!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sph!4v1710000000000"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            title="Barangay Map"
          ></iframe>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;