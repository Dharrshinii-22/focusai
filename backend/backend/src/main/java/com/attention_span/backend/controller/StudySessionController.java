package com.attention_span.backend.controller;

import com.attention_span.backend.dto.StudySessionResponse;
import com.attention_span.backend.service.StudySessionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
@CrossOrigin(origins = "http://localhost:5173")
public class StudySessionController {

    @Autowired
    private StudySessionService studySessionService;

    @PostMapping("/start")
    public ResponseEntity<StudySessionResponse> startSession(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(
                studySessionService.startSession(userDetails.getUsername()));
    }

    @PutMapping("/stop")
    public ResponseEntity<StudySessionResponse> stopSession(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(
                studySessionService.stopSession(userDetails.getUsername()));
    }

    @GetMapping("/my")
    public ResponseEntity<List<StudySessionResponse>> getMySessions(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(
                studySessionService.getUserSessions(userDetails.getUsername()));
    }
}