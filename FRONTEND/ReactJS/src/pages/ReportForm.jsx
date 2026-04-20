import React, { useState, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";

const ReportForm = () => {
  const { theme: t } = useTheme();
  const [displayTime, setDisplayTime] = useState("");
  const [formData, setFormData] = useState({ reporter: "", contact: "", location: "", description: "" });

  useEffect(() => {
    const tick = () => setDisplayTime(new Date().toLocaleString('en-PH', { year:'numeric', month:'long', day:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:true }));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const existing = JSON.parse(localStorage.getItem("alertaNet_reports") || "[]");
    const newReport = { ...formData, id: Date.now(), timestamp: new Date().toISOString(), status: "Ongoing" };
    localStorage.setItem("alertaNet_reports", JSON.stringify([newReport, ...existing]));
    alert("Report Submitted Successfully!");
    setFormData({ reporter: "", contact: "", location: "", description: "" });
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .rf-wrap { flex:1; overflow-y:auto; padding:24px; background:${t.bg}; font-family:'Open Sans',sans-serif; }
        .rf-wrap::-webkit-scrollbar { width:5px; }
        .rf-wrap::-webkit-scrollbar-thumb { background:${t.accent}66; border-radius:3px; }

        .rf-page-title { font-family:'Montserrat',sans-serif; font-size:20px; font-weight:800; color:${t.accent}; margin-bottom:6px; }
        .rf-page-sub { font-size:12px; color:${t.textMuted}; margin-bottom:24px; }

        .rf-card { background:${t.card}; border:1px solid ${t.cardBorder}; border-radius:16px; padding:28px; max-width:620px; }

        .rf-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        @media(max-width:600px) { .rf-grid { grid-template-columns:1fr; } }

        .rf-fg { display:flex; flex-direction:column; gap:6px; }
        .rf-fg.full { grid-column:1 / -1; }
        .rf-fg label { font-size:12px; font-weight:600; color:${t.text}; opacity:0.8; }

        .rf-fi, .rf-ft {
          background:${t.accent}0d; border:1.5px solid ${t.cardBorder}; border-radius:10px;
          padding:11px 14px; color:${t.text}; font-size:13px; outline:none;
          font-family:'Open Sans',sans-serif; transition:border-color 0.2s,background 0.2s; width:100%;
        }
        .rf-fi:focus, .rf-ft:focus { border-color:${t.accent}; background:${t.card}; }
        .rf-fi[readonly] { opacity:0.65; cursor:not-allowed; font-family:monospace; font-size:12px; }
        .rf-ft { resize:vertical; min-height:100px; }
        .rf-fi::placeholder, .rf-ft::placeholder { color:${t.textMuted}; }

        .rf-submit-btn { background:#1c1c1c; border:none; color:#fff; padding:13px 32px; border-radius:10px; font-family:'Montserrat',sans-serif; font-size:14px; font-weight:700; letter-spacing:1px; cursor:pointer; transition:background 0.2s; margin-top:8px; }
        .rf-submit-btn:hover { background:${t.accent}; }
      `}</style>

      <div className="rf-wrap">
        <div className="rf-page-title">Report Form</div>
        <div className="rf-page-sub">Submit a new alert or incident report</div>

        <div className="rf-card">
          <form onSubmit={handleSubmit}>
            <div className="rf-grid">
              <div className="rf-fg">
                <label>Reporter Name</label>
                <input type="text" className="rf-fi" placeholder="Full name" required value={formData.reporter} onChange={(e) => setFormData({...formData, reporter: e.target.value})} />
              </div>
              <div className="rf-fg">
                <label>Contact Number</label>
                <input type="tel" className="rf-fi" placeholder="09XXXXXXXXX" value={formData.contact} onChange={(e) => setFormData({...formData, contact: e.target.value})} />
              </div>
              <div className="rf-fg full">
                <label>Date &amp; Time <span style={{fontWeight:400, color:t.textMuted, fontSize:"11px"}}>(auto-filled)</span></label>
                <input type="text" className="rf-fi" value={displayTime} readOnly />
              </div>
              <div className="rf-fg full">
                <label>Incident Description</label>
                <textarea className="rf-ft" placeholder="Describe the incident in detail..." required value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
              </div>
              <div className="rf-fg full">
                <label>Exact Location / Landmark</label>
                <input type="text" className="rf-fi" placeholder="Street, landmark, or specific area" required value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} />
              </div>
            </div>
            <button type="submit" className="rf-submit-btn">Submit Report</button>
          </form>
        </div>
      </div>
    </>
  );
};

export default ReportForm;
