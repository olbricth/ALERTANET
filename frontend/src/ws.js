// src/ws.js
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

let stompClient = null;
let newReportCallback = null;
let statusUpdateCallback = null;

export function connectWS(onNewReport, onStatusUpdate) {
  newReportCallback = onNewReport;
  statusUpdateCallback = onStatusUpdate;

  if (stompClient && stompClient.connected) return;

  const socket = new SockJS("http://localhost:8080/ws");
  stompClient = new Client({
    webSocketFactory: () => socket,
    reconnectDelay: 5000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    debug: (msg) => console.log("[STOMP]", msg),
  });

  stompClient.onConnect = () => {
    console.log("[STOMP] Connected");

    stompClient.subscribe("/topic/reports", (message) => {
      const report = JSON.parse(message.body);
      // Update localStorage first for cross-tab sync
      const reports = [report, ...(JSON.parse(localStorage.getItem("alertaNet_reports") || "[]"))];
      localStorage.setItem("alertaNet_reports", JSON.stringify(reports));

      if (newReportCallback) newReportCallback(report);
    });

    stompClient.subscribe("/topic/report-status", (message) => {
      const updatedReport = JSON.parse(message.body);
      let reports = JSON.parse(localStorage.getItem("alertaNet_reports") || "[]");
      reports = reports.map(r => r.id === updatedReport.id ? updatedReport : r);
      localStorage.setItem("alertaNet_reports", JSON.stringify(reports));

      if (statusUpdateCallback) statusUpdateCallback(updatedReport);
    });
  };

  stompClient.onStompError = (frame) => {
    console.error("[STOMP] Error:", frame.headers["message"], frame.body);
  };

  stompClient.activate();

  // Listen for storage changes in other tabs
  window.addEventListener("storage", (event) => {
    if (event.key === "alertaNet_reports") {
      const reports = JSON.parse(event.newValue || "[]");
      if (newReportCallback) {
        // trigger full stats update
        reports.forEach(r => newReportCallback(r));
      }
    }
  });
}

export function disconnectWS() {
  if (stompClient) {
    stompClient.deactivate();
    stompClient = null;
    console.log("[STOMP] Disconnected");
  }
}