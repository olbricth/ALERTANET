package com.alertayes.alertanet.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;

@Entity
@Table(name = "reports")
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

    private String status;
    private String timestamp;

    @Column(name = "attached_image", columnDefinition = "TEXT")
    @JsonProperty("attached_image")
    private String attachedImage;

    @Column(precision = 9, scale = 6)
    private BigDecimal latitude;

    @Column(precision = 9, scale = 6)
    private BigDecimal longitude;

    @Column(name = "pinpoint_address", columnDefinition = "TEXT")
    @JsonProperty("pinpoint_address")
    private String pinpointAddress;
}
