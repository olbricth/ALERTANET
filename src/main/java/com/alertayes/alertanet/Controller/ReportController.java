package com.alertayes.alertanet.Controller;

import com.alertayes.alertanet.dto.ReportRequest;
import com.alertayes.alertanet.entity.Report;
import com.alertayes.alertanet.repository.ReportRepository;
import com.alertayes.alertanet.service.ReportWebSocketService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:5173")
public class ReportController {

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private ReportWebSocketService wsService;

    // 1. PUBLIC: Citizens submit here
    @PostMapping("/submit")
    public ResponseEntity<Report> submitReport(@RequestBody ReportRequest dto) {
        Report report = new Report();
        report.setReporter(dto.getReporter());
        report.setContact(dto.getContact());
        report.setLocation(dto.getLocation());
        report.setDescription(dto.getDescription());
        report.setTimestamp(dto.getTimestamp());

        // System logic: Always start as "Ongoing"
        report.setStatus("Ongoing");

        Report saved = reportRepository.save(report);

        // Send real-time update to WebSocket subscribers
        wsService.broadcastNewReport(saved);

        return ResponseEntity.ok(saved);
    }

    // 2. PROTECTED: Fetch all for the Management Table
    @GetMapping("/all")
    public List<Report> getAllReports() {
        return reportRepository.findAll();
    }

    // 3. PROTECTED: Update Status (Solved, Archive, Ignored)
    @PatchMapping("/{id}/status")
    public ResponseEntity<Report> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return reportRepository.findById(id).map(report -> {
            report.setStatus(body.get("status"));
            Report updated = reportRepository.save(report);

            // Send real-time status update
            wsService.broadcastStatusUpdate(updated);

            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    // 4. PROTECTED: Stats for Dashboard counting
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