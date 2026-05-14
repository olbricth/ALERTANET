import React, { useState } from "react";
import { useReports } from "../context/ReportsContext";
import { useTheme } from "../context/ThemeContext";

const NotificationBell = () => {
  const { reports } = useReports();
  const { theme: t } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const count = reports.filter(r => r.status?.toLowerCase() === "ongoing").length;
  const latestReports = reports.filter(r => r.status?.toLowerCase() === "ongoing").slice(0, 5);

  return (
    <div style={{ position: "relative" }}>
      <button className="db-notif-btn" onClick={() => setIsOpen(!isOpen)}>
        <svg viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {count > 0 && <span className="db-notif-badge">{count}</span>}
      </button>

      {isOpen && (
        <div style={{
          position: "absolute", top: "calc(100% + 8px)", right: 0,
          width: 280, background: t.card, border: `1px solid ${t.cardBorder}`,
          borderRadius: 12, overflow: "hidden", zIndex: 50,
          boxShadow: "0 8px 24px rgba(0,0,0,0.35)"
        }}>
          <div style={{
            padding: "12px 16px", background: `${t.accent}1a`,
            borderBottom: `1px solid ${t.cardBorder}`,
            fontFamily: "Montserrat, sans-serif", fontSize: 11, fontWeight: 700,
            color: t.accent, textTransform: "uppercase", letterSpacing: 0.5
          }}>Notifications</div>

          {latestReports.length === 0 ? (
            <div style={{ padding: 16, textAlign: "center", fontSize: 12, color: t.textMuted }}>
              No notifications
            </div>
          ) : latestReports.map(r => (
            <div key={r.id} style={{
              padding: "10px 16px", borderBottom: `1px solid ${t.cardBorder}`,
              fontSize: 12, color: t.text, cursor: "pointer",
              display: "flex", justifyContent: "space-between"
            }}>
              <span style={{ fontWeight: 700, color: r.status === "Ongoing" ? "#1a6fa0" : r.status === "Solved" ? "#1e8449" : t.textMuted }}>
                {r.reporter}
              </span>
              <span style={{ fontStyle: "italic", color: t.textMuted, fontSize: 11 }}>
                {r.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
