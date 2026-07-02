package com.attention_span.backend.service;

import com.attention_span.backend.entity.StudySession;
import com.attention_span.backend.repository.StudySessionRepository;
import com.attention_span.backend.repository.UserRepository;
import com.attention_span.backend.entity.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;

import java.util.*;

@Service
public class MLService {

    @Autowired
    private StudySessionRepository studySessionRepository;

    @Autowired
    private UserRepository userRepository;

    private final RestTemplate restTemplate = new RestTemplate();
    private final String ML_SERVICE_URL = "http://localhost:8000/predict";

    public Map<String, Object> getPrediction(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<StudySession> sessions = studySessionRepository.findByUserId(user.getId());

        List<Map<String, Object>> sessionData = new ArrayList<>();
        for (StudySession s : sessions) {
            if (s.getDurationMinutes() != null && s.getFocusScore() != null) {
                Map<String, Object> data = new HashMap<>();
                data.put("duration_minutes", s.getDurationMinutes());
                data.put("focus_score", s.getFocusScore());
                sessionData.add(data);
            }
        }

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("user_id", user.getId());
        requestBody.put("sessions", sessionData);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.exchange(
                    ML_SERVICE_URL, HttpMethod.POST, entity, Map.class);
            return response.getBody();
        } catch (Exception e) {
            Map<String, Object> fallback = new HashMap<>();
            fallback.put("predicted_focus_score", 70.0);
            fallback.put("recommended_session_duration", 25);
            fallback.put("recommended_break_duration", 5);
            fallback.put("optimal_study_time", "Morning");
            fallback.put("productivity_score", 70.0);
            return fallback;
        }
    }
}