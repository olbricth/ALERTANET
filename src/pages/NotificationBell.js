import React, { useState, useEffect } from "react";
import { connectWS, disconnectWS } from "../ws"; // your shared websocket helper

const NotificationBell = () => {
  const [count, setCount] = useState(0); // number of new reports
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Initial count from localStorage
    const savedReports = JSON.parse(localStorage.getItem("alertaNet_reports") || "[]");
    setCount(savedReports.length);
    setNotifications(savedReports.slice(0, 5).reverse());

    // Connect to WebSocket
    connectWS(
      (newReport) => {
        // increment counter
        setCount(prev => prev + 1);

        // update notifications list (latest 5)
        setNotifications(prev => [newReport, ...prev].slice(0, 5));

        // store in localStorage to persist across pages
        const reports = [newReport, ...JSON.parse(localStorage.getItem("alertaNet_reports") || "[]")];
        localStorage.setItem("alertaNet_reports", JSON.stringify(reports));
      },
      (updatedReport) => {
        // update notification if status changes
        setNotifications(prev => prev.map(r => r.id === updatedReport.id ? updatedReport : r));
      }
    );

    return () => disconnectWS();
  }, []);

  return (
    <div className="relative inline-block">
      {/* Bell Icon */}
      <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11c0-3.314-2.686-6-6-6S6 7.686 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>

      {/* Badge */}
      {count > 0 && (
        <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
          {count}
        </span>
      )}

      {/* Dropdown notifications */}
      <div className="absolute mt-2 right-0 w-64 bg-white shadow-lg rounded-lg overflow-hidden z-50">
        {notifications.length === 0 && <div className="p-2 text-sm text-gray-500">No notifications</div>}
        {notifications.map((report) => (
          <div key={report.id} className="px-4 py-2 border-b hover:bg-gray-100 text-sm">
            <span className={`font-bold ${report.status === "Ongoing" ? "text-blue-600" : report.status === "Solved" ? "text-green-600" : "text-gray-500"}`}>
              {report.reporter}
            </span>{" "}
            submitted a report ({report.status})
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationBell;