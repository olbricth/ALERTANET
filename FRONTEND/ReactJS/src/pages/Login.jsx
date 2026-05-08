import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import logo from "../images/alertanet.png";
import { useTheme } from "../context/ThemeContext";

const Login = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();

  useEffect(() => {
    if (localStorage.getItem("token")) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      // Store the access token and redirect
      localStorage.setItem("token", tokenResponse.access_token);
      navigate("/dashboard");
    },
    onError: () => {
      alert("Google Sign-In failed. Please try again.");
    },
  });

  const isDark = theme.loginLeft === "#1e293b" || theme.loginLeft === "#1a1a2e" || theme.loginLeft.startsWith("#0");
  const labelColor = isDark ? theme.text : "#2b2b2b";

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
          justify-content: center;
          gap: 24px;
        }
        .ln-left h2 {
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          font-size: 22px;
          line-height: 1.4;
          color: ${labelColor};
          text-align: left;
        }
        .ln-left h2 span { color: ${theme.accent}; }
        .ln-sub {
          font-size: 13px;
          color: ${theme.textMuted};
        }
        .ln-google-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          background: #fff;
          border: 1.5px solid #dadce0;
          border-radius: 12px;
          padding: 14px 20px;
          font-family: 'Montserrat', sans-serif;
          font-size: 15px;
          font-weight: 600;
          color: #3c4043;
          cursor: pointer;
          transition: box-shadow 0.2s, background 0.2s;
          width: 100%;
        }
        .ln-google-btn:hover {
          box-shadow: 0 2px 12px rgba(0,0,0,0.15);
          background: #f8f8f8;
        }
        .ln-google-btn svg { width: 22px; height: 22px; flex-shrink: 0; }
        .ln-terms {
          text-align: center;
          font-size: 11px;
          color: ${theme.textMuted};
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
                Sign in to continue
              </h2>
              <p className="ln-sub">Use your Google account to access the dashboard.</p>

              <button className="ln-google-btn" onClick={() => handleGoogleLogin()}>
                <svg viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                  <path fill="none" d="M0 0h48v48H0z"/>
                </svg>
                Sign in with Google
              </button>

              <div className="ln-terms">
                By signing in, you agree to the{" "}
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
