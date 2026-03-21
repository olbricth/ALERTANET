import React, { createContext, useContext, useEffect, useState } from "react";
import { connectWS, disconnectWS } from "../ws";

export const ReportsContext = createContext();

export const ReportsProvider = ({ children }) => {
  const [reports, setReports] = useState(() => {
    return JSON.parse(localStorage.getItem("alertaNet_reports") || "[]");
  });

  // 🔥 CORE FUNCTION (prevents duplicates)
  const addOrUpdateReport = (incomingReport) => {
    setReports(prev => {
      const exists = prev.find(r => r.id === incomingReport.id);

      let updated;

      if (exists) {
        // ✅ UPDATE existing report
        updated = prev.map(r =>
          r.id === incomingReport.id ? incomingReport : r
        );
      } else {
        // ✅ ADD new report
        updated = [incomingReport, ...prev];
      }

      // ✅ REMOVE DUPLICATES (extra safety)
      const unique = [
        ...new Map(updated.map(r => [r.id, r])).values()
      ];

      // ✅ SORT (newest first)
      unique.sort(
        (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
      );

      // persist
      localStorage.setItem("alertaNet_reports", JSON.stringify(unique));

      return unique;
    });
  };

  // ✅ Update status manually (for buttons)
  const updateReportStatus = (id, status) => {
    setReports(prev => {
      const updated = prev.map(r =>
        r.id === id ? { ...r, status } : r
      );

      localStorage.setItem("alertaNet_reports", JSON.stringify(updated));
      return updated;
    });

    // ⚠️ IMPORTANT:
    // Backend should ALSO send WebSocket update
  };

  // 🔌 WebSocket connection
  useEffect(() => {
    connectWS(
      (newReport) => {
        addOrUpdateReport(newReport);
      },
      (updatedReport) => {
        addOrUpdateReport(updatedReport);
      }
    );

    return () => disconnectWS();
  }, []);

  return (
    <ReportsContext.Provider
      value={{
        reports,
        setReports,
        addOrUpdateReport,
        updateReportStatus
      }}
    >
      {children}
    </ReportsContext.Provider>
  );
};

// ✅ Custom hook (fixes your earlier error)
export const useReports = () => useContext(ReportsContext);