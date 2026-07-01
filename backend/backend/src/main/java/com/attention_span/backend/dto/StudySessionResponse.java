package com.attention_span.backend.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class StudySessionResponse {
    private Long id;
    private Long userId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer durationMinutes;
    private Double focusScore;
    private String status;
}