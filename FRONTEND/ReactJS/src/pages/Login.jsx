import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import logo from "../images/alertanet.png";

import { API_URL } from "../config";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(true); // PHP default shows "Hide" (visible)
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Redirect to dashboard if already logged in
  useEffect(() => {
    if (localStorage.getItem("token")) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const [validations, setValidations] = useState({
    length: false,
    case: false,
    number: false,
  });

  useEffect(() => {
    setValidations({
      length: password.length >= 8,
      case: /[a-z]/.test(password) && /[A-Z]/.test(password),
      number: /[0-9]/.test(password),
    });
  }, [password]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, {
        username,
        password,
      });

      const { token, message } = response.data;

      if (token) {
        localStorage.setItem("token", token);
        setTimeout(() => {
          navigate("/dashboard");
        }, 100);
      } else {
        setErrorMsg(message || "Login successful but no token received.");
      }
    } catch (err) {
      const serverMessage =
        err.response?.data?.message || "Invalid Username or Password";
      setErrorMsg(serverMessage);
    } finally {
      setLoading(false);
    }
  };

  const togglePass = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }

        .ln-body {
          background: #710d0d;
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
          background: #710d0d;
          border-radius: 0 40px 40px 0;
          z-index: 0;
        }

        .ln-card {
          position: relative;
          z-index: 2;
          display: flex;
          width: 100%;
          max-width: 1040px;
          background: #fce9e9;
          border-radius: 28px;
          overflow: hidden;
          box-shadow: 0 25px 45px -10px rgba(0,0,0,0.6);
        }

        .ln-left {
          width: 57%;
          background: #fbe7e7;
          padding: 48px 50px 42px 50px;
          display: flex;
          flex-direction: column;
        }

        .ln-left h2 {
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          font-size: 22px;
          line-height: 1.4;
          color: #1e1e1e;
          text-align: left;
          margin-bottom: 32px;
        }

        .ln-left h2 span { color: #c93d2b; }

        .ln-input-group { margin-bottom: 20px; }

        .ln-input-group label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #2b2b2b;
          margin-bottom: 6px;
        }

        .ln-input {
          width: 100%;
          background: #f2f2f2;
          border: 1.5px solid transparent;
          border-radius: 12px;
          padding: 14px 16px;
          font-size: 14px;
          outline: none;
          transition: 0.15s;
          font-family: 'Open Sans', sans-serif;
        }

        .ln-input:focus {
          border-color: #c0392b;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(192,57,43,0.15);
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
          color: #4d4d4d;
          cursor: pointer;
          font-family: 'Open Sans', sans-serif;
          padding: 2px 5px;
          transition: color 0.2s;
        }

        .ln-toggle-btn:hover { color: #a13124; }

        .ln-toggle-btn svg {
          width: 16px;
          height: 16px;
          stroke: currentColor;
          fill: none;
        }

        .ln-hint-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px 18px;
          margin-top: 14px;
          margin-bottom: 8px;
        }

        .ln-hint {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 12px;
          color: #7a7a7a;
          transition: 0.2s;
        }

        .ln-hint-dot {
          display: inline-block;
          width: 7px;
          height: 7px;
          background: #7a7a7a;
          border-radius: 50%;
          flex-shrink: 0;
          transition: background 0.2s;
        }

        .ln-hint.valid { color: #2b7a4b; animation: ln-glow 0.8s ease-in-out infinite alternate; }
        .ln-hint.valid .ln-hint-dot { background: #2b7a4b; }

        @keyframes ln-glow {
          0% { text-shadow: 0 0 2px #2b7a4b; }
          100% { text-shadow: 0 0 12px #2b7a4b; }
        }

        .ln-forgot-row {
          text-align: center;
          margin: 12px 0 22px;
        }

        .ln-forgot-row a {
          font-size: 13px;
          color: #1f1f1f;
          font-weight: 600;
          text-decoration: none;
          border-bottom: 1px solid #202020;
          padding-bottom: 1px;
        }

        .ln-forgot-row a:hover { color: #b33a2b; border-color: #b33a2b; }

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

        .ln-submit-btn:hover:not(:disabled) { background: #971f13; }
        .ln-submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .ln-register-row {
          text-align: center;
          margin-bottom: 14px;
        }

        .ln-register-row a {
          font-size: 13px;
          color: #1f1f1f;
          font-weight: 600;
          text-decoration: none;
          border-bottom: 1px solid #202020;
          padding-bottom: 1px;
        }

        .ln-register-row a:hover { color: #b33a2b; }

        .ln-terms {
          text-align: center;
          font-size: 11px;
          color: #7f7f7f;
        }

        .ln-terms a { color: #505050; text-decoration: underline; }
        .ln-terms a:hover { color: #b33a2b; }

        .ln-banner {
          background: #fce4e4;
          color: #ab1f1f;
          font-size: 13px;
          padding: 8px 14px;
          border-radius: 30px;
          margin-bottom: 16px;
          text-align: center;
          border: 1px solid #f0b4b4;
        }

        .ln-right {
          width: 43%;
          background: #2f0d0d;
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

            {/* Left Panel */}
            <div className="ln-left">
              <h2>
                WELCOME TO <span>ALERTANET</span>,<br />
                Log in to your account
              </h2>

              {errorMsg && (
                <div className="ln-banner">{errorMsg}</div>
              )}

              <form onSubmit={handleLogin}>

                {/* Username */}
                <div className="ln-input-group">
                  <label htmlFor="username">Username</label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    className="ln-input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>

                {/* Password */}
                <div className="ln-input-group">
                  <div className="ln-pw-header">
                    <label htmlFor="password">Password</label>
                    <button type="button" className="ln-toggle-btn" onClick={togglePass}>
                      {showPassword ? (
                        /* Eye-off (currently visible → click to hide) */
                        <svg viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      ) : (
                        /* Eye (currently hidden → click to show) */
                        <svg viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                      <span>{showPassword ? "Hide" : "Show"}</span>
                    </button>
                  </div>

                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    className="ln-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  {/* Hint Grid */}
                  <div className="ln-hint-grid">
                    <HintItem text="Use 8 or more characters" isValid={validations.length} />
                    <HintItem text="Use upper and lower case letters (e.g. Aa)" isValid={validations.case} />
                    <HintItem text="Use a number (e.g. 1234)" isValid={validations.number} />
                  </div>
                </div>

                {/* Forgot Password */}
                <div className="ln-forgot-row">
                  Forgot password? <a href="#">Click Here.</a>
                </div>

                <button
                  type="submit"
                  className="ln-submit-btn"
                  disabled={loading}
                >
                  {loading ? "Authenticating…" : "Log In"}
                </button>
              </form>

              <div className="ln-register-row">
                Don't have an account?{" "}
                <Link to="/register">Register Here.</Link>
              </div>

              <div className="ln-terms">
                By logging in, you agree to the{" "}
                <a href="#">Terms of use</a> and <a href="#">Privacy Policy.</a>
              </div>
            </div>

            {/* Right Panel */}
            <div className="ln-right">
              <img src={logo} alt="AlertaNet" />
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

const HintItem = ({ text, isValid }) => (
  <div className={`ln-hint${isValid ? " valid" : ""}`}>
    <span className="ln-hint-dot" />
    {text}
  </div>
);

export default Login;