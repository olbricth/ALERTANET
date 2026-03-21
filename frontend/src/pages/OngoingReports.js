import React, { useState } from "react";
import { useReports } from "../context/ReportsContext";

const OngoingReports = () => {
  const { reports, updateReportStatus } = useReports();
  const [search, setSearch] = useState("");

  const ongoingReports = reports.filter(
    (r) => r.status?.toLowerCase() === "ongoing"
  );

  const filtered = ongoingReports.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.reporter?.toLowerCase().includes(q) ||
      r.contact?.toLowerCase().includes(q) ||
      r.location?.toLowerCase().includes(q) ||
      r.description?.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .or-wrap {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          background: #904a00;
          font-family: 'Open Sans', sans-serif;
        }
        .or-wrap::-webkit-scrollbar { width: 5px; }
        .or-wrap::-webkit-scrollbar-thumb { background: #c0392b; border-radius: 3px; }

        .or-page-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 20px; font-weight: 800;
          color: #f0a500; margin-bottom: 6px;
        }
        .or-page-sub { font-size: 12px; color: #c9a8a8; margin-bottom: 24px; }

        .or-tbl-card {
          background: #fbe7e7;
          border: 1px solid rgba(139,26,26,0.15);
          border-radius: 16px;
          overflow: hidden;
        }

        .or-tbl-head {
          padding: 16px 20px;
          display: flex; align-items: center; justify-content: space-between;
          border-bottom: 1px solid rgba(139,26,26,0.12);
        }

        .or-tbl-head-left {
          display: flex; align-items: center; gap: 10px;
        }
        .or-status-dot {
          width: 11px; height: 11px;
          background: #2980b9;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .or-tbl-head-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 13px; font-weight: 700; color: #430a0a;
        }

        .or-tbl-search {
          background: rgba(139,26,26,0.06);
          border: 1px solid rgba(139,26,26,0.15);
          border-radius: 7px;
          padding: 6px 12px;
          color: #333; font-size: 12px;
          outline: none;
          font-family: 'Open Sans', sans-serif;
          width: 200px;
        }
        .or-tbl-search::placeholder { color: #999; }
        .or-tbl-search:focus { border-color: #f0a500; background: #fff; }

        .or-tbl-scroll { overflow-x: auto; }

        .or-table { width: 100%; border-collapse: collapse; }
        .or-table thead tr { background: rgba(139,26,26,0.08); }
        .or-table th {
          padding: 11px 16px; text-align: left;
          font-size: 11px; font-family: 'Montserrat', sans-serif;
          font-weight: 700; color: #430a0a;
          letter-spacing: 0.8px; text-transform: uppercase;
          white-space: nowrap;
        }
        .or-table td {
          padding: 11px 16px; font-size: 12px; color: #333;
          border-top: 1px solid rgba(139,26,26,0.07);
          max-width: 180px; overflow: hidden;
          text-overflow: ellipsis; white-space: nowrap;
        }
        .or-table tbody tr:hover { background: rgba(139,26,26,0.04); }

        .or-badge-ongoing {
          display: inline-flex; align-items: center; justify-content: center;
          padding: 3px 10px; border-radius: 20px;
          font-size: 10px; font-weight: 700;
          font-family: 'Montserrat', sans-serif;
          letter-spacing: 0.5px;
          background: rgba(41,128,185,0.15); color: #1a6fa0;
          border: 1px solid rgba(41,128,185,0.3);
        }

        .or-act-btn {
          background: none;
          border: 1px solid rgba(139,26,26,0.18);
          color: #555;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 11px;
          cursor: pointer;
          transition: all 0.2s;
          font-family: 'Open Sans', sans-serif;
        }
        .or-act-btn:hover {
          border-color: #27ae60; color: #1e8449;
          background: rgba(39,174,96,0.07);
        }

        .or-empty td {
          text-align: center; padding: 28px;
          color: #999; font-style: italic;
        }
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
            <input
              className="or-tbl-search"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="or-tbl-scroll">
            <table className="or-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Reporter</th>
                  <th>Contact</th>
                  <th>Date</th>
                  <th>Location</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr className="or-empty">
                    <td colSpan="8">No records found</td>
                  </tr>
                ) : (
                  filtered.map((report, i) => (
                    <tr key={report.id}>
                      <td>{i + 1}</td>
                      <td>{report.reporter}</td>
                      <td>{report.contact || "—"}</td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {report.timestamp
                          ? new Date(report.timestamp).toLocaleString()
                          : "—"}
                      </td>
                      <td title={report.location}>{report.location}</td>
                      <td title={report.description}>{report.description}</td>
                      <td>
                        <span className="or-badge-ongoing">Ongoing</span>
                      </td>
                      <td>
                        <button
                          className="or-act-btn"
                          onClick={() => updateReportStatus(report.id, "Solved")}
                        >
                          Mark Solved
                        </button>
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

export default OngoingReports;