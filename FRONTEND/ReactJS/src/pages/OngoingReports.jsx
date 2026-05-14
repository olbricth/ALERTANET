// src/pages/OngoingReports.jsx
// Path: src/pages/OngoingReports.jsx

import React, { useState, useEffect } from "react";
import { useReports, STATUS } from "../context/ReportsContext";
import { useTheme } from "../context/ThemeContext";
import Footer from "../components/Footer";

const ImageThumb = ({ src, onOpen }) => {
  if (!src) return <span style={{ fontSize: "11px", opacity: 0.4 }}>—</span>;
  return (
    <img
      src={src}
      alt="Incident"
      title="Click to enlarge"
      onClick={() => onOpen(src)}
      style={{
        width: "46px", height: "38px", objectFit: "cover",
        borderRadius: "6px", border: "1.5px solid rgba(139,26,26,0.2)",
        cursor: "pointer", display: "block",
        transition: "opacity 0.15s, transform 0.15s",
      }}
      onMouseOver={e => { e.currentTarget.style.opacity = "0.78"; e.currentTarget.style.transform = "scale(1.08)"; }}
      onMouseOut={e  => { e.currentTarget.style.opacity = "1";    e.currentTarget.style.transform = "scale(1)";    }}
    />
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

const OngoingReports = () => {
  const { reports, updateReportStatus } = useReports();
  const { theme: t } = useTheme();
  const [search, setSearch]           = useState("");
  const [lightboxSrc, setLightboxSrc] = useState(null);

  const filtered = reports
    .filter(r => r.status === STATUS.ONGOING)
    .filter(r => {
      const q = search.toLowerCase();
      return !q
        || r.reporter?.toLowerCase().includes(q)
        || r.contact?.toLowerCase().includes(q)
        || r.location?.toLowerCase().includes(q)
        || r.description?.toLowerCase().includes(q);
    });

  return (
    <>
      <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');
        .or-outer { flex:1; overflow-y:auto; display:flex; flex-direction:column; background:${t.bg}; }
        .or-outer::-webkit-scrollbar { width:5px; }
        .or-outer::-webkit-scrollbar-thumb { background:${t.accent}66; border-radius:3px; }
        .or-wrap { flex:1; padding:24px; font-family:'Open Sans',sans-serif; }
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
        .or-table td.or-img-cell { width:62px; max-width:62px; padding:8px 12px; overflow:visible; }
        .or-table tbody tr:hover { background:${t.accent}08; }
        .or-badge-ongoing { display:inline-flex; align-items:center; justify-content:center; padding:3px 10px; border-radius:20px; font-size:10px; font-weight:700; font-family:'Montserrat',sans-serif; letter-spacing:0.5px; background:rgba(41,128,185,0.15); color:#1a6fa0; border:1px solid rgba(41,128,185,0.3); }
        .or-act-btn { border:1.5px solid rgba(39,174,96,.4); color:#1e8449; background:rgba(39,174,96,.07); padding:5px 11px; border-radius:7px; font-size:11px; font-weight:700; font-family:'Montserrat',sans-serif; cursor:pointer; transition:all 0.2s; white-space:nowrap; }
        .or-act-btn:hover { background:rgba(39,174,96,.17); border-color:#27ae60; }
        .or-empty td { text-align:center; padding:28px; color:${t.textMuted}; font-style:italic; }
      `}</style>

      <div className="or-outer">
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
                className="or-tbl-search" placeholder="Search..."
                value={search} onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="or-tbl-scroll">
              <table className="or-table">
                <thead>
                  <tr>
                    <th>#</th><th>Reporter</th><th>Contact</th><th>Date</th>
                    <th>Location</th><th>Description</th><th>Image</th><th>Status</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr className="or-empty"><td colSpan="9">No records found</td></tr>
                  ) : (
                    filtered.map((report, i) => {
                      const imgSrc = report.attached_image || report.attachedImage || null;
                      return (
                        <tr key={report.id}>
                          <td>{i + 1}</td>
                          <td>{report.reporter || "—"}</td>
                          <td>{report.contact   || "—"}</td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            {report.timestamp ? new Date(report.timestamp).toLocaleString() : "—"}
                          </td>
                          <td title={report.location}>{report.location || "—"}</td>
                          <td title={report.description}>{report.description || "—"}</td>
                          <td className="or-img-cell">
                            <ImageThumb src={imgSrc} onOpen={setLightboxSrc} />
                          </td>
                          <td><span className="or-badge-ongoing">ONGOING</span></td>
                          <td>
                            <button
                              className="or-act-btn"
                              onClick={() => updateReportStatus(report.id, STATUS.SOLVED)}
                            >
                              ✓ Mark Solved
                            </button>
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
        <Footer />
      </div>
    </>
  );
};

export default OngoingReports;