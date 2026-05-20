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
        report.setReporter(dto.getReporter());
        report.setContact(dto.getContact());
        report.setLocation(dto.getLocation());
        report.setDescription(dto.getDescription());
        report.setStatus(dto.getStatus() != null ? dto.getStatus() : "Ongoing");
        report.setTimestamp(dto.getTimestamp() != null ? dto.getTimestamp() : Instant.now().toString());
        report.setAttachedImage(dto.getAttachedImage());
        report.setLatitude(dto.getLatitude());
        report.setLongitude(dto.getLongitude());
        report.setPinpointAddress(dto.getPinpointAddress());

        Report saved = reportRepository.save(report);
        wsService.broadcastNewReport(saved);

        return ResponseEntity.ok().build();
    }

    @PostMapping("/submit")
    public ResponseEntity<Report> submitReport(@RequestBody ReportRequest dto) {
        Report report = new Report();
        report.setReporter(dto.getReporter());
        report.setContact(dto.getContact());
        report.setLocation(dto.getLocation());
        report.setDescription(dto.getDescription());
        report.setTimestamp(dto.getTimestamp());
        report.setStatus("Ongoing");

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
