import React, { useState, useEffect } from "react";

const ReportForm = () => {
  const [displayTime, setDisplayTime] = useState("");
  const [formData, setFormData] = useState({
    reporter: "",
    contact: "",
    location: "",
    description: "",
  });

  // Clock logic for the UI display only
  useEffect(() => {
    const tick = () => {
      setDisplayTime(new Date().toLocaleString('en-PH', {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
      }));
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    // 1. Get existing reports
    const existingReports = JSON.parse(localStorage.getItem("alertaNet_reports") || "[]");

    // 2. Create the new report object
    const newReport = {
      ...formData,
      id: Date.now(), 
      // FIX: Save as ISO String so DashboardHome can parse it correctly
      timestamp: new Date().toISOString(), 
      status: "Ongoing" 
    };

    // 3. Save to Local Storage
    const updatedReports = [newReport, ...existingReports];
    localStorage.setItem("alertaNet_reports", JSON.stringify(updatedReports));

    // 4. Feedback & Reset
    alert("Report Submitted Successfully!");
    setFormData({ reporter: "", contact: "", location: "", description: "" });
    e.target.reset();
  };

  return (
    <div className="animate-fadeIn">
      <h1 className="font-['Montserrat'] text-xl font-extrabold text-[#f0a500] mb-1 uppercase">Report Form</h1>
      <p className="text-xs text-[#c9a8a8] mb-6 tracking-wide">Submit a new alert or incident report to the command center</p>
      
      <div className="bg-[#fbe7e7] border border-[#8b1a1a26] rounded-2xl p-8 max-w-[620px] shadow-xl">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
          
          {/* Reporter Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-[#444]">Reporter Name</label>
            <input 
              type="text" 
              required 
              value={formData.reporter}
              className="bg-white/50 border border-[#8b1a1a26] rounded-xl p-3 text-sm outline-none focus:border-[#f0a500] focus:ring-1 focus:ring-[#f0a500] transition-all"
              onChange={(e) => setFormData({...formData, reporter: e.target.value})}
              placeholder="Full Name"
            />
          </div>

          {/* Contact Number */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-[#444]">Contact Number</label>
            <input 
              type="tel" 
              required
              value={formData.contact}
              className="bg-white/50 border border-[#8b1a1a26] rounded-xl p-3 text-sm outline-none focus:border-[#f0a500] transition-all"
              onChange={(e) => setFormData({...formData, contact: e.target.value})}
              placeholder="09XX XXX XXXX"
            />
          </div>

          {/* Location */}
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-[#444]">Location / Area</label>
            <input 
              type="text" 
              required
              value={formData.location}
              className="bg-white/50 border border-[#8b1a1a26] rounded-xl p-3 text-sm outline-none focus:border-[#f0a500] transition-all"
              onChange={(e) => setFormData({...formData, location: e.target.value})}
              placeholder="Street, Barangay, or Landmark"
            />
          </div>

          {/* Auto-filled Timestamp (Display Only) */}
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-[#444]">System Timestamp (Auto)</label>
            <input 
              type="text" 
              value={displayTime} 
              readOnly 
              className="bg-[#8b1a1a0d] border border-[#8b1a1a26] rounded-xl p-3 text-sm opacity-60 cursor-not-allowed font-mono" 
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-[#444]">Incident Description</label>
            <textarea 
              required 
              value={formData.description}
              className="bg-white/50 border border-[#8b1a1a26] rounded-xl p-3 text-sm min-h-[120px] outline-none focus:border-[#f0a500] transition-all resize-none"
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Describe the emergency details..."
            ></textarea>
          </div>

          {/* Submit Button */}
          <div className="md:col-span-2 pt-4">
            <button 
              type="submit" 
              className="w-full md:w-auto bg-[#1c1c1c] text-white font-black py-4 px-10 rounded-xl hover:bg-[#c0392b] active:scale-95 transition-all tracking-[2px] text-xs shadow-lg"
            >
              SUBMIT EMERGENCY REPORT
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportForm;