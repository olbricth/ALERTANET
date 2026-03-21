import React, { useEffect, useMemo, useState } from "react";
import { useReports } from "../context/ReportsContext";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from "recharts";

const DashboardHome = () => {
  const { reports } = useReports();
  
  const [stats, setStats] = useState([
    { label: "Total Reports", value: 0, color: "text-[#f0a500]", bg: "bg-[#f0a5001a]", border: "border-[#f0a50033]", key: "total" },
    { label: "Ongoing", value: 0, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", key: "ongoing" },
    { label: "Archived", value: 0, color: "text-gray-400", bg: "bg-gray-500/10", border: "border-gray-500/20", key: "archived" },
    { label: "Solved", value: 0, color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/20", key: "solved" },
  ]);

  useEffect(() => {
    const filteredReports = reports.filter(r => r.status !== "Ignored");

    setStats(prevStats =>
      prevStats.map(stat => {
        if (stat.label === "Total Reports") return { ...stat, value: filteredReports.length };
        if (stat.label === "Ongoing") return { ...stat, value: filteredReports.filter(r => r.status === "Ongoing").length };
        if (stat.label === "Solved") return { ...stat, value: filteredReports.filter(r => r.status === "Solved").length };
        if (stat.label === "Archived") return { ...stat, value: filteredReports.filter(r => r.status === "Archive").length };
        return stat;
      })
    );
  }, [reports]);

  const chartData = useMemo(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return { 
        name: days[d.getDay()], 
        solved: 0, 
        unsolved: 0, 
        fullDate: d.toLocaleDateString()
      };
    }).reverse();

    reports.forEach(report => {
      // Safety check for valid date
      if (!report.timestamp) return;
      const d = new Date(report.timestamp);
      if (isNaN(d.getTime())) return; 

      const reportDate = d.toLocaleDateString();
      const dayMatch = last7Days.find(d => d.fullDate === reportDate);
      if (dayMatch && report.status !== "Ignored") {
        if (report.status === "Solved") dayMatch.solved++;
        else dayMatch.unsolved++;
      }
    });

    return last7Days;
  }, [reports]);

  return (
    <div className="animate-fadeIn p-6 min-h-screen bg-[#2d0505]">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map(stat => (
          <div key={stat.key} className={`p-5 rounded-xl border ${stat.border} ${stat.bg} backdrop-blur-sm transition-transform hover:scale-[1.02]`}>
            <h3 className={`text-xs font-black uppercase tracking-widest opacity-80 ${stat.color}`}>{stat.label}</h3>
            <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Performance Chart */}
      <div className="bg-[#430a0a] rounded-xl border border-[#f0a5001f] p-6 mb-8 shadow-2xl">
        <h2 className="text-xl font-bold text-[#f5e6e6] mb-6 tracking-tight">Weekly Resolution Performance</h2>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0a50012" vertical={false} />
              <XAxis dataKey="name" stroke="#c9a8a8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#c9a8a8" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#2d0505', border: '1px solid #f0a50033', borderRadius: '8px' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px' }} />
              <Bar dataKey="solved" name="Solved" fill="#27ae60" radius={[4, 4, 0, 0]} barSize={35} />
              <Bar dataKey="unsolved" name="Active/Ongoing" fill="#f0a500" radius={[4, 4, 0, 0]} barSize={35} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Live Logs */}
      <div className="bg-[#430a0a] rounded-xl border border-[#f0a5001f] overflow-hidden shadow-2xl flex flex-col h-[550px]">
        <div className="p-5 border-b border-[#f0a5001f] bg-[#f0a50005] flex justify-between items-center">
          <h2 className="text-xl font-bold text-[#f5e6e6]">Live Logs</h2>
          <span className="text-[10px] text-[#f0a500] bg-[#f0a5001a] px-2 py-1 rounded border border-[#f0a50033] font-bold tracking-widest">WS CONNECTED</span>
        </div>
        <div className="p-5 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
          {reports.filter(r => r.status !== "Ignored").length === 0 ? (
            <p className="text-center text-[#8e6e6e] py-20 uppercase text-xs font-bold tracking-widest">No Active Reports Found</p>
          ) : (
            reports
              .filter(r => r.status !== "Ignored")
              .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
              .map(report => {
                // Validation for Date
                const reportDate = report.timestamp && !isNaN(new Date(report.timestamp).getTime())
                  ? new Date(report.timestamp).toLocaleString()
                  : "Time Unknown";

                return (
                  <div key={report.id} className="p-4 bg-black/20 border border-white/5 rounded-lg hover:border-[#f0a5004d] transition-colors group">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-bold text-[#f0a500]">{report.reporter}</span>
                      <span className={`px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-wider ${
                        report.status === "Ongoing" ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" :
                        report.status === "Solved" ? "bg-green-500/20 text-green-400 border border-green-500/30" :
                        "bg-gray-500/20 text-gray-400 border border-gray-500/30"
                      }`}>
                        {report.status}
                      </span>
                    </div>
                    <p className="text-sm text-[#c9a8a8] mt-2 italic">"{report.description}"</p>
                    <div className="mt-3 pt-3 border-t border-white/5 flex justify-between text-[10px] text-[#8e6e6e]">
                      <span>Location: {report.location || "Unknown"}</span>
                      <span>{reportDate}</span>
                    </div>
                  </div>
                );
              })
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;