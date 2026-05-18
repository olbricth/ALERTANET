import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import logo from "../images/logoimage.png";
import background from "../images/background.png";
import {
  findAdmin,
  validateLogin,
  mintToken,
  generateResetCode,
  verifyResetCode,
  clearResetCode,
  updateAdmin,
} from "../utils/authStore";

// ─── Forgot-password wizard steps ─────────────────────────
const STEP = { LOGIN: "login", ENTER_USER: "enter_user", SHOW_CODE: "show_code", NEW_PASS: "new_pass", DONE: "done" };

const Login = () => {
  const navigate = useNavigate();

  // ── Login state ──────────────────────────────────────────
  const [username,     setUsername]     = useState("");
  const [password,     setPassword]     = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg,     setErrorMsg]     = useState("");
  const [loading,      setLoading]      = useState(false);
  const [fieldErrors,  setFieldErrors]  = useState({ username: false, password: false });

  // ── Forgot-password state ────────────────────────────────
  const [step,         setStep]         = useState(STEP.LOGIN);
  const [fpUser,       setFpUser]       = useState("");
  const [fpCode,       setFpCode]       = useState("");
  const [fpCodeInput,  setFpCodeInput]  = useState("");
  const [fpNewPass,    setFpNewPass]    = useState("");
  const [fpConfirm,    setFpConfirm]    = useState("");
  const [fpShowNew,    setFpShowNew]    = useState(false);
  const [fpError,      setFpError]      = useState("");
  const [fpInfo,       setFpInfo]       = useState("");

  useEffect(() => {
    if (localStorage.getItem("token")) navigate("/dashboard", { replace: true });
  }, [navigate]);

  // ── Google login ─────────────────────────────────────────
  const handleGoogleLogin = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      // Fetch user info from Google
      fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
      })
        .then((res) => res.json())
        .then((userInfo) => {
          // Store a token and user info, then redirect
          const fakeToken = btoa(JSON.stringify({ sub: userInfo.sub, email: userInfo.email, name: userInfo.name, picture: userInfo.picture, provider: "google" }));
          localStorage.setItem("token", fakeToken);
          localStorage.setItem("googleUser", JSON.stringify({ name: userInfo.name, email: userInfo.email, picture: userInfo.picture }));
          navigate("/dashboard");
        })
        .catch(() => setErrorMsg("Google login failed. Please try again."));
    },
    onError: () => setErrorMsg("Google login was cancelled or failed."),
  });

  // ── Login submit ─────────────────────────────────────────
  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    const errors = { username: !username.trim(), password: !password.trim() };
    setFieldErrors(errors);
    if (errors.username || errors.password) {
      setErrorMsg("Please fill in all fields.");
      setLoading(false);
      return;
    }

    setTimeout(() => {
      const admin = validateLogin(username.trim(), password);
      if (admin) {
        localStorage.setItem("token", mintToken(admin));
        navigate("/dashboard");
      } else {
        setErrorMsg("Invalid username or password.");
        setFieldErrors({ username: true, password: true });
      }
      setLoading(false);
    }, 350);
  };

  // ── Forgot step 1: look up username ─────────────────────
  const handleFpLookup = (e) => {
    e.preventDefault();
    setFpError("");
    const admin = findAdmin(fpUser.trim());
    if (!admin) { setFpError("No admin account found with that username."); return; }
    const code = generateResetCode(fpUser.trim());
    setFpCode(code);
    setFpInfo(`A reset code has been generated for ${admin.email}`);
    setStep(STEP.SHOW_CODE);
  };

  // ── Forgot step 2: verify code ───────────────────────────
  const handleFpVerify = (e) => {
    e.preventDefault();
    setFpError("");
    if (!verifyResetCode(fpUser.trim(), fpCodeInput.trim())) {
      setFpError("Incorrect or expired code. Please try again.");
      return;
    }
    setStep(STEP.NEW_PASS);
  };

  // ── Forgot step 3: set new password ─────────────────────
  const handleFpReset = (e) => {
    e.preventDefault();
    setFpError("");
    if (fpNewPass.length < 8)    { setFpError("Password must be at least 8 characters."); return; }
    if (fpNewPass !== fpConfirm) { setFpError("Passwords do not match."); return; }
    const result = updateAdmin(fpUser.trim(), { password: fpNewPass });
    if (!result.ok) { setFpError(result.error); return; }
    clearResetCode(fpUser.trim());
    setStep(STEP.DONE);
  };

  const resetForgot = () => {
    setStep(STEP.LOGIN); setFpUser(""); setFpCode(""); setFpCodeInput("");
    setFpNewPass(""); setFpConfirm(""); setFpError(""); setFpInfo("");
  };

  // ── Shared styles ────────────────────────────────────────
  const sharedInputStyle = {
    width: "100%", background: "rgba(255,255,255,0.08)",
    border: "1.5px solid rgba(255,255,255,0.12)", borderRadius: "12px",
    padding: "13px 16px", fontSize: "14px", color: "#fff", outline: "none",
    fontFamily: "'Open Sans',sans-serif", transition: "border-color 0.2s,background 0.2s,box-shadow 0.2s",
    caretColor: "#f0a500",
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800;900&family=Open+Sans:wght@400;500;600&display=swap');
        *,*::before,*::after{margin:0;padding:0;box-sizing:border-box;}

        .lg-root{min-height:100vh;width:100%;font-family:'Open Sans',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;padding:20px;}
        .lg-bg{position:fixed;inset:0;z-index:0;background-image:url('${background}');background-size:cover;background-position:center;}
        .lg-bg::after{content:'';position:absolute;inset:0;background:rgba(90,20,10,0.6);}
        .lg-back{position:fixed;top:18px;left:22px;z-index:50;display:flex;align-items:center;gap:7px;background:rgba(255,255,255,0.1);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.18);border-radius:20px;padding:8px 16px;color:rgba(255,255,255,0.9);font-size:13px;font-family:'Open Sans',sans-serif;cursor:pointer;transition:background 0.2s,border-color 0.2s;text-decoration:none;}
        .lg-back:hover{background:rgba(255,255,255,0.18);border-color:rgba(255,255,255,0.4);color:#fff;}
        .lg-back svg{width:14px;height:14px;stroke:currentColor;fill:none;}
        .lg-card{position:relative;z-index:1;width:100%;max-width:980px;display:flex;background:rgba(255,255,255,0.06);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1px solid rgba(255,255,255,0.14);border-radius:28px;overflow:hidden;box-shadow:0 30px 60px rgba(0,0,0,0.55);animation:cardIn 0.5s ease both;}
        @keyframes cardIn{from{opacity:0;transform:translateY(20px) scale(0.98);}to{opacity:1;transform:translateY(0) scale(1);}}
        .lg-left{flex:0 0 56%;padding:52px 50px;display:flex;flex-direction:column;background:rgba(60,8,8,0.72);backdrop-filter:blur(20px);}
        .lg-header{margin-bottom:32px;}
        .lg-header h2{font-family:'Montserrat',sans-serif;font-weight:800;font-size:clamp(20px,2.4vw,28px);color:#fff;line-height:1.3;margin-bottom:6px;}
        .lg-header h2 .accent{color:#f04e3e;}
        .lg-header p{font-size:13px;color:rgba(255,255,255,0.55);}
        .lg-header p a{color:#f0a500;text-decoration:none;font-weight:600;cursor:pointer;}
        .lg-header p a:hover{text-decoration:underline;}

        .lg-error{background:rgba(192,57,43,0.2);border:1px solid rgba(192,57,43,0.45);border-radius:10px;color:#ff8a7a;font-size:13px;padding:10px 14px;margin-bottom:18px;display:flex;align-items:center;gap:8px;animation:shake 0.35s ease;}
        .lg-success{background:rgba(39,174,96,0.18);border:1px solid rgba(39,174,96,0.4);border-radius:10px;color:#6effa8;font-size:13px;padding:10px 14px;margin-bottom:18px;}
        @keyframes shake{0%,100%{transform:translateX(0);}25%{transform:translateX(-5px);}75%{transform:translateX(5px);}}

        .lg-field{margin-bottom:18px;}
        .lg-field label{display:block;font-size:13px;font-weight:600;color:rgba(255,255,255,0.8);margin-bottom:7px;}
        .lg-field-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;}
        .lg-show-btn{display:flex;align-items:center;gap:5px;background:none;border:none;color:rgba(255,255,255,0.45);font-size:12px;cursor:pointer;font-family:'Open Sans',sans-serif;padding:2px 4px;transition:color 0.2s;}
        .lg-show-btn:hover{color:#f0a500;}
        .lg-show-btn svg{width:15px;height:15px;stroke:currentColor;fill:none;}
        .lg-input{width:100%;background:rgba(255,255,255,0.08);border:1.5px solid rgba(255,255,255,0.12);border-radius:12px;padding:14px 16px;font-size:14px;color:#fff;outline:none;font-family:'Open Sans',sans-serif;transition:border-color 0.2s,background 0.2s,box-shadow 0.2s;caret-color:#f0a500;}
        .lg-input::placeholder{color:rgba(255,255,255,0.3);}
        .lg-input:focus{border-color:#f0a500;background:rgba(255,255,255,0.12);box-shadow:0 0 0 3px rgba(240,165,0,0.2);}
        .lg-input.lg-input-error{border-color:#c0392b;background:rgba(192,57,43,0.1);box-shadow:0 0 0 3px rgba(192,57,43,0.2);}
        .lg-input.lg-input-error:focus{border-color:#e74c3c;box-shadow:0 0 0 3px rgba(231,76,60,0.25);}

        .lg-forgot{text-align:center;margin:8px 0 22px;}
        .lg-forgot button{background:none;border:none;font-size:13px;color:rgba(255,255,255,0.6);font-weight:500;text-decoration:none;border-bottom:1px solid rgba(255,255,255,0.3);padding-bottom:1px;transition:color 0.2s,border-color 0.2s;cursor:pointer;font-family:'Open Sans',sans-serif;}
        .lg-forgot button:hover{color:#f0a500;border-color:#f0a500;}

        .lg-submit{width:100%;padding:15px 20px;background:#1c1c1c;border:none;border-radius:12px;color:#fff;font-family:'Montserrat',sans-serif;font-weight:700;font-size:15px;letter-spacing:1.2px;cursor:pointer;transition:background 0.2s,transform 0.15s,box-shadow 0.2s;margin-bottom:14px;}
        .lg-submit:hover:not(:disabled){background:#c0392b;transform:translateY(-1px);box-shadow:0 6px 20px rgba(192,57,43,0.4);}
        .lg-submit:disabled{opacity:0.5;cursor:not-allowed;}

        .lg-divider{display:flex;align-items:center;gap:12px;margin:4px 0 14px;}
        .lg-divider-line{flex:1;height:1px;background:rgba(255,255,255,0.12);}
        .lg-divider-text{font-size:11.5px;color:rgba(255,255,255,0.35);white-space:nowrap;font-family:'Open Sans',sans-serif;}
        .lg-google-btn{width:100%;padding:13px 20px;background:rgba(255,255,255,0.95);border:none;border-radius:12px;color:#1c1c1c;font-family:'Open Sans',sans-serif;font-weight:600;font-size:14px;cursor:pointer;transition:background 0.2s,transform 0.15s,box-shadow 0.2s;margin-bottom:14px;display:flex;align-items:center;justify-content:center;gap:10px;}
        .lg-google-btn:hover{background:#fff;transform:translateY(-1px);box-shadow:0 6px 20px rgba(0,0,0,0.25);}
        .lg-google-btn svg{width:20px;height:20px;flex-shrink:0;}

        .lg-terms{text-align:center;font-size:11.5px;color:rgba(255,255,255,0.35);margin-top:auto;padding-top:18px;line-height:1.6;}
        .lg-terms a{color:rgba(255,255,255,0.5);text-decoration:underline;}
        .lg-terms a:hover{color:#f0a500;}

        /* Forgot-password panel */
        .fp-back-btn{background:none;border:none;color:rgba(255,255,255,0.5);font-size:12px;cursor:pointer;font-family:'Open Sans',sans-serif;display:flex;align-items:center;gap:5px;margin-bottom:20px;padding:0;transition:color 0.2s;}
        .fp-back-btn:hover{color:#f0a500;}
        .fp-back-btn svg{width:13px;height:13px;stroke:currentColor;fill:none;}
        .fp-title{font-family:'Montserrat',sans-serif;font-weight:800;font-size:22px;color:#fff;margin-bottom:6px;}
        .fp-sub{font-size:12.5px;color:rgba(255,255,255,0.5);margin-bottom:26px;line-height:1.55;}

        /* Code display box */
        .fp-code-box{background:rgba(240,165,0,0.12);border:1.5px solid rgba(240,165,0,0.4);border-radius:14px;padding:18px 20px;margin-bottom:22px;text-align:center;}
        .fp-code-label{font-size:11px;color:rgba(255,255,255,0.5);text-transform:uppercase;letter-spacing:1.2px;margin-bottom:8px;font-family:'Montserrat',sans-serif;}
        .fp-code-value{font-family:'Montserrat',sans-serif;font-size:34px;font-weight:800;color:#f0a500;letter-spacing:8px;}
        .fp-code-note{font-size:11px;color:rgba(255,255,255,0.4);margin-top:8px;}

        /* Password strength hints */
        .fp-hints{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;margin-top:10px;margin-bottom:6px;}
        .fp-hint{display:flex;align-items:center;gap:6px;font-size:11.5px;color:rgba(255,255,255,0.4);transition:color 0.2s;}
        .fp-hint.ok{color:#6effa8;}
        .fp-hint-dot{width:6px;height:6px;border-radius:50%;background:currentColor;flex-shrink:0;}

        /* Done state */
        .fp-done{text-align:center;padding:20px 0;}
        .fp-done-icon{font-size:52px;margin-bottom:14px;}
        .fp-done-title{font-family:'Montserrat',sans-serif;font-size:22px;font-weight:800;color:#6effa8;margin-bottom:8px;}
        .fp-done-sub{font-size:13px;color:rgba(255,255,255,0.55);margin-bottom:28px;line-height:1.6;}

        /* Right panel */
        .lg-right{flex:1;background:rgba(20,5,5,0.45);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px;gap:20px;position:relative;overflow:hidden;}
        .lg-right::before{content:'';position:absolute;width:380px;height:380px;border-radius:50%;background:radial-gradient(circle,rgba(240,100,40,0.22) 0%,transparent 70%);pointer-events:none;}
        .lg-right-logo{width:clamp(180px,28vw,320px);height:auto;object-fit:contain;filter:drop-shadow(0 0 50px rgba(240,140,40,0.5)) drop-shadow(0 0 20px rgba(0,0,0,0.7));transition:transform 0.4s ease,filter 0.4s ease;position:relative;z-index:1;animation:floatLogo 4s ease-in-out infinite;}
        @keyframes floatLogo{0%,100%{transform:translateY(0);}50%{transform:translateY(-10px);}}
        .lg-right-title{font-family:'Montserrat',sans-serif;font-weight:800;font-size:clamp(18px,2vw,24px);color:#fff;text-align:center;letter-spacing:1px;position:relative;z-index:1;}
        .lg-right-title span{color:#f04e3e;}
        .lg-right-sub{font-size:13px;color:rgba(255,255,255,0.5);text-align:center;line-height:1.6;max-width:220px;position:relative;z-index:1;}

        @media(max-width:900px){
          .lg-card{flex-direction:column;max-width:440px;}
          .lg-left{flex:none;padding:40px 28px;}
          .lg-right{flex:none;min-height:240px;padding:32px 20px;}
        }
      `}</style>

      <div className="lg-root">
        <div className="lg-bg" />

        <button className="lg-back" onClick={() => navigate("/")}>
          <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          Back
        </button>

        <div className="lg-card">

          {/* ── LEFT PANEL ── */}
          <div className="lg-left">

            {/* ════════ LOGIN ════════ */}
            {step === STEP.LOGIN && (
              <>
                <div className="lg-header">
                  <h2>WELCOME TO <span className="accent">ALERTANET</span>,<br/>Log in to your account</h2>
                  <p style={{ marginTop: 8 }}>Admin access only.&nbsp;<a onClick={() => navigate("/")}>Go back to home</a></p>
                </div>

                {errorMsg && (
                  <div className="lg-error">
                    <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                    {errorMsg}
                  </div>
                )}

                <form onSubmit={handleLogin}>
                  <div className="lg-field">
                    <div className="lg-field-header"><label>Username</label></div>
                    <input
                      className={`lg-input${fieldErrors.username ? " lg-input-error" : ""}`}
                      type="text" value={username}
                      onChange={e => { setUsername(e.target.value); setFieldErrors(p => ({ ...p, username: false })); }}
                      placeholder="Enter your username" autoComplete="username"
                    />
                  </div>

                  <div className="lg-field">
                    <div className="lg-field-header">
                      <label>Password</label>
                      <button type="button" className="lg-show-btn" onClick={() => setShowPassword(p => !p)}>
                        {showPassword
                          ? <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                          : <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        }
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                    <input
                      className={`lg-input${fieldErrors.password ? " lg-input-error" : ""}`}
                      type={showPassword ? "text" : "password"} value={password}
                      onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: false })); }}
                      placeholder="Enter your password" autoComplete="current-password"
                    />
                  </div>

                  <div className="lg-forgot">
                    Forgot password?&nbsp;
                    <button type="button" onClick={() => { setStep(STEP.ENTER_USER); setFpError(""); }}>
                      Click Here.
                    </button>
                  </div>

                  <button type="submit" className="lg-submit" disabled={loading}>
                    {loading ? "Authenticating…" : "LOG IN"}
                  </button>

                  <div className="lg-divider">
                    <span className="lg-divider-line" />
                    <span className="lg-divider-text">or continue with</span>
                    <span className="lg-divider-line" />
                  </div>

                  <button type="button" className="lg-google-btn" onClick={() => handleGoogleLogin()}>
                    <svg viewBox="0 0 48 48">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                      <path fill="none" d="M0 0h48v48H0z"/>
                    </svg>
                    Sign in with Google
                  </button>
                </form>

                <div className="lg-terms">
                  By logging in, you agree to the <a href="#">Terms of use</a> and <a href="#">Privacy Policy.</a>
                </div>
              </>
            )}

            {/* ════════ STEP 1 — Enter username ════════ */}
            {step === STEP.ENTER_USER && (
              <>
                <button className="fp-back-btn" onClick={resetForgot}>
                  <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                  Back to login
                </button>
                <div className="fp-title">Forgot Password</div>
                <div className="fp-sub">Enter your admin username and we'll generate a reset code for you.</div>

                {fpError && <div className="lg-error">{fpError}</div>}

                <form onSubmit={handleFpLookup}>
                  <div className="lg-field">
                    <label className="lg-field label" style={{ display:"block", fontSize:13, fontWeight:600, color:"rgba(255,255,255,0.8)", marginBottom:7 }}>
                      Admin Username
                    </label>
                    <input
                      className="lg-input" type="text" required
                      value={fpUser} onChange={e => setFpUser(e.target.value)}
                      placeholder="Enter your username"
                    />
                  </div>
                  <button type="submit" className="lg-submit">Generate Reset Code</button>
                </form>
              </>
            )}

            {/* ════════ STEP 2 — Show code + verify ════════ */}
            {step === STEP.SHOW_CODE && (
              <>
                <button className="fp-back-btn" onClick={() => { setStep(STEP.ENTER_USER); setFpError(""); }}>
                  <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                  Back
                </button>
                <div className="fp-title">Reset Code</div>
                <div className="fp-sub">Your 6-digit reset code is shown below. In a production system this would be emailed to {fpInfo.split("for ")[1]}.</div>

                {/* Display the code visually */}
                <div className="fp-code-box">
                  <div className="fp-code-label">Your Reset Code</div>
                  <div className="fp-code-value">{fpCode}</div>
                  <div className="fp-code-note">Expires in 10 minutes</div>
                </div>

                {fpError && <div className="lg-error">{fpError}</div>}

                <form onSubmit={handleFpVerify}>
                  <div className="lg-field">
                    <label style={{ display:"block", fontSize:13, fontWeight:600, color:"rgba(255,255,255,0.8)", marginBottom:7 }}>
                      Enter the 6-digit code
                    </label>
                    <input
                      className="lg-input" type="text" maxLength={6} required
                      value={fpCodeInput} onChange={e => setFpCodeInput(e.target.value)}
                      placeholder="e.g. 482910"
                      style={{ letterSpacing: "6px", fontSize: 20, textAlign: "center" }}
                    />
                  </div>
                  <button type="submit" className="lg-submit">Verify Code</button>
                </form>
              </>
            )}

            {/* ════════ STEP 3 — Set new password ════════ */}
            {step === STEP.NEW_PASS && (
              <>
                <button className="fp-back-btn" onClick={() => { setStep(STEP.SHOW_CODE); setFpError(""); }}>
                  <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                  Back
                </button>
                <div className="fp-title">New Password</div>
                <div className="fp-sub">Set a new password for <strong style={{color:"#f0a500"}}>{fpUser}</strong>.</div>

                {fpError && <div className="lg-error">{fpError}</div>}

                <form onSubmit={handleFpReset}>
                  <div className="lg-field">
                    <div className="lg-field-header">
                      <label style={{ fontSize:13, fontWeight:600, color:"rgba(255,255,255,0.8)" }}>New Password</label>
                      <button type="button" className="lg-show-btn" onClick={() => setFpShowNew(p=>!p)}>
                        {fpShowNew
                          ? <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                          : <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        }
                        {fpShowNew ? "Hide" : "Show"}
                      </button>
                    </div>
                    <input className="lg-input" type={fpShowNew ? "text" : "password"} required minLength={8}
                      value={fpNewPass} onChange={e => setFpNewPass(e.target.value)} placeholder="Min. 8 characters" />

                    <div className="fp-hints" style={{marginTop:10}}>
                      {[
                        { label:"8+ characters",        ok: fpNewPass.length >= 8 },
                        { label:"Upper & lower case",   ok: /[a-z]/.test(fpNewPass) && /[A-Z]/.test(fpNewPass) },
                        { label:"A number",             ok: /[0-9]/.test(fpNewPass) },
                        { label:"A symbol (!@#…)",      ok: /[^a-zA-Z0-9]/.test(fpNewPass) },
                      ].map(h => (
                        <div key={h.label} className={`fp-hint${h.ok ? " ok" : ""}`}>
                          <span className="fp-hint-dot" />
                          {h.label}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg-field">
                    <label style={{ display:"block", fontSize:13, fontWeight:600, color:"rgba(255,255,255,0.8)", marginBottom:7 }}>Confirm Password</label>
                    <input className="lg-input" type={fpShowNew ? "text" : "password"} required
                      value={fpConfirm} onChange={e => setFpConfirm(e.target.value)} placeholder="Re-enter new password" />
                    {fpConfirm && fpNewPass !== fpConfirm && (
                      <div style={{fontSize:11.5,color:"#ff8a7a",marginTop:5}}>Passwords do not match.</div>
                    )}
                  </div>

                  <button type="submit" className="lg-submit">Reset Password</button>
                </form>
              </>
            )}

            {/* ════════ DONE ════════ */}
            {step === STEP.DONE && (
              <div className="fp-done">
                <div className="fp-done-icon">✅</div>
                <div className="fp-done-title">Password Reset!</div>
                <div className="fp-done-sub">
                  Your password for <strong style={{color:"#f0a500"}}>{fpUser}</strong> has been updated successfully.
                  You can now log in with your new password.
                </div>
                <button className="lg-submit" onClick={resetForgot}>Back to Login</button>
              </div>
            )}

          </div>

          {/* ── RIGHT PANEL ── */}
          <div className="lg-right">
            <img src={logo} alt="AlertaNet Logo" className="lg-right-logo" />
            <div className="lg-right-title">ALERT<span>A</span>NET</div>
            <p className="lg-right-sub">Your Community,<br/>Connected and Protected.</p>
          </div>

        </div>
      </div>
    </>
  );
};

export default Login;