// src/pages/SolvedReports.jsx
// Path: src/pages/SolvedReports.jsx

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

const SolvedReports = () => {
  const { reports } = useReports();
  const { theme: t } = useTheme();
  const [search, setSearch]           = useState("");
  const [lightboxSrc, setLightboxSrc] = useState(null);

  const filtered = reports
    .filter(r => r.status === STATUS.SOLVED)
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
        .sr-outer { flex:1; overflow-y:auto; display:flex; flex-direction:column; background:${t.bg}; }
        .sr-outer::-webkit-scrollbar { width:5px; }
        .sr-outer::-webkit-scrollbar-thumb { background:${t.accent}66; border-radius:3px; }
        .sr-wrap { flex:1; padding:24px; font-family:'Open Sans',sans-serif; }
        .sr-page-title { font-family:'Montserrat',sans-serif; font-size:20px; font-weight:800; color:${t.accent}; margin-bottom:6px; }
        .sr-page-sub { font-size:12px; color:${t.textMuted}; margin-bottom:24px; }
        .sr-tbl-card { background:${t.card}; border:1px solid ${t.cardBorder}; border-radius:16px; overflow:hidden; }
        .sr-tbl-head { padding:16px 20px; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid ${t.cardBorder}; }
        .sr-tbl-head-left { display:flex; align-items:center; gap:8px; }
        .sr-check-icon { width:18px; height:18px; background:rgba(39,174,96,0.2); border:1.5px solid rgba(39,174,96,0.5); border-radius:4px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .sr-check-icon svg { width:11px; height:11px; stroke:#27ae60; fill:none; }
        .sr-tbl-head-title { font-family:'Montserrat',sans-serif; font-size:13px; font-weight:700; color:${t.text}; }
        .sr-tbl-search { background:${t.accent}0d; border:1px solid ${t.cardBorder}; border-radius:7px; padding:6px 12px; color:${t.text}; font-size:12px; outline:none; font-family:'Open Sans',sans-serif; width:200px; }
        .sr-tbl-search::placeholder { color:${t.textMuted}; }
        .sr-tbl-search:focus { border-color:${t.accent}; background:${t.card}; }
        .sr-tbl-scroll { overflow-x:auto; }
        .sr-table { width:100%; border-collapse:collapse; }
        .sr-table thead tr { background:${t.accent}0d; }
        .sr-table th { padding:11px 16px; text-align:left; font-size:11px; font-family:'Montserrat',sans-serif; font-weight:700; color:${t.text}; letter-spacing:0.8px; text-transform:uppercase; white-space:nowrap; }
        .sr-table td { padding:11px 16px; font-size:12px; color:${t.text}; border-top:1px solid ${t.cardBorder}; max-width:180px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .sr-table td.sr-img-cell { width:62px; max-width:62px; padding:8px 12px; overflow:visible; }
        .sr-table tbody tr:hover { background:${t.accent}08; }
        .sr-badge-solved { display:inline-flex; align-items:center; justify-content:center; padding:3px 10px; border-radius:20px; font-size:10px; font-weight:700; font-family:'Montserrat',sans-serif; letter-spacing:0.5px; background:rgba(39,174,96,0.15); color:#1e8449; border:1px solid rgba(39,174,96,0.3); }
        .sr-empty td { text-align:center; padding:28px; color:${t.textMuted}; font-style:italic; }
      `}</style>

      <div className="sr-outer">
        <div className="sr-wrap">
          <div className="sr-page-title">Solved Reports</div>
          <div className="sr-page-sub">Completed and resolved alert reports (read-only)</div>

          <div className="sr-tbl-card">
            <div className="sr-tbl-head">
              <div className="sr-tbl-head-left">
                <div className="sr-check-icon">
                  <svg viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"/></svg>
                </div>
                <div className="sr-tbl-head-title">Solved Reports</div>
              </div>
              <input
                className="sr-tbl-search" placeholder="Search..."
                value={search} onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="sr-tbl-scroll">
              <table className="sr-table">
                <thead>
                  <tr>
                    <th>#</th><th>Reporter</th><th>Contact</th><th>Date Reported</th>
                    <th>Location</th><th>Description</th><th>Image</th><th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr className="sr-empty"><td colSpan="8">No records found</td></tr>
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
                          <td className="sr-img-cell">
                            <ImageThumb src={imgSrc} onOpen={setLightboxSrc} />
                          </td>
                          <td><span className="sr-badge-solved">SOLVED</span></td>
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

export default SolvedReports;