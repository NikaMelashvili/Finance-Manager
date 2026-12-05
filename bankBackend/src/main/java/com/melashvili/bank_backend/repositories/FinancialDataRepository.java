package com.melashvili.bank_backend.repositories;

import com.melashvili.bank_backend.model.entities.FinancialData;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface FinancialDataRepository extends JpaRepository<FinancialData, Long> {

    List<FinancialData> findByUserIdOrderByRecordMonthDescIdDesc(Long userId);

    List<FinancialData> findTop12ByUserIdOrderByRecordMonthDescIdDesc(Long userId);

    Optional<FinancialData> findByIdAndUserId(Long id, Long userId);

    boolean existsByUserIdAndRecordMonth(Long userId, LocalDate recordMonth);

    boolean existsByUserIdAndRecordMonthAndIdNot(Long userId, LocalDate recordMonth, Long id);
}
