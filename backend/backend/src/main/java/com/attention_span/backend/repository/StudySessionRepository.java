package com.attention_span.backend.repository;

import com.attention_span.backend.entity.StudySession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudySessionRepository extends JpaRepository<StudySession, Long> {
    List<StudySession> findByUserId(Long userId);
    Optional<StudySession> findByUserIdAndStatus(Long userId, String status);
}