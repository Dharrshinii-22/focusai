package com.attention_span.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ActivityLogRequest {

    @NotBlank(message = "Event type is required")
    private String eventType;

    private LocalDateTime eventTime;

    private Integer idleDurationSeconds = 0;
}