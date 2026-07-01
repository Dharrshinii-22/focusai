package com.attention_span.backend.repository;

import com.attention_span.backend.entity.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    List<ActivityLog> findBySessionId(Long sessionId);
    List<ActivityLog> findByUserId(Long userId);
}