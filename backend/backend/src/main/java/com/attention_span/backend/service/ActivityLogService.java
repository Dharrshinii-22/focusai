package com.attention_span.backend.service;

import com.attention_span.backend.dto.ActivityLogRequest;
import com.attention_span.backend.entity.ActivityLog;
import com.attention_span.backend.entity.StudySession;
import com.attention_span.backend.entity.User;
import com.attention_span.backend.repository.ActivityLogRepository;
import com.attention_span.backend.repository.StudySessionRepository;
import com.attention_span.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ActivityLogService {

    @Autowired
    private ActivityLogRepository activityLogRepository;

    @Autowired
    private StudySessionRepository studySessionRepository;

    @Autowired
    private UserRepository userRepository;

    public ActivityLog logActivity(String username, Long sessionId, ActivityLogRequest request) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        StudySession session = studySessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        ActivityLog log = new ActivityLog();
        log.setUser(user);
        log.setSession(session);
        log.setEventType(request.getEventType());
        log.setEventTime(request.getEventTime() != null ? 
                request.getEventTime() : LocalDateTime.now());
        log.setIdleDurationSeconds(request.getIdleDurationSeconds());

        return activityLogRepository.save(log);
    }

    public List<ActivityLog> getSessionLogs(Long sessionId) {
        return activityLogRepository.findBySessionId(sessionId);
    }
}