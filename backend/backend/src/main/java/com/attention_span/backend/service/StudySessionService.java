package com.attention_span.backend.service;

import com.attention_span.backend.dto.StudySessionResponse;
import com.attention_span.backend.entity.StudySession;
import com.attention_span.backend.entity.User;
import com.attention_span.backend.repository.StudySessionRepository;
import com.attention_span.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class StudySessionService {

    @Autowired
    private StudySessionRepository studySessionRepository;

    @Autowired
    private UserRepository userRepository;

    public StudySessionResponse startSession(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        studySessionRepository.findByUserIdAndStatus(user.getId(), "ACTIVE")
                .ifPresent(s -> { throw new RuntimeException("Session already active"); });

        StudySession session = new StudySession();
        session.setUser(user);
        session.setStartTime(LocalDateTime.now());
        session.setStatus("ACTIVE");

        StudySession saved = studySessionRepository.save(session);
        return mapToResponse(saved);
    }

    public StudySessionResponse stopSession(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        StudySession session = studySessionRepository
                .findByUserIdAndStatus(user.getId(), "ACTIVE")
                .orElseThrow(() -> new RuntimeException("No active session found"));

        session.setEndTime(LocalDateTime.now());
        session.setStatus("COMPLETED");
        session.setDurationMinutes((int) ChronoUnit.MINUTES.between(
                session.getStartTime(), session.getEndTime()));

        double focusScore = calculateFocusScore(session.getDurationMinutes());
        session.setFocusScore(focusScore);

        StudySession saved = studySessionRepository.save(session);
        return mapToResponse(saved);
    }

    public List<StudySessionResponse> getUserSessions(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return studySessionRepository.findByUserId(user.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private double calculateFocusScore(int durationMinutes) {
        if (durationMinutes <= 0) return 0.0;
        if (durationMinutes >= 90) return 60.0;
        return Math.min(100.0, durationMinutes * 1.5);
    }

    private StudySessionResponse mapToResponse(StudySession session) {
        StudySessionResponse response = new StudySessionResponse();
        response.setId(session.getId());
        response.setUserId(session.getUser().getId());
        response.setStartTime(session.getStartTime());
        response.setEndTime(session.getEndTime());
        response.setDurationMinutes(session.getDurationMinutes());
        response.setFocusScore(session.getFocusScore());
        response.setStatus(session.getStatus());
        return response;
    }
}