package com.alertayes.alertanet.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.math.BigDecimal;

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
    private String attachedImage;

    private BigDecimal latitude;
    private BigDecimal longitude;

    @JsonProperty("pinpoint_address")
    private String pinpointAddress;
}
