import React from "react";
import { useTheme, THEMES } from "../context/ThemeContext";

const THEME_PREVIEWS = {
  white: {
    swatch: ["#f5f5f5", "#1a1a2e", "#e94560"],
    desc: "Clean and minimal light mode",
  },
  maroon: {
    swatch: ["#710d0d", "#430a0a", "#f0a500"],
    desc: "Classic AlertaNet maroon & gold",
  },
  midnight: {
    swatch: ["#0f172a", "#1e293b", "#38bdf8"],
    desc: "Deep navy with sky blue accents",
  },
};

const Settings = ({ user }) => {
  const { theme, themeKey, setTheme } = useTheme();

  const isDark = theme.card === "#1e293b" || theme.card === "#ffffff" && theme.bg === "#f5f5f5"
    ? theme.bg !== "#f5f5f5"
    : theme.bg !== "#f5f5f5";

  const cardStyle = {
    background: theme.card,
    border: `1px solid ${theme.cardBorder}`,
    borderRadius: "16px",
    padding: "24px",
  };

  const titleStyle = {
    fontFamily: "'Montserrat', sans-serif",
    fontSize: "13px",
    fontWeight: 700,
    color: theme.accent,
    marginBottom: "18px",
    paddingBottom: "10px",
    borderBottom: `1px solid ${theme.cardBorder}`,
  };

  const labelStyle = {
    fontSize: "12px",
    fontWeight: 600,
    color: theme.text,
    opacity: 0.7,
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .set-wrap {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          background: ${theme.bg};
          font-family: 'Open Sans', sans-serif;
        }
        .set-wrap::-webkit-scrollbar { width: 5px; }
        .set-wrap::-webkit-scrollbar-thumb { background: ${theme.accent}66; border-radius: 3px; }

        .set-page-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 20px; font-weight: 800;
          color: ${theme.accent}; margin-bottom: 6px;
        }
        .set-page-sub { font-size: 12px; color: ${theme.textMuted}; margin-bottom: 24px; }

        .theme-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-top: 8px;
        }
        @media(max-width: 700px) { .theme-grid { grid-template-columns: 1fr; } }

        .theme-option {
          border-radius: 14px;
          padding: 18px;
          cursor: pointer;
          border: 2px solid transparent;
          transition: all 0.2s;
          background: ${theme.bg === "#f5f5f5" ? "rgba(0,0,0,0.04)" : "rgba(255,255,255,0.05)"};
        }
        .theme-option:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.2); }
        .theme-option.selected {
          border-color: ${theme.accent};
          box-shadow: 0 0 0 3px ${theme.accent}33;
        }

        .theme-swatches {
          display: flex;
          gap: 6px;
          margin-bottom: 12px;
        }
        .theme-swatch {
          width: 28px; height: 28px;
          border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.2);
          flex-shrink: 0;
        }

        .theme-name {
          font-family: 'Montserrat', sans-serif;
          font-size: 13px; font-weight: 700;
          color: ${theme.text};
          margin-bottom: 4px;
        }
        .theme-desc {
          font-size: 11px;
          color: ${theme.textMuted};
          line-height: 1.5;
        }

        .theme-check {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-top: 10px;
          font-size: 11px;
          font-weight: 700;
          font-family: 'Montserrat', sans-serif;
          color: ${theme.accent};
        }
        .theme-check svg {
          width: 14px; height: 14px;
          stroke: ${theme.accent};
          fill: none;
        }

        .set-info-card {
          margin-top: 20px;
          border-radius: 12px;
          padding: 16px;
          background: ${theme.accent}15;
          border: 1px solid ${theme.accent}33;
          font-size: 12px;
          color: ${theme.text};
          line-height: 1.7;
        }
        .set-info-card strong {
          display: block;
          margin-bottom: 4px;
          color: ${theme.accent};
          font-family: 'Montserrat', sans-serif;
          font-size: 12px;
        }

        .set-user-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 0;
        }
        .set-avatar {
          width: 42px; height: 42px;
          border-radius: 50%;
          background: ${theme.accent}22;
          border: 2px solid ${theme.accent};
          display: flex; align-items: center; justify-content: center;
          font-size: 16px; font-weight: 700;
          color: ${theme.accent};
          font-family: 'Montserrat', sans-serif;
          flex-shrink: 0;
        }
        .set-user-name {
          font-size: 14px; font-weight: 700;
          color: ${theme.text};
          font-family: 'Montserrat', sans-serif;
        }
        .set-user-role {
          font-size: 11px;
          color: ${theme.textMuted};
          margin-top: 2px;
        }
        .set-badge {
          margin-left: auto;
          background: ${theme.accent}22;
          color: ${theme.accent};
          border: 1px solid ${theme.accent}44;
          font-size: 10px; font-weight: 700;
          padding: 3px 10px; border-radius: 20px;
          font-family: 'Montserrat', sans-serif;
        }
      `}</style>

      <div className="set-wrap">
        <div className="set-page-title">Settings</div>
        <div className="set-page-sub">Customize your AlertaNet experience</div>

        {/* Account Info */}
        <div style={{ ...cardStyle, marginBottom: "20px" }}>
          <div style={titleStyle}>👤 Account</div>
          <div className="set-user-row">
            <div className="set-avatar">
              {user?.username?.charAt(0).toUpperCase() || "A"}
            </div>
            <div>
              <div className="set-user-name">{user?.username || "superadmin"}</div>
              <div className="set-user-role">{user?.role || "Super Admin"}</div>
            </div>
            <span className="set-badge">Active</span>
          </div>
          <div className="set-info-card">
            <strong>🔐 Password Management</strong>
            To change your password, use the Forgot Password option on the login page.
            Only the super admin can reset credentials.
          </div>
        </div>

        {/* Theme Picker */}
        <div style={cardStyle}>
          <div style={titleStyle}>🎨 Color Theme</div>
          <p style={{ ...labelStyle, marginBottom: "16px", display: "block" }}>
            Choose a color scheme that applies across the entire dashboard.
          </p>

          <div className="theme-grid">
            {Object.entries(THEMES).map(([key, t]) => {
              const preview = THEME_PREVIEWS[key];
              const isSelected = themeKey === key;
              return (
                <div
                  key={key}
                  className={`theme-option${isSelected ? " selected" : ""}`}
                  onClick={() => setTheme(key)}
                >
                  <div className="theme-swatches">
                    {preview.swatch.map((color, i) => (
                      <div key={i} className="theme-swatch" style={{ background: color }} />
                    ))}
                  </div>
                  <div className="theme-name">{t.name}</div>
                  <div className="theme-desc">{preview.desc}</div>
                  {isSelected && (
                    <div className="theme-check">
                      <svg viewBox="0 0 24 24" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      Applied
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};

export default Settings;
