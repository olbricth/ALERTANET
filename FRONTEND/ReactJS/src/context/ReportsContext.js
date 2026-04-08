import React, { createContext, useContext, useEffect, useState } from "react";
import { connectWS, disconnectWS } from "../ws";
import { API_URL } from "../config";

export const ReportsContext = createContext();

export const STATUS = {
  ONGOING: "ONGOING",
  SOLVED: "SOLVED",
  ARCHIVED: "ARCHIVED",
  IGNORED: "IGNORED",
};

export const ReportsProvider = ({ children }) => {
  const [reports, setReports] = useState(() => {
    return JSON.parse(localStorage.getItem("alertaNet_reports") || "[]");
  });

  const addOrUpdateReport = (incomingReport) => {
    const normalized = { ...incomingReport, status: incomingReport.status.toUpperCase() };

    setReports((prev) => {
      const exists = prev.find((r) => r.id === normalized.id);
      const updated = exists
        ? prev.map((r) => (r.id === normalized.id ? normalized : r))
        : [normalized, ...prev];

      const unique = [...new Map(updated.map((r) => [r.id, r])).values()];
      unique.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      localStorage.setItem("alertaNet_reports", JSON.stringify(unique));
      return unique;
    });
  };

  const updateReportStatus = (id, status) => {
    const normalizedStatus = status.toUpperCase();

    fetch(`${API_URL}/api/reports/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: normalizedStatus }),
    }).catch((err) => console.error("Failed to update report status:", err));

    setReports((prev) => {
      const updated = prev.map((r) => (r.id === id ? { ...r, status: normalizedStatus } : r));
      const unique = [...new Map(updated.map((r) => [r.id, r])).values()];
      unique.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      localStorage.setItem("alertaNet_reports", JSON.stringify(unique));
      return unique;
    });
  };

  useEffect(() => {
    fetch(`${API_URL}/api/reports/all`)
      .then((res) => res.json())
      .then((data) => {
        const normalized = data.map((r) => ({ ...r, status: r.status.toUpperCase() }));
        normalized.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        localStorage.setItem("alertaNet_reports", JSON.stringify(normalized));
        setReports(normalized);
      })
      .catch((err) => console.error("Failed to load reports:", err));
  }, []);

  useEffect(() => {
    connectWS(
      (newReport) => addOrUpdateReport(newReport),
      (updatedReport) => addOrUpdateReport(updatedReport)
    );
    return () => disconnectWS();
  }, []);

  return (
    <ReportsContext.Provider value={{ reports, setReports, addOrUpdateReport, updateReportStatus }}>
      {children}
    </ReportsContext.Provider>
  );
};

export const useReports = () => useContext(ReportsContext);
