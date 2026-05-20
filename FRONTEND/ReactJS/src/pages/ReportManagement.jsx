// src/pages/ReportManagement.jsx
// Path: src/pages/ReportManagement.jsx

import React, { useState, useEffect } from "react";
import { useReports, STATUS } from "../context/ReportsContext";
import { useTheme } from "../context/ThemeContext";
import { generateReportPDF } from "./generateReportPDF";
import Footer from "../components/Footer";

const TABS = [
  { key: STATUS.ONGOING,  label: "Ongoing Reports" },
  { key: STATUS.SOLVED,   label: "Solved Reports"  },
  { key: STATUS.IGNORED,  label: "Ignored"          },
];

const ImageButton = ({ src, onOpen }) => {
  if (!src) {
    return (
      <button className="rm-btn rm-btn-img-none" disabled title="No image attached">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <line x1="3" y1="3" x2="21" y2="21"/>
        </svg>
        No Image
      </button>
    );
  }
  return (
    <button
      className="rm-btn rm-btn-img"
      onClick={() => onOpen(src)}
      title="View attached image"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <polyline points="21 15 16 10 5 21"/>
      </svg>
      View Image
    </button>
  );
};

const Lightbox = ({ src, onClose }) => {
  useEffect(() => {
    if (!src) return;
    const esc = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [src, onClose]);

  if (!src) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "rgba(0,0,0,0.87)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "20px", cursor: "zoom-out",
      }}
    >
      <button
        onClick={onClose}
        style={{
          position: "fixed", top: "18px", right: "22px",
          background: "rgba(0,0,0,0.55)", border: "1.5px solid rgba(255,255,255,0.18)",
          color: "#fff", borderRadius: "8px", padding: "5px 14px",
          fontSize: "13px", fontFamily: "'Montserrat',sans-serif", fontWeight: 700,
          cursor: "pointer", zIndex: 10000,
        }}
      >✕ Close</button>
      <img
        src={src}
        alt="Incident full"
        onClick={e => e.stopPropagation()}
        style={{
          maxWidth: "92vw", maxHeight: "88vh", objectFit: "contain",
          borderRadius: "10px", boxShadow: "0 24px 64px rgba(0,0,0,0.65)",
        }}
      />
    </div>
  );
};

const ReportManagement = ({ initialSearch }) => {
  const { reports, updateReportStatus } = useReports();
  const { theme: t } = useTheme();

  const [activeTab,     setActiveTab]     = useState(STATUS.ONGOING);
  const [search,        setSearch]        = useState(initialSearch || "");
  const [loadingId,     setLoadingId]     = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [lightboxSrc,   setLightboxSrc]   = useState(null);

  useEffect(() => {
    if (initialSearch) { setSearch(initialSearch); setActiveTab(STATUS.ONGOING); }
  }, [initialSearch]);

  const handleUpdate = async (id, status) => {
    try { setLoadingId(id); await updateReportStatus(id, status); }
    finally { setLoadingId(null); }
  };

  const handleDownload = async (report) => {
    try { setDownloadingId(report.id); await generateReportPDF(report); }
    catch (err) { console.error("PDF generation failed:", err); alert("Could not generate PDF. Please try again."); }
    finally { setDownloadingId(null); }
  };

  const counts = {
    [STATUS.ONGOING]:  reports.filter(r => r.status === STATUS.ONGOING).length,
    [STATUS.SOLVED]:   reports.filter(r => r.status === STATUS.SOLVED).length,
    [STATUS.IGNORED]:  reports.filter(r => r.status === STATUS.IGNORED).length,
  };

  const base     = reports.filter(r => r.status === activeTab);
  const filtered = search.trim()
    ? base.filter(r => Object.values(r).join(" ").toLowerCase().includes(search.toLowerCase()))
    : base;

  const fmtDate = v => v ? new Date(v).toLocaleString() : "—";

  const badgeColors = {
    [STATUS.SOLVED]:   { bg: "rgba(39,174,96,.14)",   color: "#1e8449", border: "rgba(39,174,96,.3)"    },
    [STATUS.ONGOING]:  { bg: "rgba(41,128,185,.14)",  color: "#1a6fa0", border: "rgba(41,128,185,.3)"   },
    [STATUS.IGNORED]:  { bg: "rgba(127,140,141,.12)", color: "#5d6d7e", border: "rgba(127,140,141,.25)" },
    [STATUS.ARCHIVED]: { bg: "rgba(127,140,141,.12)", color: "#5d6d7e", border: "rgba(127,140,141,.25)" },
  };

  const headTitles = {
    [STATUS.ONGOING]: "Ongoing Reports",
    [STATUS.SOLVED]:  "Solved Reports",
    [STATUS.IGNORED]: "Ignored Reports",
  };

  const ac = t.accent, cb = t.cardBorder;

  return (
    <React.Fragment>
      <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');
        .rm-outer{flex:1;overflow-y:auto;display:flex;flex-direction:column;background:${t.bg};}
        .rm-outer::-webkit-scrollbar{width:5px;}
        .rm-outer::-webkit-scrollbar-thumb{background:${ac}66;border-radius:3px;}
        .rm-wrap{flex:1;padding:26px 30px 32px;font-family:'Open Sans',sans-serif;}
        .rm-title{font-family:'Montserrat',sans-serif;font-size:21px;font-weight:800;color:${ac};margin-bottom:4px;}
        .rm-sub{font-size:12.5px;color:${t.textMuted};margin-bottom:24px;}
        .rm-tabs{display:flex;gap:6px;margin-bottom:20px;flex-wrap:wrap;}
        .rm-tab{display:inline-flex;align-items:center;gap:8px;padding:9px 20px;border-radius:8px;border:1px solid ${cb};background:${ac}0d;color:${t.textMuted};font-family:'Montserrat',sans-serif;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;transition:all .18s;}
        .rm-tab:hover{background:${ac}1a;color:${t.text};}
        .rm-tab.rm-tab-active{background:${ac}22;color:${ac};border-color:${ac}66;}
        .rm-tab-count{font-size:10px;font-weight:700;padding:1px 7px;border-radius:10px;}
        .rm-tab.rm-tab-active .rm-tab-count{background:${ac}33;color:${ac};}
        .rm-tab:not(.rm-tab-active) .rm-tab-count{background:${cb};color:${t.textMuted};}
        .rm-card{background:${t.card};border:1px solid ${cb};border-radius:16px;overflow:hidden;}
        .rm-card-head{padding:14px 20px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;border-bottom:1px solid ${cb};}
        .rm-card-head-left{display:flex;align-items:center;gap:8px;}
        .rm-dot{width:11px;height:11px;border-radius:50%;flex-shrink:0;}
        .rm-icon-sq{width:19px;height:19px;border-radius:4px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
        .rm-card-title{font-family:'Montserrat',sans-serif;font-size:13px;font-weight:700;color:${t.text};}
        .rm-search{background:${ac}0d;border:1px solid ${cb};border-radius:7px;padding:6px 12px;color:${t.text};font-size:12px;outline:none;font-family:'Open Sans',sans-serif;width:190px;transition:all .2s;}
        .rm-search::placeholder{color:${t.textMuted};}
        .rm-search:focus{border-color:${ac};background:${t.card};}
        .rm-tbl-scroll{overflow-x:auto;}
        .rm-table{width:100%;border-collapse:collapse;}
        .rm-table thead tr{background:${ac}0d;}
        .rm-table th{padding:10px 15px;text-align:left;font-family:'Montserrat',sans-serif;font-size:10.5px;font-weight:700;color:${t.text};letter-spacing:.7px;text-transform:uppercase;white-space:nowrap;}
        .rm-table td{padding:10px 15px;font-size:12.5px;color:${t.text};border-top:1px solid ${cb};max-width:175px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
        .rm-table td.rm-act-cell{white-space:nowrap;max-width:none;vertical-align:middle;}
        .rm-act-inner{display:flex;flex-direction:column;gap:5px;align-items:flex-start;}
        .rm-act-row{display:flex;gap:5px;align-items:center;}
        .rm-table tbody tr:hover{background:${ac}07;}
        .rm-badge{display:inline-flex;align-items:center;justify-content:center;padding:3px 11px;border-radius:20px;font-family:'Montserrat',sans-serif;font-size:10px;font-weight:700;letter-spacing:.5px;border:1px solid;}
        .rm-btn{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border-radius:7px;font-family:'Montserrat',sans-serif;font-size:11px;font-weight:700;cursor:pointer;border:1.5px solid;background:none;white-space:nowrap;transition:all .18s;line-height:1;}
        .rm-btn:disabled{opacity:.45;cursor:wait;}
        .rm-btn:focus{outline:none;}
        .rm-btn-solve{color:#1e8449;border-color:rgba(39,174,96,.4);background:rgba(39,174,96,.07);}
        .rm-btn-solve:not(:disabled):hover{background:rgba(39,174,96,.17);border-color:#27ae60;}
        .rm-btn-ignore{color:#c0392b;border-color:rgba(192,57,43,.35);background:rgba(192,57,43,.06);}
        .rm-btn-ignore:not(:disabled):hover{background:rgba(192,57,43,.15);border-color:#c0392b;}
        .rm-btn-restore{color:${ac};border-color:${ac}55;background:${ac}0d;}
        .rm-btn-restore:not(:disabled):hover{background:${ac}1a;border-color:${ac};}
        .rm-btn-pdf{color:#8b1a1a;border-color:rgba(139,26,26,.4);background:rgba(139,26,26,.07);font-size:11.5px;}
        .rm-btn-pdf:not(:disabled):hover{background:rgba(139,26,26,.16);border-color:#8b1a1a;color:#5c0d0d;}
        .rm-btn-pdf:disabled{opacity:.5;cursor:wait;}
        .rm-btn-img{color:#7d3c98;border-color:rgba(125,60,152,.35);background:rgba(125,60,152,.07);}
        .rm-btn-img:hover{background:rgba(125,60,152,.16);border-color:#7d3c98;}
        .rm-btn-img-none{color:#999;border-color:rgba(150,150,150,.25);background:rgba(150,150,150,.06);cursor:default;opacity:0.55;}
        .rm-empty td{text-align:center;padding:34px;color:${t.textMuted};font-style:italic;font-size:13px;}
      `}</style>

      <div className="rm-outer">
        <div className="rm-wrap">
          <div className="rm-title">Report Management</div>
          <div className="rm-sub">View, update, archive, or ignore submitted reports</div>

          <div className="rm-tabs">
            {TABS.map(tab => (
              <button
                key={tab.key}
                className={"rm-tab" + (activeTab === tab.key ? " rm-tab-active" : "")}
                onClick={() => { setActiveTab(tab.key); setSearch(""); }}
              >
                {tab.label}
                <span className="rm-tab-count">{counts[tab.key] ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="rm-card">
            <div className="rm-card-head">
              <div className="rm-card-head-left">
                {activeTab === STATUS.ONGOING && <div className="rm-dot" style={{ background: "#2980b9" }} />}
                {activeTab === STATUS.SOLVED  && (
                  <div className="rm-icon-sq" style={{ background: "rgba(39,174,96,.16)", border: "1.5px solid rgba(39,174,96,.4)" }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#27ae60" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 13l4 4L19 7"/>
                    </svg>
                  </div>
                )}
                {activeTab === STATUS.IGNORED && <div className="rm-dot" style={{ background: "#95a5a6" }} />}
                <span className="rm-card-title">{headTitles[activeTab]}</span>
              </div>
              <input
                className="rm-search" placeholder="Search reports..."
                value={search} onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="rm-tbl-scroll">
              <table className="rm-table">
                <thead>
                  <tr>
                    <th>#</th><th>Reporter</th><th>Contact</th><th>Date &amp; Time</th>
                    <th>Location</th><th>Description</th><th>Status</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr className="rm-empty"><td colSpan={8}>No records found</td></tr>
                  ) : filtered.map((report, i) => {
                    const bs     = badgeColors[report.status] || badgeColors[STATUS.ONGOING];
                    const imgSrc = report.attached_image || report.attachedImage || null;
                    return (
                      <tr key={report.id}>
                        <td>{i + 1}</td>
                        <td>{report.reporter || "—"}</td>
                        <td>{report.contact  || "—"}</td>
                        <td style={{ whiteSpace: "nowrap" }}>{fmtDate(report.timestamp || report.submittedAt)}</td>
                        <td title={report.location}>{report.location || "—"}</td>
                        <td title={report.description}>{report.description || "—"}</td>
                        <td>
                          <span className="rm-badge" style={{ background: bs.bg, color: bs.color, borderColor: bs.border }}>
                            {(report.status || "").toUpperCase()}
                          </span>
                        </td>
                        <td className="rm-act-cell">
                          <div className="rm-act-inner">
                            <div className="rm-act-row">
                              <ImageButton src={imgSrc} onOpen={setLightboxSrc} />
                            </div>
                            <div className="rm-act-row">
                              {activeTab === STATUS.ONGOING && (
                                <React.Fragment>
                                  <button className="rm-btn rm-btn-solve" disabled={loadingId === report.id} onClick={() => handleUpdate(report.id, STATUS.SOLVED)}>
                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                                    {loadingId === report.id ? "Saving..." : "Solve"}
                                  </button>
                                  <button className="rm-btn rm-btn-ignore" disabled={loadingId === report.id} onClick={() => handleUpdate(report.id, STATUS.IGNORED)}>
                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                    {loadingId === report.id ? "Saving..." : "Ignore"}
                                  </button>
                                </React.Fragment>
                              )}
                              {activeTab === STATUS.SOLVED && (
                                <button className="rm-btn rm-btn-pdf" disabled={downloadingId === report.id} onClick={() => handleDownload(report)}>
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                                  </svg>
                                  {downloadingId === report.id ? "Generating..." : "Download PDF"}
                                </button>
                              )}
                              {activeTab === STATUS.IGNORED && (
                                <button className="rm-btn rm-btn-restore" disabled={loadingId === report.id} onClick={() => handleUpdate(report.id, STATUS.ONGOING)}>
                                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4"/>
                                  </svg>
                                  {loadingId === report.id ? "Saving..." : "Restore"}
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </React.Fragment>
  );
};

export default ReportManagement;