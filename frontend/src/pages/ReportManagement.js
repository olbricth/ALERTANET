import React, { useState } from "react";
import { useReports } from "../context/ReportsContext";

const ReportManagement = () => {
  const { reports, updateReportStatus } = useReports();
  const [activeTab, setActiveTab] = useState("active");

  const counts = {
    active:   reports.filter(r => r.status !== "Archive" && r.status !== "Ignored").length,
    archived: reports.filter(r => r.status === "Archive").length,
    ignored:  reports.filter(r => r.status === "Ignored").length,
  };

  const filteredReports = reports.filter(report => {
    if (activeTab === "archived") return report.status === "Archive";
    if (activeTab === "ignored")  return report.status === "Ignored";
    return report.status !== "Archive" && report.status !== "Ignored";
  });

  const badgeClass = (status) => {
    const s = status?.toLowerCase();
    if (s === "solved")  return "rm-badge solved";
    if (s === "ongoing") return "rm-badge ongoing";
    if (s === "archive" || s === "archived") return "rm-badge archived";
    return "rm-badge ignored";
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .rm-wrap {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          background: #904a00;
          font-family: 'Open Sans', sans-serif;
        }
        .rm-wrap::-webkit-scrollbar { width: 5px; }
        .rm-wrap::-webkit-scrollbar-thumb { background: #c0392b; border-radius: 3px; }

        .rm-page-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 20px; font-weight: 800;
          color: #f0a500; margin-bottom: 6px;
        }
        .rm-page-sub { font-size: 12px; color: #c9a8a8; margin-bottom: 24px; }

        /* TABS */
        .rm-tabs { display: flex; gap: 4px; margin-bottom: 20px; }
        .rm-tab-btn {
          padding: 9px 20px;
          border-radius: 8px;
          border: 1px solid rgba(139,26,26,0.2);
          background: rgba(139,26,26,0.05);
          color: #666;
          font-size: 12px; font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          font-family: 'Montserrat', sans-serif;
          display: flex; align-items: center; gap: 8px;
        }
        .rm-tab-btn.active {
          background: rgba(240,165,0,0.15);
          color: #f0a500;
          border-color: rgba(240,165,0,0.4);
        }
        .rm-tab-count {
          font-size: 10px; font-weight: 700;
          padding: 1px 7px; border-radius: 10px;
        }
        .rm-tab-btn.active .rm-tab-count {
          background: rgba(240,165,0,0.2); color: #f0a500;
        }
        .rm-tab-btn:not(.active) .rm-tab-count {
          background: rgba(139,26,26,0.1); color: #555;
        }

        /* TABLE CARD */
        .rm-tbl-card {
          background: #fbe7e7;
          border: 1px solid rgba(139,26,26,0.15);
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 20px;
        }
        .rm-tbl-head {
          padding: 16px 20px;
          display: flex; align-items: center; justify-content: space-between;
          border-bottom: 1px solid rgba(139,26,26,0.12);
          background: rgba(139,26,26,0.04);
        }
        .rm-tbl-head-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 13px; font-weight: 700; color: #430a0a;
        }
        .rm-tbl-search {
          background: rgba(139,26,26,0.06);
          border: 1px solid rgba(139,26,26,0.15);
          border-radius: 7px;
          padding: 6px 12px;
          color: #333; font-size: 12px;
          outline: none;
          font-family: 'Open Sans', sans-serif;
          width: 200px;
        }
        .rm-tbl-search::placeholder { color: #999; }
        .rm-tbl-search:focus { border-color: #f0a500; background: #fff; }

        .rm-tbl-scroll { overflow-x: auto; }
        .rm-table { width: 100%; border-collapse: collapse; }
        .rm-table thead tr { background: rgba(139,26,26,0.08); }
        .rm-table th {
          padding: 11px 16px; text-align: left;
          font-size: 11px; font-family: 'Montserrat', sans-serif;
          font-weight: 700; color: #430a0a;
          letter-spacing: 0.8px; text-transform: uppercase;
          white-space: nowrap;
        }
        .rm-table td {
          padding: 11px 16px; font-size: 12px; color: #333;
          border-top: 1px solid rgba(139,26,26,0.07);
          max-width: 200px; overflow: hidden;
          text-overflow: ellipsis; white-space: nowrap;
        }
        .rm-table tbody tr:hover { background: rgba(139,26,26,0.04); }

        /* BADGES */
        .rm-badge {
          display: inline-flex; align-items: center; justify-content: center;
          padding: 3px 10px; border-radius: 20px;
          font-size: 10px; font-weight: 700;
          font-family: 'Montserrat', sans-serif;
          letter-spacing: 0.5px;
        }
        .rm-badge.solved   { background: rgba(39,174,96,0.15);  color: #1e8449; border: 1px solid rgba(39,174,96,0.3);  }
        .rm-badge.ongoing  { background: rgba(41,128,185,0.15); color: #1a6fa0; border: 1px solid rgba(41,128,185,0.3); }
        .rm-badge.archived { background: rgba(127,140,141,0.15);color: #5d6d7e; border: 1px solid rgba(127,140,141,0.3);}
        .rm-badge.ignored  { background: rgba(44,62,80,0.1);    color: #5d6d7e; border: 1px solid rgba(127,140,141,0.2);}

        /* ACTION BUTTONS */
        .rm-act-btn {
          background: none;
          border: 1px solid rgba(139,26,26,0.18);
          color: #555;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 11px;
          cursor: pointer;
          transition: all 0.2s;
          margin-right: 4px;
          font-family: 'Open Sans', sans-serif;
        }
        .rm-act-btn.respond:hover  { border-color: #2980b9; color: #1a6fa0; background: rgba(41,128,185,0.07); }
        .rm-act-btn.solve:hover    { border-color: #27ae60; color: #1e8449; background: rgba(39,174,96,0.07);  }
        .rm-act-btn.archive:hover  { border-color: #95a5a6; color: #5d6d7e; background: rgba(127,140,141,0.07);}
        .rm-act-btn.ignore:hover   { border-color: #e74c3c; color: #c0392b; background: rgba(192,57,43,0.07);  }
        .rm-act-btn.restore:hover  { border-color: #430a0a; color: #430a0a; background: rgba(67,10,10,0.07);   }

        /* EMPTY STATE */
        .rm-empty td {
          text-align: center;
          padding: 28px;
          color: #999;
          font-style: italic;
        }
      `}</style>

      <div className="rm-wrap">
        <div className="rm-page-title">Report Management</div>
        <div className="rm-page-sub">View, update, archive, or ignore submitted reports</div>

        {/* Tabs */}
        <div className="rm-tabs">
          {["active", "archived", "ignored"].map(tab => (
            <button
              key={tab}
              className={`rm-tab-btn${activeTab === tab ? " active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              <span className="rm-tab-count">{counts[tab]}</span>
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="rm-tbl-card">
          <div className="rm-tbl-head">
            <div className="rm-tbl-head-title">
              {activeTab === "active"   && "Submitted Reports"}
              {activeTab === "archived" && "Archived Reports"}
              {activeTab === "ignored"  && "Ignored Reports"}
            </div>
            <input
              className="rm-tbl-search"
              placeholder="Search..."
              onChange={(e) => {
                const val = e.target.value.toLowerCase();
                document.querySelectorAll(".rm-table tbody tr").forEach(row => {
                  row.style.display = row.textContent.toLowerCase().includes(val) ? "" : "none";
                });
              }}
            />
          </div>
          <div className="rm-tbl-scroll">
            <table className="rm-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Reporter</th>
                  <th>Contact</th>
                  <th>Date &amp; Time</th>
                  <th>Location</th>
                  <th>Description</th>
                  <th>Status</th>
                  {(activeTab === "active" || activeTab === "archived" || activeTab === "ignored") && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredReports.length === 0 ? (
                  <tr className="rm-empty">
                    <td colSpan="8">No records found</td>
                  </tr>
                ) : (
                  filteredReports.map((report, i) => (
                    <tr key={report.id}>
                      <td>{i + 1}</td>
                      <td>{report.reporter}</td>
                      <td>{report.contact || "—"}</td>
                      <td style={{whiteSpace:"nowrap"}}>
                        {report.timestamp ? new Date(report.timestamp).toLocaleString() : "—"}
                      </td>
                      <td>{report.location}</td>
                      <td title={report.description}>{report.description}</td>
                      <td><span className={badgeClass(report.status)}>{report.status}</span></td>
                      <td>
                        {activeTab === "active" ? (
                          <>
                            <button className="rm-act-btn respond" onClick={() => updateReportStatus(report.id, "Ongoing")}>Ongoing</button>
                            <button className="rm-act-btn solve"   onClick={() => updateReportStatus(report.id, "Solved")}>Solve</button>
                            <button className="rm-act-btn archive" onClick={() => updateReportStatus(report.id, "Archive")}>Archive</button>
                            <button className="rm-act-btn ignore"  onClick={() => updateReportStatus(report.id, "Ignored")}>Ignore</button>
                          </>
                        ) : (
                          <button className="rm-act-btn restore" onClick={() => updateReportStatus(report.id, "Ongoing")}>Restore</button>
                        )}
                      </td>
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

export default ReportManagement;