package com.alertayes.alertanet.dto;

import lombok.Data;

@Data
public class ReportRequest {
    private String reporter;
    private String contact;
    private String location;
    private String description;
    private String timestamp;
    
    // Declared as Double to link properly to model requirements
    private Double latitude;
    private Double longitude;
    private String pinpointAddress;
    private String attachedImage;
}