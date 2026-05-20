import React from "react";
import { useTheme } from "../context/ThemeContext";
import logoImg from "../images/ALERTANET_TEXTLOGO.png";

/**
 * Shared footer — drop <Footer /> at the bottom of any page's wrapper div.
 * Uses theme variables so it adapts to all three color schemes.
 */
const Footer = () => {
  const { theme: t } = useTheme();

  return (
    <>
      <style>{`
        .site-footer {
          background: ${t.sidebar};
          border-top: 1px solid rgba(240,165,0,0.20);
          padding: 18px 28px;
          display: flex;
          align-items: center;
          gap: 20px;
          flex-shrink: 0;
          flex-wrap: wrap;
          font-family: 'Open Sans', sans-serif;
        }
        .footer-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .footer-logo img {
          height: 36px;
          width: auto;
        }
        .footer-logo-fallback {
          font-family: 'Montserrat', sans-serif;
          font-weight: 800;
          font-size: 16px;
          color: ${t.accent};
          letter-spacing: 1px;
        }
        .footer-divider {
          width: 1px;
          height: 44px;
          background: rgba(240,165,0,0.22);
          flex-shrink: 0;
        }
        .footer-body {
          flex: 1;
          min-width: 220px;
        }
        .footer-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 12px;
          font-weight: 700;
          color: ${t.accent};
          letter-spacing: .5px;
        }
        .footer-copy {
          font-size: 11px;
          color: ${t.textMuted};
          margin-top: 2px;
          line-height: 1.55;
        }
        .footer-copy strong {
          color: ${t.navText};
        }
        .footer-contacts {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex-shrink: 0;
          text-align: right;
        }
        .footer-contact-label {
          font-family: 'Montserrat', sans-serif;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.5px;
          color: ${t.textMuted};
          text-transform: uppercase;
          margin-bottom: 2px;
        }
        .footer-contact-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          color: ${t.textMuted};
          justify-content: flex-end;
        }
        .footer-contact-item a {
          color: ${t.accent};
          text-decoration: none;
          transition: color .2s;
        }
        .footer-contact-item a:hover {
          color: #fff;
          text-decoration: underline;
        }
        .footer-contact-item svg {
          width: 12px;
          height: 12px;
          stroke: ${t.accent};
          fill: none;
          flex-shrink: 0;
        }
        @media(max-width:700px) {
          .site-footer { flex-direction:column; align-items:flex-start; gap:12px; }
          .footer-divider { width:100%; height:1px; }
          .footer-contacts { text-align:left; }
          .footer-contact-item { justify-content:flex-start; }
        }
      `}</style>

      <footer className="site-footer">
        {/* Logo */}
        <div className="footer-logo">
          <img
            src={logoImg}
            alt="AlertaNet"
            onError={(e) => { e.target.style.display = "none"; e.target.nextSibling.style.display = "block"; }}
          />
          <span className="footer-logo-fallback" style={{ display: "none" }}>ALERTANET</span>
        </div>

        {/* Divider */}
        <div className="footer-divider" />

        {/* Body copy */}
        <div className="footer-body">
          <div className="footer-title">© 2026 ALERTANET</div>
          <div className="footer-copy">
            Neighborhood-Based Incident Reporting System<br />
            <strong>Developed by:</strong> Russell Roy Ignacio &amp; Olbrich Gabrielle Maliwat<br />
            San Juan, La Union, Philippines
          </div>
        </div>

        {/* Divider */}
        <div className="footer-divider" />

        {/* Contact */}
        <div className="footer-contacts">
          <div className="footer-contact-label">Contact Us</div>
          <div className="footer-contact-item">
            {/* Email icon */}
            <svg viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
            <a href="mailto:alertanet@gmail.com">alertanet@gmail.com</a>
          </div>
          <div className="footer-contact-item">
            {/* Location icon */}
            <svg viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <span>Urbiztondo, San Juan, La Union</span>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;