import React from "react";

const Notifications = () => {
  const stats = [
    { label: "Total", value: 0, color: "#2980b9" },
    { label: "Ongoing", value: 0, color: "#3498db" },
    { label: "Resolved", value: 0, color: "#27ae60" },
    { label: "Archived", value: 0, color: "#95a5a6" }
  ];

  return (
    <div className="animate-fadeIn">
      <h1 className="font-['Montserrat'] text-xl font-extrabold text-[#f0a500] mb-1">Notifications</h1>
      <p className="text-xs text-[#c9a8a8] mb-6">Summary of all alert activities</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="bg-[#fbe7e7] p-5 rounded-2xl border border-[#8b1a1a26] text-center shadow-sm">
            <div className="text-3xl font-extrabold font-['Montserrat'] mb-1" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[11px] text-[#555] font-bold uppercase tracking-wider">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {/* Example Notification Item */}
        <div className="bg-[#fbe7e7] border border-[#8b1a1a26] p-4 rounded-xl flex items-center gap-4 transition-transform hover:translate-x-1">
          <div className="w-2.5 h-2.5 rounded-full bg-[#3498db]"></div>
          <div className="flex-1 text-[13px] text-[#333]">System is ready for new reports.</div>
          <div className="text-[11px] text-[#888]">Just now</div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;