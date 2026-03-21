package com.alertayes.alertanet.dto;

import lombok.Data;

@Data
public class ReportRequest {
    private String reporter;
    private String contact;
    private String location;
    private String description;
    private String timestamp;
}1