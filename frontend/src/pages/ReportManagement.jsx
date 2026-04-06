import React, { useState } from "react";
import { useReports } from "../context/ReportsContext";

// ✅ Standardized status
const STATUS = {
  ONGOING:  "ONGOING",
  SOLVED:   "SOLVED",
  ARCHIVED: "ARCHIVED",
  IGNORED:  "IGNORED",
};

const TABS = [
  { key: "submitted", label: "Submitted"       },
  { key: "solved",    label: "Solved Reports"  },
  { key: "ongoing",   label: "Ongoing Reports" },
  { key: "archived",  label: "Archived"        },
  { key: "ignored",   label: "Ignored"         },
];

const ReportManagement = () => {
  const { reports, updateReportStatus } = useReports();

  const [activeTab,  setActiveTab]  = useState("submitted");
  const [search,     setSearch]     = useState("");
  const [loadingId,  setLoadingId]  = useState(null);

  const handleUpdate = async (id, status) => {
    try {
      setLoadingId(id);
      await updateReportStatus(id, status);
    } finally {
      setLoadingId(null);
    }
  };

  // ✅ counts
  const counts = {
    submitted: reports.filter(
      r => r.status !== STATUS.ARCHIVED &&
           r.status !== STATUS.IGNORED  &&
           r.status !== STATUS.SOLVED
    ).length,
    solved:   reports.filter(r => r.status === STATUS.SOLVED).length,
    ongoing:  reports.filter(r => r.status === STATUS.ONGOING).length,
    archived: reports.filter(r => r.status === STATUS.ARCHIVED).length,
    ignored:  reports.filter(r => r.status === STATUS.IGNORED).length,
  };

  // ✅ filter by tab + search
  const getFiltered = () => {
    let base = [];
    switch (activeTab) {
      case "submitted":
        base = reports.filter(
          r => r.status !== STATUS.ARCHIVED &&
               r.status !== STATUS.IGNORED  &&
               r.status !== STATUS.SOLVED
        );
        break;
      case "solved":   base = reports.filter(r => r.status === STATUS.SOLVED);   break;
      case "ongoing":  base = reports.filter(r => r.status === STATUS.ONGOING);  break;
      case "archived": base = reports.filter(r => r.status === STATUS.ARCHIVED); break;
      case "ignored":  base = reports.filter(r => r.status === STATUS.IGNORED);  break;
      default:         base = reports;
    }
    if (!search.trim()) return base;
    const q = search.toLowerCase();
    return base.filter(r =>
      Object.values(r).join(" ").toLowerCase().includes(q)
    );
  };

  const filtered      = getFiltered();
  const showActionCol = activeTab !== "solved";
  const dateLabel     = activeTab === "solved" ? "Date Reported" : "Date & Time";

  const badgeClass = (status) => {
    switch (status) {
      case STATUS.SOLVED:   return "rm-badge solved";
      case STATUS.ONGOING:  return "rm-badge ongoing";
      case STATUS.ARCHIVED: return "rm-badge archived";
      case STATUS.IGNORED:  return "rm-badge ignored";
      default:              return "rm-badge ongoing";
    }
  };

  const headTitle = () => {
    switch (activeTab) {
      case "submitted": return "Submitted Reports";
      case "solved":    return "Solved Reports";
      case "ongoing":   return "Ongoing Reports";
      case "archived":  return "Archived Reports";
      case "ignored":   return "Ignored Reports";
      default:          return "";
    }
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

        /* ── TABS ── */
        .rm-tabs { display: flex; gap: 4px; margin-bottom: 20px; flex-wrap: wrap; }
        .rm-tab-btn {
          padding: 9px 18px;
          border-radius: 8px;
          border: 1px solid rgba(139,26,26,0.2);
          background: rgba(139,26,26,0.05);
          color: #c9a8a8;
          font-size: 12px; font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          font-family: 'Montserrat', sans-serif;
          display: flex; align-items: center; gap: 8px;
          white-space: nowrap;
        }
        .rm-tab-btn:hover { background: rgba(139,26,26,0.1); color: #f5e6e6; }
        .rm-tab-btn.active {
          background: rgba(240,165,0,0.15);
          color: #f0a500;
          border-color: rgba(240,165,0,0.4);
        }
        .rm-tab-count {
          font-size: 10px; font-weight: 700;
          padding: 1px 7px; border-radius: 10px;
        }
        .rm-tab-btn.active .rm-tab-count     { background: rgba(240,165,0,0.2);    color: #f0a500; }
        .rm-tab-btn:not(.active) .rm-tab-count { background: rgba(139,26,26,0.15); color: #888;    }

        /* ── TABLE CARD ── */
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
        }
        .rm-tbl-head-left { display: flex; align-items: center; gap: 8px; }

        .rm-head-icon-green {
          width: 18px; height: 18px;
          background: rgba(39,174,96,0.18);
          border: 1.5px solid rgba(39,174,96,0.45);
          border-radius: 4px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .rm-head-icon-green svg { width: 11px; height: 11px; stroke: #27ae60; fill: none; }

        .rm-head-dot-blue {
          width: 11px; height: 11px;
          background: #2980b9;
          border-radius: 50%;
          flex-shrink: 0;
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

        /* ── TABLE ── */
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

        /* ── BADGES ── */
        .rm-badge {
          display: inline-flex; align-items: center; justify-content: center;
          padding: 3px 10px; border-radius: 20px;
          font-size: 10px; font-weight: 700;
          font-family: 'Montserrat', sans-serif;
          letter-spacing: 0.5px;
        }
        .rm-badge.solved   { background: rgba(39,174,96,0.15);   color: #1e8449; border: 1px solid rgba(39,174,96,0.3);   }
        .rm-badge.ongoing  { background: rgba(41,128,185,0.15);  color: #1a6fa0; border: 1px solid rgba(41,128,185,0.3);  }
        .rm-badge.archived { background: rgba(127,140,141,0.15); color: #5d6d7e; border: 1px solid rgba(127,140,141,0.3); }
        .rm-badge.ignored  { background: rgba(44,62,80,0.1);     color: #5d6d7e; border: 1px solid rgba(127,140,141,0.2); }

        /* ── ACTION BUTTONS ── */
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
        .rm-act-btn:disabled     { opacity: 0.45; cursor: wait; }
        .rm-act-btn.respond:hover    { border-color: #2980b9; color: #1a6fa0; background: rgba(41,128,185,0.07); }
        .rm-act-btn.solve:hover      { border-color: #27ae60; color: #1e8449; background: rgba(39,174,96,0.07);  }
        .rm-act-btn.archive:hover    { border-color: #95a5a6; color: #5d6d7e; background: rgba(127,140,141,0.07);}
        .rm-act-btn.ignore:hover     { border-color: #e74c3c; color: #c0392b; background: rgba(192,57,43,0.07);  }
        .rm-act-btn.restore:hover    { border-color: #430a0a; color: #430a0a; background: rgba(67,10,10,0.07);   }
        .rm-act-btn.marksolved:hover { border-color: #27ae60; color: #1e8449; background: rgba(39,174,96,0.07);  }

        /* ── EMPTY ── */
        .rm-empty td { text-align: center; padding: 28px; color: #999; font-style: italic; }
      `}</style>

      <div className="rm-wrap">
        <div className="rm-page-title">Report Management</div>
        <div className="rm-page-sub">View, update, archive, or ignore submitted reports</div>

        {/* ── Tabs ── */}
        <div className="rm-tabs">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              className={`rm-tab-btn${activeTab === key ? " active" : ""}`}
              onClick={() => { setActiveTab(key); setSearch(""); }}
            >
              {label}
              <span className="rm-tab-count">{counts[key]}</span>
            </button>
          ))}
        </div>

        {/* ── Table Card ── */}
        <div className="rm-tbl-card">
          <div className="rm-tbl-head">
            <div className="rm-tbl-head-left">
              {activeTab === "solved" && (
                <div className="rm-head-icon-green">
                  <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
              {activeTab === "ongoing" && <div className="rm-head-dot-blue" />}
              <div className="rm-tbl-head-title">{headTitle()}</div>
            </div>
            <input
              className="rm-tbl-search"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="rm-tbl-scroll">
            <table className="rm-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Reporter</th>
                  <th>Contact</th>
                  <th>{dateLabel}</th>
                  <th>Location</th>
                  <th>Description</th>
                  <th>Status</th>
                  {showActionCol && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr className="rm-empty">
                    <td colSpan={showActionCol ? 8 : 7}>No records found</td>
                  </tr>
                ) : (
                  filtered.map((report, i) => (
                    <tr key={report.id}>
                      <td>{i + 1}</td>
                      <td>{report.reporter    || "—"}</td>
                      <td>{report.contact     || "—"}</td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {report.timestamp || report.submittedAt
                          ? new Date(report.timestamp || report.submittedAt).toLocaleString()
                          : "—"}
                      </td>
                      <td title={report.location}>   {report.location    || "—"}</td>
                      <td title={report.description}>{report.description || "—"}</td>
                      <td>
                        <span className={badgeClass(report.status)}>
                          {report.status}
                        </span>
                      </td>

                      {showActionCol && (
                        <td>
                          {/* Submitted tab — full action set */}
                          {activeTab === "submitted" && (
                            <>
                              <button
                                className="rm-act-btn respond"
                                disabled={loadingId === report.id}
                                onClick={() => handleUpdate(report.id, STATUS.ONGOING)}
                              >
                                Ongoing
                              </button>
                              <button
                                className="rm-act-btn solve"
                                disabled={loadingId === report.id}
                                onClick={() => handleUpdate(report.id, STATUS.SOLVED)}
                              >
                                Solve
                              </button>
                              <button
                                className="rm-act-btn archive"
                                disabled={loadingId === report.id}
                                onClick={() => handleUpdate(report.id, STATUS.ARCHIVED)}
                              >
                                Archive
                              </button>
                              <button
                                className="rm-act-btn ignore"
                                disabled={loadingId === report.id}
                                onClick={() => handleUpdate(report.id, STATUS.IGNORED)}
                              >
                                Ignore
                              </button>
                            </>
                          )}

                          {/* Ongoing tab — mark solved */}
                          {activeTab === "ongoing" && (
                            <button
                              className="rm-act-btn marksolved"
                              disabled={loadingId === report.id}
                              onClick={() => handleUpdate(report.id, STATUS.SOLVED)}
                            >
                              {loadingId === report.id ? "Saving…" : "Mark Solved"}
                            </button>
                          )}

                          {/* Archived / Ignored tabs — restore */}
                          {(activeTab === "archived" || activeTab === "ignored") && (
                            <button
                              className="rm-act-btn restore"
                              disabled={loadingId === report.id}
                              onClick={() => handleUpdate(report.id, STATUS.ONGOING)}
                            >
                              {loadingId === report.id ? "Saving…" : "Restore"}
                            </button>
                          )}
                        </td>
                      )}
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