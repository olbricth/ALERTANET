import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../images/alertanet.png";
import { useTheme } from "../context/ThemeContext";

// Hardcoded super admin credentials
const ADMIN_USERNAME = "superadmin";
const ADMIN_PASSWORD = "Admin@1234";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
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
        // Create a simple token payload for the dashboard to read
        const payload = btoa(JSON.stringify({ sub: ADMIN_USERNAME, role: "SUPER_ADMIN" }));
        const fakeToken = `header.${payload}.signature`;
        localStorage.setItem("token", fakeToken);
        navigate("/dashboard");
      } else {
        setErrorMsg("Invalid username or password.");
      }
      setLoading(false);
    }, 400);
  };

  const isDark = theme.loginLeft === "#1e293b" || theme.loginLeft === "#1a1a2e" || theme.loginLeft.startsWith("#0");
  const labelColor = isDark ? theme.text : "#2b2b2b";
  const inputBg = isDark ? "rgba(255,255,255,0.07)" : "#f2f2f2";
  const inputColor = isDark ? theme.text : "#222";
  const inputBorder = isDark ? "rgba(255,255,255,0.12)" : "transparent";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }

        .ln-body {
          background: ${theme.loginBg};
          font-family: 'Open Sans', sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          min-height: 100vh;
        }
        .ln-outer {
          width: 100%;
          max-width: 1150px;
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 30px 20px;
          position: relative;
        }
        .ln-red-bg {
          position: absolute;
          left: 0; top: 0; bottom: 0;
          width: 54%;
          background: ${theme.loginBg};
          border-radius: 0 40px 40px 0;
          z-index: 0;
        }
        .ln-card {
          position: relative;
          z-index: 2;
          display: flex;
          width: 100%;
          max-width: 1040px;
          background: ${theme.loginCard};
          border-radius: 28px;
          overflow: hidden;
          box-shadow: 0 25px 45px -10px rgba(0,0,0,0.6);
        }
        .ln-left {
          width: 57%;
          background: ${theme.loginLeft};
          padding: 48px 50px 42px 50px;
          display: flex;
          flex-direction: column;
        }
        .ln-left h2 {
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          font-size: 22px;
          line-height: 1.4;
          color: ${labelColor};
          text-align: left;
          margin-bottom: 32px;
        }
        .ln-left h2 span { color: ${theme.accent}; }
        .ln-input-group { margin-bottom: 20px; }
        .ln-input-group label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: ${labelColor};
          margin-bottom: 6px;
        }
        .ln-input {
          width: 100%;
          background: ${inputBg};
          border: 1.5px solid ${inputBorder};
          border-radius: 12px;
          padding: 14px 16px;
          font-size: 14px;
          outline: none;
          transition: 0.15s;
          font-family: 'Open Sans', sans-serif;
          color: ${inputColor};
        }
        .ln-input:focus {
          border-color: ${theme.accent};
          background: ${isDark ? "rgba(255,255,255,0.1)" : "#fff"};
          box-shadow: 0 0 0 3px ${theme.accent}33;
        }
        .ln-pw-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 6px;
        }
        .ln-toggle-btn {
          background: none;
          border: none;
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          color: ${theme.textMuted};
          cursor: pointer;
          font-family: 'Open Sans', sans-serif;
          padding: 2px 5px;
          transition: color 0.2s;
        }
        .ln-toggle-btn:hover { color: ${theme.accent}; }
        .ln-toggle-btn svg { width: 16px; height: 16px; stroke: currentColor; fill: none; }
        .ln-forgot-row {
          text-align: center;
          margin: 12px 0 22px;
        }
        .ln-forgot-row a {
          font-size: 13px;
          color: ${labelColor};
          font-weight: 600;
          text-decoration: none;
          border-bottom: 1px solid ${labelColor};
          padding-bottom: 1px;
        }
        .ln-forgot-row a:hover { color: ${theme.accent}; border-color: ${theme.accent}; }
        .ln-submit-btn {
          background: #1c1c1c;
          border: none;
          width: 100%;
          padding: 16px 20px;
          border-radius: 12px;
          color: white;
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          font-size: 16px;
          letter-spacing: 1.2px;
          cursor: pointer;
          transition: background 0.2s;
          margin-bottom: 14px;
        }
        .ln-submit-btn:hover:not(:disabled) { background: ${theme.accent}; }
        .ln-submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .ln-banner {
          background: rgba(192,57,43,0.1);
          color: #c0392b;
          font-size: 13px;
          padding: 8px 14px;
          border-radius: 30px;
          margin-bottom: 16px;
          text-align: center;
          border: 1px solid rgba(192,57,43,0.3);
        }
        .ln-terms {
          text-align: center;
          font-size: 11px;
          color: ${theme.textMuted};
          margin-top: auto;
          padding-top: 16px;
        }
        .ln-terms a { color: ${theme.textMuted}; text-decoration: underline; }
        .ln-terms a:hover { color: ${theme.accent}; }
        .ln-right {
          width: 43%;
          background: ${theme.loginRight};
        }
        .ln-right img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        @media (max-width: 750px) {
          .ln-card { flex-direction: column; }
          .ln-left { width: 100%; }
          .ln-right { width: 100%; height: 220px; }
          .ln-red-bg { display: none; }
        }
      `}</style>

      <div className="ln-body">
        <div className="ln-outer">
          <div className="ln-red-bg" />
          <div className="ln-card">
            <div className="ln-left">
              <h2>
                WELCOME TO <span>ALERTANET</span>,<br />
                Log in to your account
              </h2>

              {errorMsg && <div className="ln-banner">{errorMsg}</div>}

              <form onSubmit={handleLogin}>
                <div className="ln-input-group">
                  <label htmlFor="username">Username</label>
                  <input
                    type="text"
                    id="username"
                    className="ln-input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>

                <div className="ln-input-group">
                  <div className="ln-pw-header">
                    <label htmlFor="password">Password</label>
                    <button type="button" className="ln-toggle-btn" onClick={() => setShowPassword(p => !p)}>
                      {showPassword ? (
                        <svg viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                      <span>{showPassword ? "Hide" : "Show"}</span>
                    </button>
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    className="ln-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>

                <div className="ln-forgot-row">
                  Forgot password? <a href="#">Click Here.</a>
                </div>

                <button type="submit" className="ln-submit-btn" disabled={loading}>
                  {loading ? "Authenticating…" : "Log In"}
                </button>
              </form>

              <div className="ln-terms">
                By logging in, you agree to the{" "}
                <a href="#">Terms of use</a> and <a href="#">Privacy Policy.</a>
              </div>
            </div>

            <div className="ln-right">
              <img src={logo} alt="AlertaNet" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
