package com.attention_span.backend.repository;

import com.attention_span.backend.entity.Recommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface RecommendationRepository extends JpaRepository<Recommendation, Long> {
    List<Recommendation> findByUserId(Long userId);
    Optional<Recommendation> findTopByUserIdOrderByCreatedAtDesc(Long userId);
}