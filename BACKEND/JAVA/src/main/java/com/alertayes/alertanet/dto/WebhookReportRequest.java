package com.alertayes.alertanet.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class WebhookReportRequest {
    private String id;
    private String reporter;
    private String contact;
    private String location;
    private String description;
    private String status;
    private String timestamp;

    @JsonProperty("attached_image")
    private String attachedImage;  // base64 data-URL from Django
}
