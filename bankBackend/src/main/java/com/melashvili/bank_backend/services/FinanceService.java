package com.melashvili.bank_backend.services;

import com.melashvili.bank_backend.exception.ApiException;
import com.melashvili.bank_backend.model.dto.FinancialRecordRequest;
import com.melashvili.bank_backend.model.dto.FinancialRecordResponse;
import com.melashvili.bank_backend.model.entities.FinancialData;
import com.melashvili.bank_backend.repositories.FinancialDataRepository;
import com.melashvili.bank_backend.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class FinanceService {

    private final FinancialDataRepository financialDataRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<FinancialRecordResponse> list(Long userId) {
        return financialDataRepository.findByUserIdOrderByRecordMonthDescIdDesc(userId).stream()
                .map(FinancialRecordResponse::from)
                .toList();
    }

    public FinancialRecordResponse create(Long userId, FinancialRecordRequest request) {
        LocalDate month = request.month().withDayOfMonth(1);
        if (financialDataRepository.existsByUserIdAndRecordMonth(userId, month)) {
            throw duplicateMonth();
        }
        FinancialData data = new FinancialData();
        data.setUser(userRepository.getReferenceById(userId));
        apply(data, request, month);
        return FinancialRecordResponse.from(financialDataRepository.save(data));
    }

    public FinancialRecordResponse update(Long userId, Long recordId, FinancialRecordRequest request) {
        FinancialData data = findOwned(userId, recordId);
        LocalDate month = request.month().withDayOfMonth(1);
        if (financialDataRepository.existsByUserIdAndRecordMonthAndIdNot(userId, month, recordId)) {
            throw duplicateMonth();
        }
        apply(data, request, month);
        return FinancialRecordResponse.from(financialDataRepository.saveAndFlush(data));
    }

    public void delete(Long userId, Long recordId) {
        financialDataRepository.delete(findOwned(userId, recordId));
    }

    private FinancialData findOwned(Long userId, Long recordId) {
        // Looking up by id AND owner means another user's record is indistinguishable from a missing one.
        return financialDataRepository.findByIdAndUserId(recordId, userId)
                .orElseThrow(() -> ApiException.notFound("Financial record not found."));
    }

    private static ApiException duplicateMonth() {
        return ApiException.conflict("You already have a record for that month. Edit it instead.");
    }

    private static void apply(FinancialData data, FinancialRecordRequest r, LocalDate month) {
        data.setRecordMonth(month);
        data.setIncome(r.income());
        data.setSavings(r.savings());
        data.setCreditUsage(r.creditUsage());
        data.setLoanBalance(r.loanBalance());
        data.setInvestmentPortfolio(r.investmentPortfolio());
        data.setMonthlyEssentials(r.monthlyEssentials());
        data.setMonthlyDiscretionary(r.monthlyDiscretionary());
        data.setMonthlySpending(r.monthlyEssentials() + r.monthlyDiscretionary());
        data.setDebtToIncomeRatio(r.income() > 0
                ? Math.round((r.loanBalance() + r.creditUsage()) / r.income() * 100) / 100.0
                : null);
        data.setAge(r.age());
        data.setCreditScore(r.creditScore());
        data.setRiskAppetite(r.riskAppetite());
        data.setEmploymentStatus(r.employmentStatus());
        data.setEducationLevel(r.educationLevel());
        data.setLongTermGoal(r.longTermGoal());
    }
}
