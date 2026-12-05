package com.melashvili.bank_backend.repositories;

import com.melashvili.bank_backend.model.entities.AnalysisResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AnalysisResultRepository extends JpaRepository<AnalysisResult, Long> {

    Optional<AnalysisResult> findFirstByUserIdOrderByIdDesc(Long userId);
}
