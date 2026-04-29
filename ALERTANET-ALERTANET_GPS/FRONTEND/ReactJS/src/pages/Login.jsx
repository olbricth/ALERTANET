import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../images/logoimage.png";
import background from "../images/background.png";
import { useTheme } from "../context/ThemeContext";

// ── Credentials ────────────────────────────────────────────
const ADMIN_USERNAME = "superadmin";
const ADMIN_PASSWORD = "Admin@1234";

const Login = () => {
  const [username, setUsername]       = useState("");
  const [password, setPassword]       = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg]       = useState("");
  const [loading, setLoading]         = useState(false);
  const navigate = useNavigate();
  const { theme } = useTheme();

  useEffect(() => {
    if (localStorage.getItem("token")) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setTimeout(() => {
      if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        const payload   = btoa(JSON.stringify({ sub: ADMIN_USERNAME, role: "SUPER_ADMIN" }));
        const fakeToken = `header.${payload}.signature`;
        localStorage.setItem("token", fakeToken);
        navigate("/dashboard");
      } else {
        setErrorMsg("Invalid username or password.");
      }
      setLoading(false);
    }, 400);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800;900&family=Open+Sans:wght@400;500;600&display=swap');
        *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }

        .lg-root {
          min-height: 100vh;
          width: 100%;
          font-family: 'Open Sans', sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          padding: 20px;
        }

        .lg-bg {
          position: fixed;
          inset: 0;
          z-index: 0;
          background-image: url('${background}');
          background-size: cover;
          background-position: center;
        }
        .lg-bg::after {
          content: '';
          position: absolute;
          inset: 0;
          background: rgba(90, 20, 10, 0.6);
        }

        .lg-back {
          position: fixed;
          top: 18px;
          left: 22px;
          z-index: 50;
          display: flex;
          align-items: center;
          gap: 7px;
          background: rgba(255,255,255,0.1);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.18);
          border-radius: 20px;
          padding: 8px 16px;
          color: rgba(255,255,255,0.9);
          font-size: 13px;
          font-family: 'Open Sans', sans-serif;
          cursor: pointer;
          transition: background 0.2s, border-color 0.2s;
          text-decoration: none;
        }
        .lg-back:hover {
          background: rgba(255,255,255,0.18);
          border-color: rgba(255,255,255,0.4);
          color: #fff;
        }
        .lg-back svg { width: 14px; height: 14px; stroke: currentColor; fill: none; }

        .lg-card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 980px;
          display: flex;
          background: rgba(255,255,255,0.06);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          border: 1px solid rgba(255,255,255,0.14);
          border-radius: 28px;
          overflow: hidden;
          box-shadow: 0 30px 60px rgba(0,0,0,0.55);
          animation: cardIn 0.5s ease both;
        }
        @keyframes cardIn {
          from { opacity:0; transform:translateY(20px) scale(0.98); }
          to   { opacity:1; transform:translateY(0) scale(1); }
        }

        .lg-left {
          flex: 0 0 56%;
          padding: 52px 50px;
          display: flex;
          flex-direction: column;
          background: rgba(60, 8, 8, 0.72);
          backdrop-filter: blur(20px);
        }

        .lg-header { margin-bottom: 36px; }
        .lg-header h2 {
          font-family: 'Montserrat', sans-serif;
          font-weight: 800;
          font-size: clamp(20px, 2.4vw, 28px);
          color: #fff;
          line-height: 1.3;
          margin-bottom: 6px;
        }
        .lg-header h2 .accent { color: #f04e3e; }
        .lg-header p { font-size: 13px; color: rgba(255,255,255,0.55); }
        .lg-header p a {
          color: #f0a500;
          text-decoration: none;
          font-weight: 600;
          cursor: pointer;
        }
        .lg-header p a:hover { text-decoration: underline; }

        .lg-error {
          background: rgba(192,57,43,0.2);
          border: 1px solid rgba(192,57,43,0.45);
          border-radius: 10px;
          color: #ff8a7a;
          font-size: 13px;
          padding: 10px 14px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
          animation: shake 0.35s ease;
        }
        @keyframes shake {
          0%,100% { transform:translateX(0); }
          25%      { transform:translateX(-5px); }
          75%      { transform:translateX(5px); }
        }
        .lg-error svg { width:16px; height:16px; stroke:#ff8a7a; fill:none; flex-shrink:0; }

        .lg-field { margin-bottom: 20px; }
        .lg-field-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 7px;
        }
        .lg-field label {
          font-size: 13px;
          font-weight: 600;
          color: rgba(255,255,255,0.8);
          letter-spacing: 0.2px;
        }
        .lg-show-btn {
          display: flex;
          align-items: center;
          gap: 5px;
          background: none;
          border: none;
          color: rgba(255,255,255,0.45);
          font-size: 12px;
          cursor: pointer;
          font-family: 'Open Sans', sans-serif;
          padding: 2px 4px;
          transition: color 0.2s;
        }
        .lg-show-btn:hover { color: #f0a500; }
        .lg-show-btn svg { width:15px; height:15px; stroke:currentColor; fill:none; }

        .lg-input {
          width: 100%;
          background: rgba(255,255,255,0.08);
          border: 1.5px solid rgba(255,255,255,0.12);
          border-radius: 12px;
          padding: 14px 16px;
          font-size: 14px;
          color: #fff;
          outline: none;
          font-family: 'Open Sans', sans-serif;
          transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
          caret-color: #f0a500;
        }
        .lg-input::placeholder { color: rgba(255,255,255,0.3); }
        .lg-input:focus {
          border-color: #f0a500;
          background: rgba(255,255,255,0.12);
          box-shadow: 0 0 0 3px rgba(240,165,0,0.2);
        }

        .lg-forgot { text-align: center; margin: 10px 0 24px; }
        .lg-forgot a {
          font-size: 13px;
          color: rgba(255,255,255,0.6);
          font-weight: 500;
          text-decoration: none;
          border-bottom: 1px solid rgba(255,255,255,0.3);
          padding-bottom: 1px;
          transition: color 0.2s, border-color 0.2s;
        }
        .lg-forgot a:hover { color: #f0a500; border-color: #f0a500; }

        .lg-submit {
          width: 100%;
          padding: 15px 20px;
          background: #1c1c1c;
          border: none;
          border-radius: 12px;
          color: #fff;
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          font-size: 15px;
          letter-spacing: 1.2px;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
          margin-bottom: 16px;
        }
        .lg-submit:hover:not(:disabled) {
          background: #c0392b;
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(192,57,43,0.4);
        }
        .lg-submit:active:not(:disabled) { transform: translateY(0); }
        .lg-submit:disabled { opacity: 0.5; cursor: not-allowed; }

        .lg-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 4px 0 20px;
          color: rgba(255,255,255,0.25);
          font-size: 12px;
        }
        .lg-divider::before, .lg-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,0.12);
        }

        .lg-terms {
          text-align: center;
          font-size: 11.5px;
          color: rgba(255,255,255,0.35);
          margin-top: auto;
          padding-top: 20px;
          line-height: 1.6;
        }
        .lg-terms a { color: rgba(255,255,255,0.5); text-decoration: underline; }
        .lg-terms a:hover { color: #f0a500; }

        /* ── RIGHT PANEL ── */
        .lg-right {
          flex: 1;
          background: rgba(20, 5, 5, 0.45);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px;
          gap: 20px;
          position: relative;
          overflow: hidden;
        }
        .lg-right::before {
          content: '';
          position: absolute;
          width: 380px; height: 380px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(240,100,40,0.22) 0%, transparent 70%);
          pointer-events: none;
        }

        /* ── LOGO — made bigger ── */
        .lg-right-logo {
          width: clamp(450px, 55vw, 800px); /* bigger */
          height: auto;
          object-fit: contain;
          filter: drop-shadow(0 0 50px rgba(240, 140, 40, 0.5)) drop-shadow(0 0 20px rgba(0, 0, 0, 0.7));
          transition: transform 0.4s ease, filter 0.4s ease;
          position: relative;
          z-index: 1;
          animation: floatLogo 4s ease-in-out infinite;
        }
        @keyframes floatLogo {
          0%,100% { transform: translateY(0); }
          50%     { transform: translateY(-10px); }
        }

        .lg-right-title {
          font-family: 'Montserrat', sans-serif;
          font-weight: 800;
          font-size: clamp(18px, 2vw, 24px);
          color: #fff;
          text-align: center;
          letter-spacing: 1px;
          position: relative;
          z-index: 1;
        }
        .lg-right-title span { color: #f04e3e; }

        .lg-right-sub {
          font-size: 13px;
          color: rgba(255,255,255,0.5);
          text-align: center;
          line-height: 1.6;
          max-width: 220px;
          position: relative;
          z-index: 1;
        }

        @media (max-width: 900px) {
          .lg-card { flex-direction: column; max-width: 440px; }
          .lg-left { flex: none; padding: 40px 28px; }
          .lg-right { flex: none; min-height: 240px; padding: 32px 20px; }
          .lg-right-logo { width: clamp(450px, 55vw, 800px); animation: none; }
        }
      `}</style>

      <div className="lg-root">
        <div className="lg-bg" />

        <button className="lg-back" onClick={() => navigate("/")}>
          <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Back
        </button>

        <div className="lg-card">

          {/* ── LEFT: Form ── */}
          <div className="lg-left">
            <div className="lg-header">
              <h2>
                WELCOME TO <span className="accent">ALERTANET</span>,<br/>
                Log in to your account
              </h2>
              <p style={{ marginTop: 8 }}>
                Admin access only.&nbsp;
                <a onClick={() => navigate("/")}>Go back to home</a>
              </p>
            </div>

            {errorMsg && (
              <div className="lg-error">
                <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="15" y1="9" x2="9" y2="15"/>
                  <line x1="9" y1="9" x2="15" y2="15"/>
                </svg>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleLogin}>
              <div className="lg-field">
                <div className="lg-field-header">
                  <label htmlFor="lg-username">Username</label>
                </div>
                <input
                  type="text"
                  id="lg-username"
                  className="lg-input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  autoComplete="username"
                  required
                />
              </div>

              <div className="lg-field">
                <div className="lg-field-header">
                  <label htmlFor="lg-password">Password</label>
                  <button
                    type="button"
                    className="lg-show-btn"
                    onClick={() => setShowPassword(p => !p)}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
                        <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  id="lg-password"
                  className="lg-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="lg-forgot">
                Forgot password?&nbsp;<a href="#">Click Here.</a>
              </div>

              <button type="submit" className="lg-submit" disabled={loading}>
                {loading ? "Authenticating…" : "LOG IN"}
              </button>
            </form>

            <div className="lg-terms">
              By logging in, you agree to the{" "}
              <a href="#">Terms of use</a> and <a href="#">Privacy Policy.</a>
            </div>
          </div>

          {/* ── RIGHT: Logo panel ── */}
          <div className="lg-right">
            <img src={logo} alt="AlertaNet Logo" className="lg-right-logo" />
            <div className="lg-right-title">
              ALERT<span>A</span>NET
            </div>
            <p className="lg-right-sub">
              Your Community,<br/>Connected and Protected.
            </p>
          </div>

        </div>
      </div>
    </>
  );
};

export default Login;