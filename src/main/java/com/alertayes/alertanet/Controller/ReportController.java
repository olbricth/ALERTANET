package com.alertayes.alertanet.Controller; // Matches your folder 'Controller'

import com.alertayes.alertanet.dto.ReportRequest;
import com.alertayes.alertanet.entity.Report;
import com.alertayes.alertanet.repository.ReportRepository;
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
        
        return ResponseEntity.ok(reportRepository.save(report));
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
            return ResponseEntity.ok(reportRepository.save(report));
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