package com.alertayes.alertanet.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "reports") // Maps to PostgreSQL table 'reports'
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Report {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String reporter;
    private String contact;
    private String location;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String status;     // e.g., "Ongoing", "Resolved"
    private String timestamp;  // e.g., ISO 8601 string
}