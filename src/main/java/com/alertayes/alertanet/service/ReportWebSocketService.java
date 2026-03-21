package com.alertayes.alertanet.service;

import com.alertayes.alertanet.entity.Report;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class ReportWebSocketService {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    // Broadcast a new report to all subscribers
    public void broadcastNewReport(Report report) {
        messagingTemplate.convertAndSend("/topic/reports", report);
    }

    // Broadcast a status update to all subscribers
    public void broadcastStatusUpdate(Report report) {
        messagingTemplate.convertAndSend("/topic/report-status", report);
    }
}