package com.attention_span.backend.controller;

import com.attention_span.backend.dto.ActivityLogRequest;
import com.attention_span.backend.entity.ActivityLog;
import com.attention_span.backend.service.ActivityLogService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/activity")
@CrossOrigin(origins = "http://localhost:5173")
public class ActivityLogController {

    @Autowired
    private ActivityLogService activityLogService;

    @PostMapping("/log/{sessionId}")
    public ResponseEntity<ActivityLog> logActivity(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long sessionId,
            @Valid @RequestBody ActivityLogRequest request) {
        return ResponseEntity.ok(
                activityLogService.logActivity(
                        userDetails.getUsername(), sessionId, request));
    }

    @GetMapping("/session/{sessionId}")
    public ResponseEntity<List<ActivityLog>> getSessionLogs(
            @PathVariable Long sessionId) {
        return ResponseEntity.ok(activityLogService.getSessionLogs(sessionId));
    }
}