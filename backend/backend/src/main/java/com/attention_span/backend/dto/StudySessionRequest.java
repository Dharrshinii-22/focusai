package com.attention_span.backend.dto;

import lombok.Data;

@Data
public class StudySessionRequest {
    private String subject;
    private String notes;
}