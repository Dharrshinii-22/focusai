package com.attention_span.backend.service;

import com.attention_span.backend.repository.StudySessionRepository;
import com.attention_span.backend.repository.UserRepository;
import com.attention_span.backend.entity.StudySession;
import com.attention_span.backend.entity.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudySessionRepository studySessionRepository;

    public Map<String, Object> getStats() {
        List<User> users = userRepository.findAll();
        List<StudySession> allSessions = studySessionRepository.findAll();

        long totalUsers = users.size();
        long totalSessions = allSessions.size();

        double avgFocusScore = allSessions.stream()
                .filter(s -> s.getFocusScore() != null)
                .mapToDouble(StudySession::getFocusScore)
                .average()
                .orElse(0.0);

        int totalStudyMinutes = allSessions.stream()
                .filter(s -> s.getDurationMinutes() != null)
                .mapToInt(StudySession::getDurationMinutes)
                .sum();

        List<Map<String, Object>> sessionsPerUser = new ArrayList<>();
        for (User user : users) {
            List<StudySession> userSessions = studySessionRepository.findByUserId(user.getId());
            Map<String, Object> entry = new HashMap<>();
            entry.put("username", user.getUsername());
            entry.put("sessionCount", userSessions.size());
            sessionsPerUser.add(entry);
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalSessions", totalSessions);
        stats.put("avgFocusScore", Math.round(avgFocusScore * 10.0) / 10.0);
        stats.put("totalStudyMinutes", totalStudyMinutes);
        stats.put("sessionsPerUser", sessionsPerUser);

        return stats;
    }
}