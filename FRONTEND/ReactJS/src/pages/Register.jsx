import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import logo from "../images/alertanet.png";
import { API_URL } from "../config";

const Register = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(true); // PHP default shows "Hide" (visible)
  const [message, setMessage] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [validations, setValidations] = useState({
    length: false,
    case: false,
    number: false,
    symbol: false,
  });

  useEffect(() => {
    setValidations({
      length: password.length >= 8,
      case: /[a-z]/.test(password) && /[A-Z]/.test(password),
      number: /[0-9]/.test(password),
      symbol: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
    });
  }, [password]);

  const handleRegister = async (e) => {
    e.preventDefault();

    // Client-side validation matching PHP
    if (!username.trim() || !password) {
      setMessage({ text: "All fields are required.", type: "error" });
      return;
    }
    if (password.length < 8) {
      setMessage({ text: "Password must be at least 8 characters.", type: "error" });
      return;
    }

    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      const response = await axios.post(`${API_URL}/api/auth/register`, {
        username: username,
        password: password,
        role: "USER",
      });

      setMessage({ text: response.data.message, type: "success" });

      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      const errorText =
        err.response?.data?.message || "Registration failed. Username might be taken.";
      setMessage({ text: errorText, type: "error" });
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

        .an-body {
          background: #710d0d;
          font-family: 'Open Sans', sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          min-height: 100vh;
        }

        .an-outer {
          width: 100%;
          max-width: 1150px;
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 30px 20px;
          position: relative;
        }

        .an-red-bg {
          position: absolute;
          left: 0; top: 0; bottom: 0;
          width: 54%;
          background: #710d0d;
          border-radius: 0 40px 40px 0;
          z-index: 0;
        }

        .an-card {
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

        .an-left {
          width: 57%;
          background: #fbe7e7;
          padding: 48px 50px 42px 50px;
          display: flex;
          flex-direction: column;
        }

        .an-left h2 {
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          font-size: 22px;
          line-height: 1.4;
          color: #1e1e1e;
          text-align: left;
          margin-bottom: 32px;
          letter-spacing: -0.2px;
        }

        .an-left h2 span { color: #c93d2b; }

        .an-input-group { margin-bottom: 20px; }

        .an-input-group label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #2b2b2b;
          margin-bottom: 6px;
        }

        .an-input {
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

        .an-input:focus {
          border-color: #c0392b;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(192,57,43,0.15);
        }

        .an-pw-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 6px;
        }

        .an-toggle-btn {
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

        .an-toggle-btn:hover { color: #a13124; }

        .an-toggle-btn svg {
          width: 16px;
          height: 16px;
          stroke: currentColor;
          fill: none;
        }

        .an-pw-input { padding-right: 16px; }

        .an-hint-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px 18px;
          margin-top: 14px;
          margin-bottom: 8px;
        }

        .an-hint {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 12px;
          color: #7a7a7a;
          transition: 0.2s;
        }

        .an-hint-dot {
          display: inline-block;
          width: 7px;
          height: 7px;
          background: #7a7a7a;
          border-radius: 50%;
          flex-shrink: 0;
          transition: background 0.2s;
        }

        .an-hint.valid { color: #2b7a4b; animation: an-glow 0.8s ease-in-out infinite alternate; }
        .an-hint.valid .an-hint-dot { background: #2b7a4b; }

        @keyframes an-glow {
          0% { text-shadow: 0 0 2px #2b7a4b; }
          100% { text-shadow: 0 0 12px #2b7a4b; }
        }

        .an-submit-btn {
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
          margin-bottom: 18px;
        }

        .an-submit-btn:hover:not(:disabled) { background: #971f13; }
        .an-submit-btn:disabled { opacity: 0.5; cursor: wait; }

        .an-already {
          text-align: center;
          margin: 0 0 18px;
        }

        .an-already a {
          font-size: 13px;
          color: #1f1f1f;
          font-weight: 600;
          text-decoration: none;
          border-bottom: 1px solid #202020;
          padding-bottom: 1px;
        }

        .an-already a:hover { color: #b33a2b; border-color: #b33a2b; }

        .an-terms {
          text-align: center;
          font-size: 11px;
          color: #7f7f7f;
        }

        .an-terms a { color: #505050; text-decoration: underline; }
        .an-terms a:hover { color: #b33a2b; }

        .an-banner {
          font-size: 13px;
          padding: 8px 14px;
          border-radius: 30px;
          margin-bottom: 16px;
          text-align: center;
        }

        .an-banner.error {
          background: #fce4e4;
          color: #ab1f1f;
          border: 1px solid #f0b4b4;
        }

        .an-banner.success {
          background: #e4fce8;
          color: #1f6b35;
          border: 1px solid #b4f0c2;
        }

        .an-right {
          width: 43%;
          background: #2f0d0d;
        }

        .an-right img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        @media (max-width: 750px) {
          .an-card { flex-direction: column; }
          .an-left { width: 100%; }
          .an-right { width: 100%; height: 250px; }
          .an-red-bg { display: none; }
        }
      `}</style>

      <div className="an-body">
        <div className="an-outer">
          <div className="an-red-bg" />
          <div className="an-card">

            {/* Left Panel */}
            <div className="an-left">
              <h2>
                CREATE YOUR <span>ALERTANET</span><br />
                Account
              </h2>

              {message.text && (
                <div className={`an-banner ${message.type}`}>
                  {message.text}
                </div>
              )}

              <form onSubmit={handleRegister}>

                {/* Username */}
                <div className="an-input-group">
                  <label htmlFor="username">Username</label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    className="an-input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>

                {/* Password */}
                <div className="an-input-group">
                  <div className="an-pw-header">
                    <label htmlFor="password">Password</label>
                    <button type="button" className="an-toggle-btn" onClick={togglePass}>
                      {showPassword ? (
                        /* Eye-off icon (currently visible → click to hide) */
                        <svg viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      ) : (
                        /* Eye icon (currently hidden → click to show) */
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
                    className="an-input an-pw-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />

                  {/* Hint Grid */}
                  <div className="an-hint-grid">
                    <HintItem id="hint-length" text="Use 8 or more characters" isValid={validations.length} />
                    <HintItem id="hint-case"   text="Use upper and lower case letters (e.g. Aa)" isValid={validations.case} />
                    <HintItem id="hint-number" text="Use a number (e.g. 1234)" isValid={validations.number} />
                    <HintItem id="hint-symbol" text="Use a symbol (e.g. !@#$)" isValid={validations.symbol} />
                  </div>
                </div>

                <button
                  type="submit"
                  className="an-submit-btn"
                  disabled={loading}
                >
                  {loading ? "Creating Account…" : "Register"}
                </button>
              </form>

              <div className="an-already">
                Already have an account? <Link to="/login">Click Here.</Link>
              </div>

              <div className="an-terms">
                By registering, you agree to the{" "}
                <a href="#">Terms of use</a> and <a href="#">Privacy Policy.</a>
              </div>
            </div>

            {/* Right Panel */}
            <div className="an-right">
              <img src={logo} alt="AlertaNet – City Network Shield" />
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

const HintItem = ({ id, text, isValid }) => (
  <div id={id} className={`an-hint${isValid ? " valid" : ""}`}>
    <span className="an-hint-dot" />
    {text}
  </div>
);

export default Register;