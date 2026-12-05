package com.melashvili.bank_backend.model.dto;

import com.melashvili.bank_backend.model.entities.FinancialData;

import java.time.LocalDate;

public record FinancialRecordResponse(
        Long id,
        LocalDate month,
        Double income,
        Double savings,
        Double creditUsage,
        Double loanBalance,
        Double investmentPortfolio,
        Double monthlyEssentials,
        Double monthlyDiscretionary,
        Double monthlySpending,
        Double debtToIncomeRatio,
        Integer age,
        Integer creditScore,
        String riskAppetite,
        String employmentStatus,
        String educationLevel,
        String longTermGoal) {

    public static FinancialRecordResponse from(FinancialData data) {
        return new FinancialRecordResponse(
                data.getId(),
                data.getRecordMonth(),
                data.getIncome(),
                data.getSavings(),
                data.getCreditUsage(),
                data.getLoanBalance(),
                data.getInvestmentPortfolio(),
                data.getMonthlyEssentials(),
                data.getMonthlyDiscretionary(),
                data.getMonthlySpending(),
                data.getDebtToIncomeRatio(),
                data.getAge(),
                data.getCreditScore(),
                data.getRiskAppetite(),
                data.getEmploymentStatus(),
                data.getEducationLevel(),
                data.getLongTermGoal());
    }
}
