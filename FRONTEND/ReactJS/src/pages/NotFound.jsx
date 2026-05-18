import React from "react";
import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();
  return (
    <>
      <style>{`
        .nf-body {
          background: #710d0d;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Open Sans', sans-serif;
        }
        .nf-card {
          background: #fbe7e7;
          border-radius: 20px;
          padding: 48px 56px;
          text-align: center;
          box-shadow: 0 20px 40px rgba(0,0,0,0.4);
          max-width: 420px;
          width: 90%;
        }
        .nf-code {
          font-family: 'Montserrat', sans-serif;
          font-size: 72px;
          font-weight: 800;
          color: #c0392b;
          line-height: 1;
          margin-bottom: 8px;
        }
        .nf-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 18px;
          font-weight: 700;
          color: #430a0a;
          margin-bottom: 10px;
        }
        .nf-sub {
          font-size: 13px;
          color: #888;
          margin-bottom: 28px;
        }
        .nf-btn {
          background: #1c1c1c;
          color: #fff;
          border: none;
          padding: 12px 28px;
          border-radius: 10px;
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
          transition: background 0.2s;
        }
        .nf-btn:hover { background: #c0392b; }
      `}</style>
      <div className="nf-body">
        <div className="nf-card">
          <div className="nf-code">404</div>
          <div className="nf-title">Page Not Found</div>
          <div className="nf-sub">The page you're looking for doesn't exist.</div>
          <button className="nf-btn" onClick={() => navigate("/")}>Go Home</button>
        </div>
      </div>
    </>
  );
};

export default NotFound;
