package com.alertayes.alertanet.repository;

import com.alertayes.alertanet.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    Long countByStatus(String status); // For your /stats endpoint
}