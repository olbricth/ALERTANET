import React from "react";

const Settings = ({ user }) => {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');

        .set-wrap {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          background: #904a00;
          font-family: 'Open Sans', sans-serif;
        }
        .set-wrap::-webkit-scrollbar { width: 5px; }
        .set-wrap::-webkit-scrollbar-thumb { background: #c0392b; border-radius: 3px; }

        .set-page-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 20px; font-weight: 800;
          color: #f0a500; margin-bottom: 6px;
        }
        .set-page-sub { font-size: 12px; color: #c9a8a8; margin-bottom: 24px; }

        .set-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        @media(max-width: 800px) { .set-grid { grid-template-columns: 1fr; } }

        .set-card {
          background: #fbe7e7;
          border: 1px solid rgba(139,26,26,0.15);
          border-radius: 16px;
          padding: 24px;
        }
        .set-card.full { grid-column: 1 / -1; }

        .set-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 13px; font-weight: 700;
          color: #430a0a;
          margin-bottom: 18px;
          padding-bottom: 10px;
          border-bottom: 1px solid rgba(139,26,26,0.12);
        }

        .set-fg { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
        .set-fg label { font-size: 12px; font-weight: 600; color: #444; }
        .set-fi {
          background: rgba(139,26,26,0.05);
          border: 1.5px solid rgba(139,26,26,0.15);
          border-radius: 10px;
          padding: 11px 14px;
          color: #222;
          font-size: 13px;
          outline: none;
          font-family: 'Open Sans', sans-serif;
          transition: border-color 0.2s;
          width: 100%;
        }
        .set-fi:focus { border-color: #f0a500; background: #fff; }
        .set-fi[readonly] { opacity: 0.65; cursor: not-allowed; }
        .set-fi[type="password"] { letter-spacing: 2px; }

        .set-submit-btn {
          background: #1c1c1c;
          border: none;
          color: #fff;
          padding: 13px 32px;
          border-radius: 10px;
          font-family: 'Montserrat', sans-serif;
          font-size: 14px; font-weight: 700;
          letter-spacing: 1px;
          cursor: pointer;
          transition: background 0.2s;
          margin-top: 8px;
        }
        .set-submit-btn:hover { background: #c0392b; }

        .set-security-text {
          font-size: 13px; color: #555;
          line-height: 1.7; margin-bottom: 16px;
        }
        .set-security-notice {
          background: rgba(192,57,43,0.07);
          border: 1px solid rgba(192,57,43,0.2);
          border-radius: 10px;
          padding: 14px;
          font-size: 12px;
          color: #a93226;
          line-height: 1.7;
        }
        .set-security-notice strong { display: block; margin-bottom: 6px; }
        .set-security-notice ol { margin-left: 16px; }
        .set-security-notice li { margin-bottom: 4px; }

        /* Users table */
        .set-table { width: 100%; border-collapse: collapse; }
        .set-table thead tr { background: rgba(139,26,26,0.08); }
        .set-table th {
          padding: 11px 16px; text-align: left;
          font-size: 11px; font-family: 'Montserrat', sans-serif;
          font-weight: 700; color: #430a0a;
          letter-spacing: 0.8px; text-transform: uppercase;
        }
        .set-table td {
          padding: 11px 16px; font-size: 12px; color: #333;
          border-top: 1px solid rgba(139,26,26,0.07);
        }
        .set-table tbody tr:hover { background: rgba(139,26,26,0.04); }
        .set-badge-active {
          display: inline-flex; align-items: center; justify-content: center;
          padding: 3px 10px; border-radius: 20px;
          font-size: 10px; font-weight: 700;
          font-family: 'Montserrat', sans-serif;
          background: rgba(39,174,96,0.15); color: #1e8449;
          border: 1px solid rgba(39,174,96,0.3);
        }
      `}</style>

      <div className="set-wrap">
        <div className="set-page-title">Settings</div>
        <div className="set-page-sub">Manage credentials and system security</div>

        <div className="set-grid">
          {/* Change Credentials */}
          <div className="set-card">
            <div className="set-title">👤 Change Credentials</div>
            <form onSubmit={(e) => e.preventDefault()}>
              <div className="set-fg">
                <label>Current Username</label>
                <input type="text" className="set-fi" value={user?.username || ""} readOnly />
              </div>
              <div className="set-fg">
                <label>New Username</label>
                <input type="text" className="set-fi" placeholder="Enter new username" />
              </div>
              <div className="set-fg">
                <label>New Password</label>
                <input type="password" className="set-fi" placeholder="Enter new password" />
              </div>
              <div className="set-fg" style={{marginBottom: "18px"}}>
                <label>Confirm Password</label>
                <input type="password" className="set-fi" placeholder="Confirm new password" />
              </div>
              <button type="submit" className="set-submit-btn">Update Credentials</button>
            </form>
          </div>

          {/* Security Notice */}
          <div className="set-card">
            <div className="set-title">🔐 Security Notice</div>
            <p className="set-security-text">
              Change your credentials immediately if you suspect unauthorized access.
            </p>
            <div className="set-security-notice">
              <strong>⚠️ Data Leak Protocol:</strong>
              <ol>
                <li>Change password immediately</li>
                <li>Log out all active sessions</li>
                <li>Review recent report activity</li>
                <li>Notify system administrator</li>
              </ol>
            </div>
          </div>

          {/* Registered Users */}
          <div className="set-card full">
            <div className="set-title">👥 Registered Users</div>
            <table className="set-table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{user?.username}</td>
                  <td>{user?.role}</td>
                  <td><span className="set-badge-active">Active</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default Settings;