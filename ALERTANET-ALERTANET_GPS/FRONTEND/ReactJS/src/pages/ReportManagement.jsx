// src/pages/ReportManagement.jsx

import React, { useState, useEffect } from "react";
import { useReports, STATUS } from "../components/context/ReportsContext";
import { useTheme } from "../components/context/ThemeContext";
import { generateReportPDF } from "./generateReportPDF";

const TABS = [
  { key: "ongoing", label: "Ongoing Reports" },
  { key: "solved",  label: "Solved Reports"  },
  { key: "ignored", label: "Ignored"          },
];

const ReportManagement = ({ initialSearch }) => {
  const { reports, updateReportStatus } = useReports();
  const { theme: t } = useTheme();

  const [activeTab,     setActiveTab]     = useState("ongoing");
  const [search,        setSearch]        = useState(initialSearch || "");
  const [loadingId,     setLoadingId]     = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    if (initialSearch) {
      setSearch(initialSearch);
      setActiveTab("ongoing");
    }
  }, [initialSearch]);

  const handleUpdate = async (id, status) => {
    try {
      setLoadingId(id);
      await updateReportStatus(id, status);
    } finally {
      setLoadingId(null);
    }
  };

  const handleDownload = async (report) => {
    try {
      setDownloadingId(report.id);
      await generateReportPDF(report);
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Could not generate PDF. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  };

  const counts = {
    ongoing: reports.filter(function(r) { return r.status === STATUS.ONGOING; }).length,
    solved:  reports.filter(function(r) { return r.status === STATUS.SOLVED;  }).length,
    ignored: reports.filter(function(r) { return r.status === STATUS.IGNORED; }).length,
  };

  var statusMap = {
    ongoing: STATUS.ONGOING,
    solved:  STATUS.SOLVED,
    ignored: STATUS.IGNORED,
  };

  var base = reports.filter(function(r) { return r.status === statusMap[activeTab]; });
  var filtered = search.trim()
    ? base.filter(function(r) {
        return Object.values(r).join(" ").toLowerCase().includes(search.toLowerCase());
      })
    : base;

  var fmtDate = function(v) {
    return v ? new Date(v).toLocaleString() : "—";
  };

  var badgeColors = {
    solved:  { bg: "rgba(39,174,96,.14)",   color: "#1e8449", border: "rgba(39,174,96,.3)"   },
    ongoing: { bg: "rgba(41,128,185,.14)",  color: "#1a6fa0", border: "rgba(41,128,185,.3)"  },
    ignored: { bg: "rgba(127,140,141,.12)", color: "#5d6d7e", border: "rgba(127,140,141,.25)" },
  };

  var headTitles = {
    ongoing: "Ongoing Reports",
    solved:  "Solved Reports",
    ignored: "Ignored Reports",
  };

  var ac = t.accent;
  var cb = t.cardBorder;

  return (
    <React.Fragment>
      <style>{
        "@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');" +

        ".rm-wrap{flex:1;overflow-y:auto;padding:26px 30px 48px;background:" + t.bg + ";font-family:'Open Sans',sans-serif;}" +
        ".rm-wrap::-webkit-scrollbar{width:5px;}" +
        ".rm-wrap::-webkit-scrollbar-thumb{background:" + ac + "66;border-radius:3px;}" +

        ".rm-title{font-family:'Montserrat',sans-serif;font-size:21px;font-weight:800;color:" + ac + ";margin-bottom:4px;}" +
        ".rm-sub{font-size:12.5px;color:" + t.textMuted + ";margin-bottom:24px;}" +

        ".rm-tabs{display:flex;gap:6px;margin-bottom:20px;flex-wrap:wrap;}" +
        ".rm-tab{display:inline-flex;align-items:center;gap:8px;padding:9px 20px;border-radius:8px;" +
          "border:1px solid " + cb + ";background:" + ac + "0d;color:" + t.textMuted + ";" +
          "font-family:'Montserrat',sans-serif;font-size:12px;font-weight:600;cursor:pointer;" +
          "white-space:nowrap;transition:all .18s;}" +
        ".rm-tab:hover{background:" + ac + "1a;color:" + t.text + ";}" +
        ".rm-tab.rm-tab-active{background:" + ac + "22;color:" + ac + ";border-color:" + ac + "66;}" +
        ".rm-tab-count{font-size:10px;font-weight:700;padding:1px 7px;border-radius:10px;}" +
        ".rm-tab.rm-tab-active .rm-tab-count{background:" + ac + "33;color:" + ac + ";}" +
        ".rm-tab:not(.rm-tab-active) .rm-tab-count{background:" + cb + ";color:" + t.textMuted + ";}" +

        ".rm-card{background:" + t.card + ";border:1px solid " + cb + ";border-radius:16px;overflow:hidden;}" +
        ".rm-card-head{padding:14px 20px;display:flex;align-items:center;justify-content:space-between;" +
          "flex-wrap:wrap;gap:10px;border-bottom:1px solid " + cb + ";}" +
        ".rm-card-head-left{display:flex;align-items:center;gap:8px;}" +
        ".rm-card-head-right{display:flex;align-items:center;gap:8px;}" +

        ".rm-dot{width:11px;height:11px;border-radius:50%;flex-shrink:0;}" +
        ".rm-icon-sq{width:19px;height:19px;border-radius:4px;display:flex;align-items:center;" +
          "justify-content:center;flex-shrink:0;}" +
        ".rm-card-title{font-family:'Montserrat',sans-serif;font-size:13px;font-weight:700;color:" + t.text + ";}" +

        ".rm-search{background:" + ac + "0d;border:1px solid " + cb + ";border-radius:7px;" +
          "padding:6px 12px;color:" + t.text + ";font-size:12px;outline:none;" +
          "font-family:'Open Sans',sans-serif;width:190px;transition:all .2s;}" +
        ".rm-search::placeholder{color:" + t.textMuted + ";}" +
        ".rm-search:focus{border-color:" + ac + ";background:" + t.card + ";}" +

        ".rm-tbl-scroll{overflow-x:auto;}" +
        ".rm-table{width:100%;border-collapse:collapse;}" +
        ".rm-table thead tr{background:" + ac + "0d;}" +
        ".rm-table th{padding:10px 15px;text-align:left;font-family:'Montserrat',sans-serif;" +
          "font-size:10.5px;font-weight:700;color:" + t.text + ";letter-spacing:.7px;" +
          "text-transform:uppercase;white-space:nowrap;}" +
        ".rm-table td{padding:10px 15px;font-size:12.5px;color:" + t.text + ";" +
          "border-top:1px solid " + cb + ";max-width:195px;overflow:hidden;" +
          "text-overflow:ellipsis;white-space:nowrap;}" +
        ".rm-table td.rm-act-cell{white-space:nowrap;max-width:none;}" +
        ".rm-table tbody tr:hover{background:" + ac + "07;}" +

        ".rm-badge{display:inline-flex;align-items:center;justify-content:center;" +
          "padding:3px 11px;border-radius:20px;font-family:'Montserrat',sans-serif;" +
          "font-size:10px;font-weight:700;letter-spacing:.5px;border:1px solid;}" +

        ".rm-btn{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;" +
          "border-radius:7px;font-family:'Montserrat',sans-serif;font-size:11px;font-weight:700;" +
          "cursor:pointer;border:1.5px solid;background:none;white-space:nowrap;" +
          "transition:all .18s;line-height:1;}" +
        ".rm-btn:disabled{opacity:.45;cursor:wait;}" +
        ".rm-btn:focus{outline:none;}" +

        ".rm-btn-solve{color:#1e8449;border-color:rgba(39,174,96,.4);background:rgba(39,174,96,.07);}" +
        ".rm-btn-solve:not(:disabled):hover{background:rgba(39,174,96,.17);border-color:#27ae60;}" +

        ".rm-btn-ignore{color:#c0392b;border-color:rgba(192,57,43,.35);background:rgba(192,57,43,.06);margin-left:5px;}" +
        ".rm-btn-ignore:not(:disabled):hover{background:rgba(192,57,43,.15);border-color:#c0392b;}" +

        ".rm-btn-restore{color:" + ac + ";border-color:" + ac + "55;background:" + ac + "0d;}" +
        ".rm-btn-restore:not(:disabled):hover{background:" + ac + "1a;border-color:" + ac + ";}" +

        ".rm-btn-pdf{color:#8b1a1a;border-color:rgba(139,26,26,.4);background:rgba(139,26,26,.07);font-size:11.5px;}" +
        ".rm-btn-pdf:not(:disabled):hover{background:rgba(139,26,26,.16);border-color:#8b1a1a;color:#5c0d0d;}" +
        ".rm-btn-pdf:disabled{opacity:.5;cursor:wait;}" +

        ".rm-empty td{text-align:center;padding:34px;color:" + t.textMuted + ";font-style:italic;font-size:13px;}"
      }</style>

      <div className="rm-wrap">
        <div className="rm-title">Report Management</div>
        <div className="rm-sub">View, update, archive, or ignore submitted reports</div>

        {/* Tabs */}
        <div className="rm-tabs">
          {TABS.map(function(tab) {
            return (
              <button
                key={tab.key}
                className={"rm-tab" + (activeTab === tab.key ? " rm-tab-active" : "")}
                onClick={function() { setActiveTab(tab.key); setSearch(""); }}
              >
                {tab.label}
                <span className="rm-tab-count">{counts[tab.key]}</span>
              </button>
            );
          })}
        </div>

        {/* Card */}
        <div className="rm-card">
          {/* Card header */}
          <div className="rm-card-head">
            <div className="rm-card-head-left">
              {activeTab === "ongoing" && (
                <div className="rm-dot" style={{ background: "#2980b9" }} />
              )}
              {activeTab === "solved" && (
                <div className="rm-icon-sq" style={{ background: "rgba(39,174,96,.16)", border: "1.5px solid rgba(39,174,96,.4)" }}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                       stroke="#27ae60" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 13l4 4L19 7"/>
                  </svg>
                </div>
              )}
              {activeTab === "ignored" && (
                <div className="rm-dot" style={{ background: "#95a5a6" }} />
              )}
              <span className="rm-card-title">{headTitles[activeTab]}</span>
            </div>
            <div className="rm-card-head-right">
              <input
                className="rm-search"
                placeholder="Search reports..."
                value={search}
                onChange={function(e) { setSearch(e.target.value); }}
              />
            </div>
          </div>

          {/* Table */}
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
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr className="rm-empty">
                    <td colSpan={8}>No records found</td>
                  </tr>
                ) : (
                  filtered.map(function(report, i) {
                    var bs = badgeColors[report.status] || badgeColors.ongoing;
                    return (
                      <tr key={report.id}>
                        <td>{i + 1}</td>
                        <td>{report.reporter || "—"}</td>
                        <td>{report.contact  || "—"}</td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {fmtDate(report.timestamp || report.submittedAt)}
                        </td>
                        <td title={report.location}>
                          {report.location || "—"}
                        </td>
                        <td title={report.description}>
                          {report.description || "—"}
                        </td>
                        <td>
                          <span
                            className="rm-badge"
                            style={{ background: bs.bg, color: bs.color, borderColor: bs.border }}
                          >
                            {(report.status || "").toUpperCase()}
                          </span>
                        </td>

                        {/* Action cell */}
                        <td className="rm-act-cell">

                          {/* ONGOING: Solve + Ignore */}
                          {activeTab === "ongoing" && (
                            <React.Fragment>
                              <button
                                className="rm-btn rm-btn-solve"
                                disabled={loadingId === report.id}
                                onClick={function() { handleUpdate(report.id, STATUS.SOLVED); }}
                              >
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                                     stroke="currentColor" strokeWidth="2.8"
                                     strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="20 6 9 17 4 12"/>
                                </svg>
                                {loadingId === report.id ? "Saving..." : "Solve"}
                              </button>
                              <button
                                className="rm-btn rm-btn-ignore"
                                disabled={loadingId === report.id}
                                onClick={function() { handleUpdate(report.id, STATUS.IGNORED); }}
                              >
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                                     stroke="currentColor" strokeWidth="2.8"
                                     strokeLinecap="round" strokeLinejoin="round">
                                  <line x1="18" y1="6" x2="6" y2="18"/>
                                  <line x1="6" y1="6" x2="18" y2="18"/>
                                </svg>
                                {loadingId === report.id ? "Saving..." : "Ignore"}
                              </button>
                            </React.Fragment>
                          )}

                          {/* SOLVED: Download PDF per row */}
                          {activeTab === "solved" && (
                            <button
                              className="rm-btn rm-btn-pdf"
                              disabled={downloadingId === report.id}
                              onClick={function() { handleDownload(report); }}
                              title={"Download PDF for " + (report.reporter || String(report.id))}
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                                   stroke="currentColor" strokeWidth="2.5"
                                   strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                <polyline points="7 10 12 15 17 10"/>
                                <line x1="12" y1="15" x2="12" y2="3"/>
                              </svg>
                              {downloadingId === report.id ? "Generating..." : "Download PDF"}
                            </button>
                          )}

                          {/* IGNORED: Restore */}
                          {activeTab === "ignored" && (
                            <button
                              className="rm-btn rm-btn-restore"
                              disabled={loadingId === report.id}
                              onClick={function() { handleUpdate(report.id, STATUS.ONGOING); }}
                            >
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                                   stroke="currentColor" strokeWidth="2.5"
                                   strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="1 4 1 10 7 10"/>
                                <path d="M3.51 15a9 9 0 1 0 .49-4"/>
                              </svg>
                              {loadingId === report.id ? "Saving..." : "Restore"}
                            </button>
                          )}

                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};

export default ReportManagement;