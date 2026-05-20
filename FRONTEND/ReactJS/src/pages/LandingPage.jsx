import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../images/logoimage.png";
import background from "../images/background.png";

const LandingPage = () => {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState("English (United States)");

  const languages = [
    "English (United States)",
    "Filipino (Pilipinas)",
    "Español",
    "中文",
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const close = (e) => {
      if (!e.target.closest(".lang-dropdown")) setLangOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800;900&family=Open+Sans:wght@400;500;600&display=swap');
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

        .lp-root {
          min-height: 100vh;
          width: 100%;
          font-family: 'Open Sans', sans-serif;
          position: relative;
          overflow-x: hidden;
        }

        /* BACKGROUND */
        .lp-bg {
          position: fixed;
          inset: 0;
          z-index: 0;
          background-image: url(${JSON.stringify(background)});
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
        }
        .lp-bg::after {
          content: '';
          position: absolute;
          inset: 0;
          background: rgba(70, 12, 6, 0.62);
        }

        /* NAVBAR */
        .lp-nav {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 100;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 32px;
          background: rgba(60, 8, 8, 0.75);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border-bottom: 1px solid rgba(255,255,255,0.07);
          transition: background 0.3s;
        }
        .lp-nav.scrolled { background: rgba(45, 5, 5, 0.95); }

        .lp-nav-logo {
          width: 40px; height: 40px;
          border-radius: 50%;
          background: rgba(255,255,255,0.08);
          display: flex; align-items: center; justify-content: center;
          overflow: hidden;
          cursor: pointer;
          border: 1.5px solid rgba(255,255,255,0.15);
          transition: border-color 0.2s;
        }
        .lp-nav-logo:hover { border-color: rgba(255,255,255,0.35); }
        .lp-nav-logo img { width: 28px; height: 28px; object-fit: contain; }

        .lp-nav-right {
          display: flex; align-items: center; gap: 10px;
        }

        .lp-search-btn {
          display: flex; align-items: center; gap: 7px;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.16);
          border-radius: 20px;
          padding: 7px 16px;
          color: rgba(255,255,255,0.82);
          font-size: 13px;
          font-family: 'Open Sans', sans-serif;
          cursor: pointer;
          transition: background 0.2s;
        }
        .lp-search-btn:hover { background: rgba(255,255,255,0.15); }
        .lp-search-btn svg { width: 14px; height: 14px; stroke: rgba(255,255,255,0.7); fill: none; }

        .lang-dropdown { position: relative; }
        .lp-lang-btn {
          display: flex; align-items: center; gap: 6px;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.15);
          border-radius: 20px;
          padding: 7px 14px;
          color: rgba(255,255,255,0.82);
          font-size: 13px;
          font-family: 'Open Sans', sans-serif;
          cursor: pointer;
          transition: background 0.2s;
          white-space: nowrap;
        }
        .lp-lang-btn:hover { background: rgba(255,255,255,0.14); }
        .lp-lang-btn svg {
          width: 13px; height: 13px;
          stroke: rgba(255,255,255,0.6); fill: none;
          transition: transform 0.2s;
        }
        .lp-lang-btn svg.open { transform: rotate(180deg); }

        .lang-menu {
          position: absolute;
          top: calc(100% + 8px); right: 0;
          background: rgba(35, 6, 6, 0.97);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          padding: 6px 0;
          min-width: 210px;
          box-shadow: 0 16px 40px rgba(0,0,0,0.6);
          z-index: 200;
          animation: fadeDown 0.15s ease;
        }
        @keyframes fadeDown {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .lang-menu button {
          display: block; width: 100%; text-align: left;
          padding: 9px 18px;
          background: none; border: none;
          color: rgba(255,255,255,0.75);
          font-size: 13px; font-family: 'Open Sans', sans-serif;
          cursor: pointer;
          transition: background 0.15s, color 0.15s;
        }
        .lang-menu button:hover { background: rgba(255,255,255,0.07); color: #fff; }
        .lang-menu button.active { color: #f0a500; font-weight: 600; }

        /* Nav buttons */
        .lp-login-btn {
          background: transparent;
          border: 1.5px solid rgba(255,255,255,0.55);
          border-radius: 7px;
          padding: 8px 22px;
          color: rgba(255,255,255,0.9);
          font-size: 14px;
          font-family: 'Montserrat', sans-serif;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          letter-spacing: 0.3px;
        }
        .lp-login-btn:hover {
          background: rgba(255,255,255,0.1);
          border-color: rgba(255,255,255,0.9);
          color: #fff;
        }
        .lp-signin-btn {
          background: #fff;
          border: 1.5px solid #fff;
          border-radius: 7px;
          padding: 8px 22px;
          color: #6b1010;
          font-size: 14px;
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          letter-spacing: 0.3px;
        }
        .lp-signin-btn:hover {
          background: #ffe8d6;
          border-color: #ffe8d6;
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(0,0,0,0.3);
        }

        /* HERO */
        .lp-hero {
          position: relative; z-index: 1;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 80px 6% 60px 6%;
          gap: 48px;
        }

        /* Left card */
        .lp-hero-card {
          flex: 0 0 auto;
          width: min(560px, 52%);
          background: rgba(30, 4, 4, 0.55);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255,255,255,0.10);
          border-radius: 24px;
          padding: 56px 52px;
          color: #fff;
          animation: fadeInUp 0.7s ease both;
          box-shadow: 0 24px 60px rgba(0,0,0,0.45);
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* Eyebrow label */
        .lp-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(240, 78, 62, 0.18);
          border: 1px solid rgba(240, 78, 62, 0.35);
          border-radius: 20px;
          padding: 5px 14px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #ff8070;
          margin-bottom: 22px;
        }
        .lp-eyebrow::before {
          content: '';
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #ff6050;
          animation: pulse 2s ease-in-out infinite;
        }
        @keyframes pulse {
          0%,100% { opacity: 1; transform: scale(1); }
          50%      { opacity: 0.4; transform: scale(0.7); }
        }

        .lp-hero-card h1 {
          font-family: 'Montserrat', sans-serif;
          font-weight: 900;
          font-size: clamp(28px, 3.4vw, 44px);
          line-height: 1.15;
          color: #fff;
          margin-bottom: 8px;
          letter-spacing: -0.5px;
        }
        .lp-hero-card h1 .accent { color: #f04e3e; }

        .lp-hero-card .tagline {
          font-family: 'Montserrat', sans-serif;
          font-weight: 600;
          font-size: clamp(15px, 1.6vw, 19px);
          color: rgba(255,255,255,0.88);
          margin-bottom: 22px;
          line-height: 1.45;
        }

        /* Divider */
        .lp-divider {
          width: 48px; height: 3px;
          background: linear-gradient(90deg, #f04e3e, #f0a500);
          border-radius: 2px;
          margin-bottom: 22px;
        }

        .lp-hero-card .desc {
          font-size: clamp(13px, 1.15vw, 15px);
          line-height: 1.8;
          color: rgba(255,255,255,0.65);
          max-width: 400px;
          margin-bottom: 36px;
        }

        /* CTA button inside card */
        .lp-cta {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: linear-gradient(135deg, #c0392b 0%, #8b1a1a 100%);
          border: none;
          border-radius: 10px;
          padding: 14px 30px;
          color: #fff;
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          font-size: 14px;
          letter-spacing: 0.8px;
          cursor: pointer;
          transition: all 0.25s;
          box-shadow: 0 8px 24px rgba(192,57,43,0.4);
        }
        .lp-cta:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 32px rgba(192,57,43,0.55);
          background: linear-gradient(135deg, #d44030 0%, #a02020 100%);
        }
        .lp-cta svg {
          width: 16px; height: 16px;
          stroke: #fff; fill: none;
          transition: transform 0.2s;
        }
        .lp-cta:hover svg { transform: translateX(3px); }

        /* Stats row */
        .lp-stats {
          display: flex;
          gap: 28px;
          margin-top: 36px;
          padding-top: 28px;
          border-top: 1px solid rgba(255,255,255,0.08);
        }
        .lp-stat { display: flex; flex-direction: column; gap: 3px; }
        .lp-stat-num {
          font-family: 'Montserrat', sans-serif;
          font-weight: 800;
          font-size: 22px;
          color: #f0a500;
          line-height: 1;
        }
        .lp-stat-lbl {
          font-size: 11px;
          color: rgba(255,255,255,0.45);
          letter-spacing: 0.3px;
        }

        /* RIGHT logo area — BIGGER */
        .lp-hero-logo {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 20px;
          animation: fadeInUp 0.9s ease 0.15s both;
        }

        .lp-logo-wrap {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* Glow rings behind logo */
        .lp-logo-wrap::before {
          content: '';
          position: absolute;
          width: 460px; height: 460px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(240,100,40,0.14) 0%, transparent 65%);
          pointer-events: none;
          animation: glowPulse 3s ease-in-out infinite;
        }
        .lp-logo-wrap::after {
          content: '';
          position: absolute;
          width: 320px; height: 320px;
          border-radius: 50%;
          border: 1px solid rgba(240, 165, 0, 0.12);
          pointer-events: none;
          animation: ringExpand 4s ease-in-out infinite;
        }
        @keyframes glowPulse {
          0%,100% { opacity: 0.7; transform: scale(1); }
          50%      { opacity: 1;   transform: scale(1.08); }
        }
        @keyframes ringExpand {
          0%,100% { transform: scale(1);    opacity: 0.5; }
          50%      { transform: scale(1.12); opacity: 1;   }
        }

        .lp-hero-logo img {
          /* BIGGER: was clamp(240px,32vw,420px) → now clamp(320px,38vw,540px) */
          width: clamp(320px, 38vw, 540px);
          height: auto;
          object-fit: contain;
          position: relative;
          z-index: 1;
          filter:
            drop-shadow(0 0 80px rgba(240,120,40,0.5))
            drop-shadow(0 0 30px rgba(0,0,0,0.7));
          animation: floatShield 5s ease-in-out infinite;
        }
        @keyframes floatShield {
          0%,100% { transform: translateY(0) rotate(0deg); }
          33%      { transform: translateY(-10px) rotate(0.5deg); }
          66%      { transform: translateY(-5px) rotate(-0.5deg); }
        }

        /* Badge below logo */
        .lp-logo-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(20, 4, 4, 0.6);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(240,165,0,0.25);
          border-radius: 20px;
          padding: 8px 20px;
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          font-size: 12px;
          letter-spacing: 2px;
          color: rgba(255,255,255,0.7);
          text-transform: uppercase;
          position: relative;
          z-index: 1;
        }
        .lp-logo-badge span { color: #f0a500; }

        /* Responsive */
        @media (max-width: 900px) {
          .lp-hero {
            flex-direction: column;
            padding: 90px 24px 50px;
            align-items: center;
            justify-content: center;
          }
          .lp-hero-card { width: 100%; padding: 40px 30px; }
          .lp-hero-logo img { width: clamp(220px, 55vw, 340px); }
          .lp-logo-wrap::before { width: 300px; height: 300px; }
        }
        @media (max-width: 540px) {
          .lp-nav { padding: 0 16px; gap: 6px; }
          .lp-search-btn span { display: none; }
          .lp-lang-btn { padding: 7px 10px; font-size: 12px; }
          .lp-login-btn, .lp-signin-btn { padding: 7px 14px; font-size: 13px; }
          .lp-stats { gap: 18px; }
        }
      `}</style>

      <div className="lp-root">
        <div className="lp-bg" />

        {/* NAVBAR */}
        <nav className={`lp-nav${scrolled ? " scrolled" : ""}`}>
          <div className="lp-nav-logo" onClick={() => window.scrollTo(0, 0)}>
            <img src={logo} alt="AlertaNet" />
          </div>

          <div className="lp-nav-right">
            <button className="lp-search-btn">
              <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <span>Search</span>
            </button>

            <div className="lang-dropdown">
              <button className="lp-lang-btn" onClick={() => setLangOpen(o => !o)}>
                {selectedLang}
                <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                     className={langOpen ? "open" : ""}>
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>
              {langOpen && (
                <div className="lang-menu">
                  {languages.map(lang => (
                    <button key={lang}
                      className={selectedLang === lang ? "active" : ""}
                      onClick={() => { setSelectedLang(lang); setLangOpen(false); }}>
                      {lang}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button className="lp-login-btn" onClick={() => navigate("/login")}>Log in</button>
            <button className="lp-signin-btn" onClick={() => navigate("/login")}>Sign In</button>
          </div>
        </nav>

        {/* HERO */}
        <section className="lp-hero">

          {/* Left: text card */}
          <div className="lp-hero-card">
            <div className="lp-eyebrow">Live Monitoring</div>

            <h1>
              WELCOME TO <span className="accent">ALERTANET</span>,
            </h1>
            <p className="tagline">Your Community, Connected and Protected.</p>

            <div className="lp-divider" />

            <p className="desc">
              A neighborhood safe watch app platform designed to bridge the gap
              between residents and local authorities.
            </p>

            <button className="lp-cta" onClick={() => navigate("/dashboard")}>
              Access Dashboard
              <svg viewBox="0 0 24 24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </button>

            <div className="lp-stats">
              <div className="lp-stat">
                <span className="lp-stat-num">24/7</span>
                <span className="lp-stat-lbl">Monitoring</span>
              </div>
              <div className="lp-stat">
                <span className="lp-stat-num">Real-time</span>
                <span className="lp-stat-lbl">Alerts</span>
              </div>
              <div className="lp-stat">
                <span className="lp-stat-num">Secure</span>
                <span className="lp-stat-lbl">Admin Access</span>
              </div>
            </div>
          </div>

          {/* Right: logo — bigger */}
          <div className="lp-hero-logo">
            <div className="lp-logo-wrap">
              <img src={logo} alt="AlertaNet Shield" />
            </div>
            <div className="lp-logo-badge">
              ALERT<span>A</span>NET &nbsp;·&nbsp; Barangay System
            </div>
          </div>

        </section>
      </div>
    </>
  );
};

export default LandingPage;