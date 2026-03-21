import React, { useState, useEffect } from "react";

const ReportForm = () => {
  const [currentTime, setCurrentTime] = useState("");
  const [formData, setFormData] = useState({
    reporter: "",
    contact: "",
    location: "",
    description: "",
  });

  // Clock logic for the auto-filled timestamp
  useEffect(() => {
    const tick = () => {
      setCurrentTime(new Date().toLocaleString('en-PH', {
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

    // 1. Get existing reports from Browser Local Storage (or empty array if first time)
    const existingReports = JSON.parse(localStorage.getItem("alertaNet_reports") || "[]");

    // 2. Create the new report object
    const newReport = {
      ...formData,
      id: Date.now(), // Unique ID for React keys
      timestamp: currentTime,
      status: "Ongoing" // Default status for the Dashboard "Ongoing" count
    };

    // 3. Save back to Local Storage
    const updatedReports = [newReport, ...existingReports];
    localStorage.setItem("alertaNet_reports", JSON.stringify(updatedReports));

    // 4. Feedback & Reset
    alert("Report Submitted Successfully! Check the Dashboard to see the updated count.");
    setFormData({ reporter: "", contact: "", location: "", description: "" });
    e.target.reset();
  };

  return (
    <div className="animate-fadeIn">
      <h1 className="font-['Montserrat'] text-xl font-extrabold text-[#f0a500] mb-1">Report Form</h1>
      <p className="text-xs text-[#c9a8a8] mb-6 tracking-wide">Submit a new alert or incident report</p>
      
      <div className="bg-[#fbe7e7] border border-[#8b1a1a26] rounded-2xl p-8 max-w-[620px] shadow-lg">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Reporter Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#444]">Reporter Name</label>
            <input 
              type="text" 
              required 
              className="bg-[#8b1a1a0d] border border-[#8b1a1a26] rounded-xl p-3 text-sm outline-none focus:border-[#f0a500] transition-all"
              onChange={(e) => setFormData({...formData, reporter: e.target.value})}
            />
          </div>

          {/* Contact Number */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#444]">Contact Number</label>
            <input 
              type="tel" 
              required
              className="bg-[#8b1a1a0d] border border-[#8b1a1a26] rounded-xl p-3 text-sm outline-none focus:border-[#f0a500]"
              onChange={(e) => setFormData({...formData, contact: e.target.value})}
            />
          </div>

          {/* Location */}
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-[#444]">Location / Area</label>
            <input 
              type="text" 
              required
              className="bg-[#8b1a1a0d] border border-[#8b1a1a26] rounded-xl p-3 text-sm outline-none focus:border-[#f0a500]"
              onChange={(e) => setFormData({...formData, location: e.target.value})}
            />
          </div>

          {/* Auto-filled Timestamp */}
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-[#444]">Date & Time (Auto-filled)</label>
            <input 
              type="text" 
              value={currentTime} 
              readOnly 
              className="bg-[#8b1a1a0d] border border-[#8b1a1a26] rounded-xl p-3 text-sm opacity-70 cursor-not-allowed" 
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-[#444]">Incident Description</label>
            <textarea 
              required 
              className="bg-[#8b1a1a0d] border border-[#8b1a1a26] rounded-xl p-3 text-sm min-h-[100px] outline-none focus:border-[#f0a500]"
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            ></textarea>
          </div>

          {/* Submit Button */}
          <div className="md:col-span-2 pt-2">
            <button 
              type="submit" 
              className="bg-[#1c1c1c] text-white font-bold py-3.5 px-8 rounded-xl hover:bg-[#c0392b] transition-all tracking-wider text-sm shadow-md"
            >
              SUBMIT REPORT
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportForm;