import React, { useState, useEffect } from "react";

const ReportForm = () => {
  const [displayTime, setDisplayTime] = useState("");
  const [formData, setFormData] = useState({
    reporter: "",
    contact: "",
    location: "",
    description: "",
  });

  useEffect(() => {
    const tick = () => {
      setDisplayTime(new Date().toLocaleString('en-PH', {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
      }));
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const existingReports = JSON.parse(localStorage.getItem("alertaNet_reports") || "[]");
    const newReport = {
      ...formData,
      id: Date.now(),
      timestamp: new Date().toISOString(),
      status: "Ongoing"
    };
    const updatedReports = [newReport, ...existingReports];
    localStorage.setItem("alertaNet_reports", JSON.stringify(updatedReports));
    alert("Report Submitted Successfully!");
    setFormData({ reporter: "", contact: "", location: "", description: "" });
    e.target.reset();
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .rf-wrap {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          background: #904a00;
          font-family: 'Open Sans', sans-serif;
        }
        .rf-wrap::-webkit-scrollbar { width: 5px; }
        .rf-wrap::-webkit-scrollbar-thumb { background: #c0392b; border-radius: 3px; }

        .rf-page-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 20px; font-weight: 800;
          color: #f0a500; margin-bottom: 6px;
        }
        .rf-page-sub { font-size: 12px; color: #c9a8a8; margin-bottom: 24px; }

        .rf-card {
          background: #fbe7e7;
          border: 1px solid rgba(139,26,26,0.15);
          border-radius: 16px;
          padding: 28px;
          max-width: 620px;
        }

        .rf-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        @media(max-width: 600px) { .rf-grid { grid-template-columns: 1fr; } }

        .rf-fg { display: flex; flex-direction: column; gap: 6px; }
        .rf-fg.full { grid-column: 1 / -1; }
        .rf-fg label { font-size: 12px; font-weight: 600; color: #444; }

        .rf-fi, .rf-ft {
          background: rgba(139,26,26,0.05);
          border: 1.5px solid rgba(139,26,26,0.15);
          border-radius: 10px;
          padding: 11px 14px;
          color: #222;
          font-size: 13px;
          outline: none;
          font-family: 'Open Sans', sans-serif;
          transition: border-color 0.2s, background 0.2s;
          width: 100%;
        }
        .rf-fi:focus, .rf-ft:focus {
          border-color: #f0a500;
          background: #fff;
        }
        .rf-fi[readonly] {
          opacity: 0.65;
          cursor: not-allowed;
          font-family: monospace;
          font-size: 12px;
        }
        .rf-ft { resize: vertical; min-height: 100px; }
        .rf-fi::placeholder, .rf-ft::placeholder { color: #999; }

        .rf-submit-btn {
          background: #1c1c1c;
          border: none;
          color: #fff;
          padding: 13px 32px;
          border-radius: 10px;
          font-family: 'Montserrat', sans-serif;
          font-size: 14px; font-weight: 700;
          letter-spacing: 1px;
          cursor: pointer;
          transition: background 0.2s;
          margin-top: 8px;
        }
        .rf-submit-btn:hover { background: #c0392b; }
      `}</style>

      <div className="rf-wrap">
        <div className="rf-page-title">Report Form</div>
        <div className="rf-page-sub">Submit a new alert or incident report</div>

        <div className="rf-card">
          <form onSubmit={handleSubmit}>
            <div className="rf-grid">

              {/* Reporter Name */}
              <div className="rf-fg">
                <label>Reporter Name</label>
                <input
                  type="text"
                  className="rf-fi"
                  placeholder="Full name"
                  required
                  value={formData.reporter}
                  onChange={(e) => setFormData({...formData, reporter: e.target.value})}
                />
              </div>

              {/* Contact */}
              <div className="rf-fg">
                <label>Contact Number</label>
                <input
                  type="tel"
                  className="rf-fi"
                  placeholder="09XXXXXXXXX"
                  value={formData.contact}
                  onChange={(e) => setFormData({...formData, contact: e.target.value})}
                />
              </div>

              {/* Auto Date */}
              <div className="rf-fg full">
                <label>
                  Date &amp; Time{" "}
                  <span style={{fontWeight:400, color:"#888", fontSize:"11px"}}>(auto-filled with current date &amp; time)</span>
                </label>
                <input type="text" className="rf-fi" value={displayTime} readOnly />
              </div>

              {/* Description */}
              <div className="rf-fg full">
                <label>Incident Description</label>
                <textarea
                  className="rf-ft"
                  placeholder="Describe the incident in detail..."
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>

              {/* Location */}
              <div className="rf-fg full">
                <label>Exact Location / Landmark</label>
                <input
                  type="text"
                  className="rf-fi"
                  placeholder="Street, landmark, or specific area"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                />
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