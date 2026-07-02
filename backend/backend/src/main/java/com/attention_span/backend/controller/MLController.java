package com.attention_span.backend.controller;

import com.attention_span.backend.service.MLService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ml")
@CrossOrigin(origins = "http://localhost:5173")
public class MLController {

    @Autowired
    private MLService mlService;

    @GetMapping("/predict")
    public ResponseEntity<Map<String, Object>> predict(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(mlService.getPrediction(userDetails.getUsername()));
    }
}