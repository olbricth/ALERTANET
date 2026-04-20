import React, { useState } from "react";
import { useReports } from "../context/ReportsContext";
import { useTheme } from "../context/ThemeContext";

const OngoingReports = () => {
  const { reports, updateReportStatus } = useReports();
  const { theme: t } = useTheme();
  const [search, setSearch] = useState("");

  const filtered = reports
    .filter(r => r.status?.toLowerCase() === "ongoing")
    .filter(r => {
      const q = search.toLowerCase();
      return !q || r.reporter?.toLowerCase().includes(q) || r.contact?.toLowerCase().includes(q) || r.location?.toLowerCase().includes(q) || r.description?.toLowerCase().includes(q);
    });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .or-wrap { flex:1; overflow-y:auto; padding:24px; background:${t.bg}; font-family:'Open Sans',sans-serif; }
        .or-wrap::-webkit-scrollbar { width:5px; }
        .or-wrap::-webkit-scrollbar-thumb { background:${t.accent}66; border-radius:3px; }

        .or-page-title { font-family:'Montserrat',sans-serif; font-size:20px; font-weight:800; color:${t.accent}; margin-bottom:6px; }
        .or-page-sub { font-size:12px; color:${t.textMuted}; margin-bottom:24px; }

        .or-tbl-card { background:${t.card}; border:1px solid ${t.cardBorder}; border-radius:16px; overflow:hidden; }
        .or-tbl-head { padding:16px 20px; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid ${t.cardBorder}; }
        .or-tbl-head-left { display:flex; align-items:center; gap:10px; }
        .or-status-dot { width:11px; height:11px; background:#2980b9; border-radius:50%; flex-shrink:0; }
        .or-tbl-head-title { font-family:'Montserrat',sans-serif; font-size:13px; font-weight:700; color:${t.text}; }

        .or-tbl-search { background:${t.accent}0d; border:1px solid ${t.cardBorder}; border-radius:7px; padding:6px 12px; color:${t.text}; font-size:12px; outline:none; font-family:'Open Sans',sans-serif; width:200px; }
        .or-tbl-search::placeholder { color:${t.textMuted}; }
        .or-tbl-search:focus { border-color:${t.accent}; background:${t.card}; }

        .or-tbl-scroll { overflow-x:auto; }
        .or-table { width:100%; border-collapse:collapse; }
        .or-table thead tr { background:${t.accent}0d; }
        .or-table th { padding:11px 16px; text-align:left; font-size:11px; font-family:'Montserrat',sans-serif; font-weight:700; color:${t.text}; letter-spacing:0.8px; text-transform:uppercase; white-space:nowrap; }
        .or-table td { padding:11px 16px; font-size:12px; color:${t.text}; border-top:1px solid ${t.cardBorder}; max-width:180px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .or-table tbody tr:hover { background:${t.accent}08; }

        .or-badge-ongoing { display:inline-flex; align-items:center; justify-content:center; padding:3px 10px; border-radius:20px; font-size:10px; font-weight:700; font-family:'Montserrat',sans-serif; letter-spacing:0.5px; background:rgba(41,128,185,0.15); color:#1a6fa0; border:1px solid rgba(41,128,185,0.3); }

        .or-act-btn { background:none; border:1px solid ${t.cardBorder}; color:${t.textMuted}; padding:4px 10px; border-radius:6px; font-size:11px; cursor:pointer; transition:all 0.2s; font-family:'Open Sans',sans-serif; }
        .or-act-btn:hover { border-color:#27ae60; color:#1e8449; background:rgba(39,174,96,0.07); }

        .or-empty td { text-align:center; padding:28px; color:${t.textMuted}; font-style:italic; }
      `}</style>

      <div className="or-wrap">
        <div className="or-page-title">Ongoing Reports</div>
        <div className="or-page-sub">Active alerts currently being addressed</div>

        <div className="or-tbl-card">
          <div className="or-tbl-head">
            <div className="or-tbl-head-left">
              <div className="or-status-dot" />
              <div className="or-tbl-head-title">Ongoing Reports</div>
            </div>
            <input className="or-tbl-search" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>

          <div className="or-tbl-scroll">
            <table className="or-table">
              <thead>
                <tr><th>#</th><th>Reporter</th><th>Contact</th><th>Date</th><th>Location</th><th>Description</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr className="or-empty"><td colSpan="8">No records found</td></tr>
                ) : (
                  filtered.map((report, i) => (
                    <tr key={report.id}>
                      <td>{i + 1}</td>
                      <td>{report.reporter}</td>
                      <td>{report.contact || "—"}</td>
                      <td style={{ whiteSpace: "nowrap" }}>{report.timestamp ? new Date(report.timestamp).toLocaleString() : "—"}</td>
                      <td title={report.location}>{report.location}</td>
                      <td title={report.description}>{report.description}</td>
                      <td><span className="or-badge-ongoing">Ongoing</span></td>
                      <td><button className="or-act-btn" onClick={() => updateReportStatus(report.id, "Solved")}>Mark Solved</button></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default OngoingReports;
