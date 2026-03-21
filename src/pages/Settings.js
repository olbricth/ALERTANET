import React from "react";

const Settings = ({ user }) => {
  return (
    <div className="animate-fadeIn">
      <h1 className="font-['Montserrat'] text-xl font-extrabold text-[#f0a500] mb-1">Settings</h1>
      <p className="text-xs text-[#c9a8a8] mb-6">Manage credentials and system security</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Credentials Card */}
        <div className="bg-[#fbe7e7] p-6 rounded-2xl border border-[#8b1a1a26] shadow-sm">
          <h3 className="text-[#430a0a] font-bold text-sm mb-5 pb-2 border-b border-[#8b1a1a1f]">👤 Change Credentials</h3>
          <form className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-[#444]">Current Username</label>
              <input type="text" value={user.username} readOnly className="bg-[#8b1a1a0d] border border-[#8b1a1a26] rounded-xl p-3 text-sm opacity-60 cursor-not-allowed" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-[#444]">New Password</label>
              <input type="password" placeholder="••••••••" className="bg-[#8b1a1a0d] border border-[#8b1a1a26] rounded-xl p-3 text-sm outline-none focus:border-[#f0a500]" />
            </div>
            <button className="bg-[#1c1c1c] text-white font-bold py-3 px-6 rounded-xl hover:bg-[#c0392b] transition-all text-xs tracking-widest mt-2">
              UPDATE CREDENTIALS
            </button>
          </form>
        </div>

        {/* Security Notice Card */}
        <div className="bg-[#fbe7e7] p-6 rounded-2xl border border-[#8b1a1a26] shadow-sm">
          <h3 className="text-[#430a0a] font-bold text-sm mb-5 pb-2 border-b border-[#8b1a1a1f]">🔐 Security Notice</h3>
          <p className="text-[13px] text-[#555] leading-relaxed mb-4">Change your credentials immediately if you suspect unauthorized access.</p>
          <div className="bg-[#c0392b12] border border-[#c0392b33] rounded-xl p-4 text-[12px] text-[#a93226] leading-relaxed">
            <strong className="block mb-1">⚠️ Data Leak Protocol:</strong>
            <ul className="list-decimal ml-4 space-y-1">
              <li>Change password immediately</li>
              <li>Log out all active sessions</li>
              <li>Notify system administrator</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;