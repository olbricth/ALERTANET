package com.alertayes.alertanet.Controller;

import com.alertayes.alertanet.dto.ReportRequest;
import com.alertayes.alertanet.dto.WebhookReportRequest;
import com.alertayes.alertanet.entity.Report;
import com.alertayes.alertanet.repository.ReportRepository;
import com.alertayes.alertanet.service.ReportWebSocketService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private ReportWebSocketService wsService;

    @PostMapping("/webhook/reports")
    public ResponseEntity<Void> webhookReport(@RequestBody WebhookReportRequest dto) {
        Report report = new Report();
        report.setReporter(dto.getReporter() != null && !dto.getReporter().trim().isEmpty() ? dto.getReporter() : "Anonymous");
        report.setContact(dto.getContact());
        report.setLocation(dto.getLocation());
        report.setDescription(dto.getDescription());
        report.setStatus(dto.getStatus() != null ? dto.getStatus() : "Ongoing");
        report.setTimestamp(dto.getTimestamp() != null ? dto.getTimestamp() : Instant.now().toString());
        report.setAttachedImage(dto.getAttachedImage());

        // Safe type conversions from Webhook string inputs into numeric Double fields
        Double lat = (dto.getLatitude() == null || dto.getLatitude().trim().isEmpty()) ? 16.6592 : Double.parseDouble(dto.getLatitude());
        Double lng = (dto.getLongitude() == null || dto.getLongitude().trim().isEmpty()) ? 120.3204 : Double.parseDouble(dto.getLongitude());
        String pinAddr = (dto.getPinpointAddress() == null || dto.getPinpointAddress().trim().isEmpty()) 
                ? (dto.getLocation() != null ? dto.getLocation() : "San Juan, La Union") : dto.getPinpointAddress();
        
        report.setLatitude(lat);
        report.setLongitude(lng);
        report.setPinpointAddress(pinAddr);

        Report saved = reportRepository.save(report);
        wsService.broadcastNewReport(saved);

        return ResponseEntity.ok().build();
    }

    @PostMapping("/submit")
    public ResponseEntity<Report> submitReport(@RequestBody ReportRequest dto) {
        Report report = new Report();
        report.setReporter(dto.getReporter() != null && !dto.getReporter().trim().isEmpty() ? dto.getReporter() : "Anonymous");
        report.setContact(dto.getContact());
        report.setLocation(dto.getLocation());
        report.setDescription(dto.getDescription());
        report.setTimestamp(dto.getTimestamp() != null ? dto.getTimestamp() : Instant.now().toString());
        report.setStatus("Ongoing");
        report.setAttachedImage(dto.getAttachedImage());

        // ── FIXED CODES: Explicitly compute variables matching Entity Double fields safely ──
        Double lat = (dto.getLatitude() == null) ? 16.6592 : dto.getLatitude();
        Double lng = (dto.getLongitude() == null) ? 120.3204 : dto.getLongitude();
        String pinAddr = (dto.getPinpointAddress() == null || dto.getPinpointAddress().trim().isEmpty()) 
                ? (dto.getLocation() != null ? dto.getLocation() : "San Juan, La Union") : dto.getPinpointAddress();
        
        report.setLatitude(lat);
        report.setLongitude(lng);
        report.setPinpointAddress(pinAddr);

        Report saved = reportRepository.save(report);
        wsService.broadcastNewReport(saved);

        return ResponseEntity.ok(saved);
    }

    @GetMapping("/all")
    public List<Report> getAllReports() {
        return reportRepository.findAll();
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Report> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return reportRepository.findById(id).map(report -> {
            report.setStatus(body.get("status"));
            Report updated = reportRepository.save(report);
            wsService.broadcastStatusUpdate(updated);
            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/stats")
    public Map<String, Long> getStats() {
        return Map.of(
            "total", reportRepository.count(),
            "ongoing", reportRepository.countByStatus("Ongoing"),
            "solved", reportRepository.countByStatus("Solved"),
            "archived", reportRepository.countByStatus("Archive")
        );
    }
}