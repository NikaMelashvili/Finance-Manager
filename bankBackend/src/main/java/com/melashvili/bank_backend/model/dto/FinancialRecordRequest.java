package com.melashvili.bank_backend.model.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

/**
 * A month of financial data as entered by the user. Monthly spending and the
 * debt-to-income ratio are derived on the server.
 *
 * @param month any day in the month the record describes; stored as the 1st
 */
public record FinancialRecordRequest(
        @NotNull @PastOrPresent LocalDate month,
        @NotNull @PositiveOrZero Double income,
        @NotNull @PositiveOrZero Double savings,
        @NotNull @PositiveOrZero Double creditUsage,
        @NotNull @PositiveOrZero Double loanBalance,
        @NotNull @PositiveOrZero Double investmentPortfolio,
        @NotNull @PositiveOrZero Double monthlyEssentials,
        @NotNull @PositiveOrZero Double monthlyDiscretionary,
        @NotNull @Min(16) @Max(100) Integer age,
        @NotNull @Min(300) @Max(850) Integer creditScore,
        @NotNull @Pattern(regexp = FinanceOptions.RISK_APPETITE) String riskAppetite,
        @NotNull @Pattern(regexp = FinanceOptions.EMPLOYMENT_STATUS) String employmentStatus,
        @NotNull @Pattern(regexp = FinanceOptions.EDUCATION_LEVEL) String educationLevel,
        @NotNull @Pattern(regexp = FinanceOptions.LONG_TERM_GOAL) String longTermGoal) {
}
