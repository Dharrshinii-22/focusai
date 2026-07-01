package com.attention_span.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "recommendations")
public class Recommendation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "recommended_session_duration")
    private Integer recommendedSessionDuration;

    @Column(name = "recommended_break_duration")
    private Integer recommendedBreakDuration;

    @Column(name = "optimal_study_time")
    private String optimalStudyTime;

    @Column(name = "productivity_score")
    private Double productivityScore;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}