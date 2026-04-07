package com.alertayes.alertanet.dto;

import lombok.Data;

@Data
public class WebhookReportRequest {
    private String id;          // Django-generated ID (string/UUID)
    private String reporter;
    private String contact;
    private String location;
    private String description;
    private String status;
    private String timestamp;
}
