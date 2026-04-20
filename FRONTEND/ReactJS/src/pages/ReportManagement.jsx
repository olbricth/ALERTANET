import React, { useState, useEffect } from "react";
import { useReports, STATUS } from "../context/ReportsContext";
import { useTheme } from "../context/ThemeContext";

const TABS = [
  { key: "ongoing",  label: "Ongoing Reports" },
  { key: "solved",   label: "Solved Reports"  },
  { key: "archived", label: "Archived"        },
  { key: "ignored",  label: "Ignored"         },
];

const ReportManagement = ({ initialSearch = "", onSearchClear }) => {
  const { reports, updateReportStatus, deleteReport } = useReports();
  const { theme: t } = useTheme();
  const [activeTab,  setActiveTab]  = useState("ongoing");
  const [search,     setSearch]     = useState(initialSearch);
  const [loadingId,  setLoadingId]  = useState(null);

  useEffect(() => {
    if (initialSearch) { setSearch(initialSearch); setActiveTab("ongoing"); }
  }, [initialSearch]);

  const handleDelete = async (id) => {
    if (!window.confirm("Permanently delete this report? This cannot be undone.")) return;
    try { setLoadingId(id); await deleteReport(id); }
    finally { setLoadingId(null); }
  };

  const handleUpdate = async (id, status) => {
    try { setLoadingId(id); await updateReportStatus(id, status); }
    finally { setLoadingId(null); }
  };

  const counts = {
    ongoing:  reports.filter(r => r.status === STATUS.ONGOING).length,
    solved:   reports.filter(r => r.status === STATUS.SOLVED).length,
    archived: reports.filter(r => r.status === STATUS.ARCHIVED).length,
    ignored:  reports.filter(r => r.status === STATUS.IGNORED).length,
  };

  const getFiltered = () => {
    let base = [];
    switch (activeTab) {
      case "ongoing":  base = reports.filter(r => r.status === STATUS.ONGOING);  break;
      case "solved":   base = reports.filter(r => r.status === STATUS.SOLVED);   break;
      case "archived": base = reports.filter(r => r.status === STATUS.ARCHIVED); break;
      case "ignored":  base = reports.filter(r => r.status === STATUS.IGNORED);  break;
      default:         base = reports;
    }
    if (!search.trim()) return base;
    const q = search.toLowerCase();
    return base.filter(r => Object.values(r).join(" ").toLowerCase().includes(q));
  };

  const filtered      = getFiltered();
  const showActionCol = true;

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
      case "ongoing":  return "Ongoing Reports";
      case "solved":   return "Solved Reports";
      case "archived": return "Archived Reports";
      case "ignored":  return "Ignored Reports";
      default:         return "";
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .rm-wrap { flex:1; overflow-y:auto; padding:24px; background:${t.bg}; font-family:'Open Sans',sans-serif; }
        .rm-wrap::-webkit-scrollbar { width:5px; }
        .rm-wrap::-webkit-scrollbar-thumb { background:${t.accent}66; border-radius:3px; }

        .rm-page-title { font-family:'Montserrat',sans-serif; font-size:20px; font-weight:800; color:${t.accent}; margin-bottom:6px; }
        .rm-page-sub { font-size:12px; color:${t.textMuted}; margin-bottom:24px; }

        .rm-tabs { display:flex; gap:4px; margin-bottom:20px; flex-wrap:wrap; }
        .rm-tab-btn {
          padding:9px 18px; border-radius:8px; border:1px solid ${t.cardBorder};
          background:${t.accent}0d; color:${t.textMuted};
          font-size:12px; font-weight:600; cursor:pointer; transition:all 0.2s;
          font-family:'Montserrat',sans-serif; display:flex; align-items:center; gap:8px; white-space:nowrap;
        }
        .rm-tab-btn:hover { background:${t.accent}1a; color:${t.text}; }
        .rm-tab-btn.active { background:${t.accent}26; color:${t.accent}; border-color:${t.accent}66; }
        .rm-tab-count { font-size:10px; font-weight:700; padding:1px 7px; border-radius:10px; }
        .rm-tab-btn.active .rm-tab-count      { background:${t.accent}33; color:${t.accent}; }
        .rm-tab-btn:not(.active) .rm-tab-count { background:${t.cardBorder}; color:${t.textMuted}; }

        .rm-tbl-card { background:${t.card}; border:1px solid ${t.cardBorder}; border-radius:16px; overflow:hidden; margin-bottom:20px; }
        .rm-tbl-head { padding:16px 20px; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid ${t.cardBorder}; }
        .rm-tbl-head-left { display:flex; align-items:center; gap:8px; }

        .rm-head-icon-green { width:18px; height:18px; background:rgba(39,174,96,0.18); border:1.5px solid rgba(39,174,96,0.45); border-radius:4px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .rm-head-icon-green svg { width:11px; height:11px; stroke:#27ae60; fill:none; }
        .rm-head-dot-blue { width:11px; height:11px; background:#2980b9; border-radius:50%; flex-shrink:0; }

        .rm-tbl-head-title { font-family:'Montserrat',sans-serif; font-size:13px; font-weight:700; color:${t.text}; }

        .rm-tbl-search {
          background:${t.accent}0d; border:1px solid ${t.cardBorder}; border-radius:7px;
          padding:6px 12px; color:${t.text}; font-size:12px; outline:none;
          font-family:'Open Sans',sans-serif; width:200px;
        }
        .rm-tbl-search::placeholder { color:${t.textMuted}; }
        .rm-tbl-search:focus { border-color:${t.accent}; background:${t.card}; }

        .rm-tbl-scroll { overflow-x:auto; }
        .rm-table { width:100%; border-collapse:collapse; }
        .rm-table thead tr { background:${t.accent}0d; }
        .rm-table th { padding:11px 16px; text-align:left; font-size:11px; font-family:'Montserrat',sans-serif; font-weight:700; color:${t.text}; letter-spacing:0.8px; text-transform:uppercase; white-space:nowrap; }
        .rm-table td { padding:11px 16px; font-size:12px; color:${t.text}; border-top:1px solid ${t.cardBorder}; max-width:200px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .rm-table tbody tr:hover { background:${t.accent}08; }

        .rm-badge { display:inline-flex; align-items:center; justify-content:center; padding:3px 10px; border-radius:20px; font-size:10px; font-weight:700; font-family:'Montserrat',sans-serif; letter-spacing:0.5px; }
        .rm-badge.solved   { background:rgba(39,174,96,0.15);   color:#1e8449; border:1px solid rgba(39,174,96,0.3);   }
        .rm-badge.ongoing  { background:rgba(41,128,185,0.15);  color:#1a6fa0; border:1px solid rgba(41,128,185,0.3);  }
        .rm-badge.archived { background:rgba(127,140,141,0.15); color:#5d6d7e; border:1px solid rgba(127,140,141,0.3); }
        .rm-badge.ignored  { background:rgba(44,62,80,0.1);     color:#5d6d7e; border:1px solid rgba(127,140,141,0.2); }

        .rm-act-btn { background:none; border:1px solid ${t.cardBorder}; color:${t.textMuted}; padding:4px 10px; border-radius:6px; font-size:11px; cursor:pointer; transition:all 0.2s; margin-right:4px; font-family:'Open Sans',sans-serif; }
        .rm-act-btn:disabled { opacity:0.45; cursor:wait; }
        .rm-act-btn.solve:hover      { border-color:#27ae60; color:#1e8449; background:rgba(39,174,96,0.07);  }
        .rm-act-btn.archive:hover    { border-color:#95a5a6; color:#5d6d7e; background:rgba(127,140,141,0.07);}
        .rm-act-btn.ignore:hover     { border-color:#e74c3c; color:#c0392b; background:rgba(192,57,43,0.07);  }
        .rm-act-btn.restore:hover    { border-color:${t.accent}; color:${t.accent}; background:${t.accent}0d; }
        .rm-act-btn.marksolved:hover { border-color:#27ae60; color:#1e8449; background:rgba(39,174,96,0.07);  }
        .rm-act-btn.delete:hover     { border-color:#e74c3c; color:#c0392b; background:rgba(192,57,43,0.07);  }

        .rm-empty td { text-align:center; padding:28px; color:${t.textMuted}; font-style:italic; }
      `}</style>

      <div className="rm-wrap">
        <div className="rm-page-title">Report Management</div>
        <div className="rm-page-sub">View, update, archive, or ignore submitted reports</div>

        <div className="rm-tabs">
          {TABS.map(({ key, label }) => (
            <button key={key} className={`rm-tab-btn${activeTab === key ? " active" : ""}`} onClick={() => { setActiveTab(key); setSearch(""); }}>
              {label}
              <span className="rm-tab-count">{counts[key]}</span>
            </button>
          ))}
        </div>

        <div className="rm-tbl-card">
          <div className="rm-tbl-head">
            <div className="rm-tbl-head-left">
              {activeTab === "solved"  && <div className="rm-head-icon-green"><svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"><path d="M5 13l4 4L19 7"/></svg></div>}
              {activeTab === "ongoing" && <div className="rm-head-dot-blue" />}
              <div className="rm-tbl-head-title">{headTitle()}</div>
            </div>
            <input className="rm-tbl-search" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>

          <div className="rm-tbl-scroll">
            <table className="rm-table">
              <thead>
                <tr>
                  <th>#</th><th>Reporter</th><th>Contact</th><th>Date & Time</th>
                  <th>Location</th><th>Description</th><th>Status</th>
                  {showActionCol && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr className="rm-empty"><td colSpan={8}>No records found</td></tr>
                ) : (
                  filtered.map((report, i) => (
                    <tr key={report.id}>
                      <td>{i + 1}</td>
                      <td>{report.reporter    || "—"}</td>
                      <td>{report.contact     || "—"}</td>
                      <td style={{ whiteSpace: "nowrap" }}>{report.timestamp || report.submittedAt ? new Date(report.timestamp || report.submittedAt).toLocaleString() : "—"}</td>
                      <td title={report.location}>{report.location    || "—"}</td>
                      <td title={report.description}>{report.description || "—"}</td>
                      <td><span className={badgeClass(report.status)}>{report.status}</span></td>
                          {activeTab === "solved" && <td>—</td>}
                          {activeTab !== "solved" && (
                        <td>
                          {activeTab === "ongoing" && (
                            <>
                              <button className="rm-act-btn solve"   disabled={loadingId === report.id} onClick={() => handleUpdate(report.id, STATUS.SOLVED)}>{loadingId === report.id ? "Saving…" : "Solve"}</button>
                              <button className="rm-act-btn archive" disabled={loadingId === report.id} onClick={() => handleUpdate(report.id, STATUS.ARCHIVED)}>{loadingId === report.id ? "Saving…" : "Archive"}</button>
                              <button className="rm-act-btn ignore"  disabled={loadingId === report.id} onClick={() => handleUpdate(report.id, STATUS.IGNORED)}>{loadingId === report.id ? "Saving…" : "Ignore"}</button>
                            </>
                          )}
                          {activeTab === "archived" && (
                            <button className="rm-act-btn restore" disabled={loadingId === report.id} onClick={() => handleUpdate(report.id, STATUS.ONGOING)}>
                              {loadingId === report.id ? "Saving…" : "Restore"}
                            </button>
                          )}
                          {activeTab === "ignored" && (
                            <>
                              <button className="rm-act-btn restore" disabled={loadingId === report.id} onClick={() => handleUpdate(report.id, STATUS.ONGOING)}>
                                {loadingId === report.id ? "Saving…" : "Restore"}
                              </button>
                              <button className="rm-act-btn delete" disabled={loadingId === report.id} onClick={() => handleDelete(report.id)}>
                                {loadingId === report.id ? "Deleting…" : "Delete"}
                              </button>
                            </>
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
