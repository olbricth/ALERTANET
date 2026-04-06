import React, { useState } from "react";
import { useReports } from "../context/ReportsContext";

const SolvedReports = () => {
  const { reports } = useReports();
  const [search, setSearch] = useState("");

  const solvedReports = reports.filter(
    (r) => r.status?.toLowerCase() === "solved"
  );

  const filtered = solvedReports.filter((r) => {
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

        .sr-wrap {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          background: #904a00;
          font-family: 'Open Sans', sans-serif;
        }
        .sr-wrap::-webkit-scrollbar { width: 5px; }
        .sr-wrap::-webkit-scrollbar-thumb { background: #c0392b; border-radius: 3px; }

        .sr-page-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 20px; font-weight: 800;
          color: #f0a500; margin-bottom: 6px;
        }
        .sr-page-sub { font-size: 12px; color: #c9a8a8; margin-bottom: 24px; }

        .sr-tbl-card {
          background: #fbe7e7;
          border: 1px solid rgba(139,26,26,0.15);
          border-radius: 16px;
          overflow: hidden;
        }

        .sr-tbl-head {
          padding: 16px 20px;
          display: flex; align-items: center; justify-content: space-between;
          border-bottom: 1px solid rgba(139,26,26,0.12);
        }

        .sr-tbl-head-left {
          display: flex; align-items: center; gap: 8px;
        }
        .sr-check-icon {
          width: 18px; height: 18px;
          background: rgba(39,174,96,0.2);
          border: 1.5px solid rgba(39,174,96,0.5);
          border-radius: 4px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .sr-check-icon svg {
          width: 11px; height: 11px;
          stroke: #27ae60; fill: none;
        }
        .sr-tbl-head-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 13px; font-weight: 700; color: #430a0a;
        }

        .sr-tbl-search {
          background: rgba(139,26,26,0.06);
          border: 1px solid rgba(139,26,26,0.15);
          border-radius: 7px;
          padding: 6px 12px;
          color: #333; font-size: 12px;
          outline: none;
          font-family: 'Open Sans', sans-serif;
          width: 200px;
        }
        .sr-tbl-search::placeholder { color: #999; }
        .sr-tbl-search:focus { border-color: #f0a500; background: #fff; }

        .sr-tbl-scroll { overflow-x: auto; }

        .sr-table { width: 100%; border-collapse: collapse; }
        .sr-table thead tr { background: rgba(139,26,26,0.08); }
        .sr-table th {
          padding: 11px 16px; text-align: left;
          font-size: 11px; font-family: 'Montserrat', sans-serif;
          font-weight: 700; color: #430a0a;
          letter-spacing: 0.8px; text-transform: uppercase;
          white-space: nowrap;
        }
        .sr-table td {
          padding: 11px 16px; font-size: 12px; color: #333;
          border-top: 1px solid rgba(139,26,26,0.07);
          max-width: 180px; overflow: hidden;
          text-overflow: ellipsis; white-space: nowrap;
        }
        .sr-table tbody tr:hover { background: rgba(139,26,26,0.04); }

        .sr-badge-solved {
          display: inline-flex; align-items: center; justify-content: center;
          padding: 3px 10px; border-radius: 20px;
          font-size: 10px; font-weight: 700;
          font-family: 'Montserrat', sans-serif;
          letter-spacing: 0.5px;
          background: rgba(39,174,96,0.15); color: #1e8449;
          border: 1px solid rgba(39,174,96,0.3);
        }

        .sr-empty td {
          text-align: center; padding: 28px;
          color: #999; font-style: italic;
        }
      `}</style>

      <div className="sr-wrap">
        <div className="sr-page-title">Solved Reports</div>
        <div className="sr-page-sub">Completed and resolved alert reports (read-only)</div>

        <div className="sr-tbl-card">
          <div className="sr-tbl-head">
            <div className="sr-tbl-head-left">
              <div className="sr-check-icon">
                <svg viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="sr-tbl-head-title">Solved Reports</div>
            </div>
            <input
              className="sr-tbl-search"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="sr-tbl-scroll">
            <table className="sr-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Reporter</th>
                  <th>Contact</th>
                  <th>Date Reported</th>
                  <th>Location</th>
                  <th>Description</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr className="sr-empty">
                    <td colSpan="7">No records found</td>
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
                        <span className="sr-badge-solved">Solved</span>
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

export default SolvedReports;