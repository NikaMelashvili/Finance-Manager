package com.melashvili.bank_backend.client;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.melashvili.bank_backend.model.entities.FinancialData;

/**
 * The raw inputs the prediction service expects, in its snake_case format.
 * The service derives its own engineered features (e.g. debt-to-income).
 */
public record ModelFeatures(
        Double income,
        Double savings,
        @JsonProperty("credit_usage") Double creditUsage,
        @JsonProperty("loan_balance") Double loanBalance,
        @JsonProperty("investment_portfolio") Double investmentPortfolio,
        @JsonProperty("monthly_essentials") Double monthlyEssentials,
        Integer age,
        @JsonProperty("credit_score") Integer creditScore,
        @JsonProperty("risk_appetite") String riskAppetite,
        @JsonProperty("employment_status") String employmentStatus,
        @JsonProperty("education_level") String educationLevel,
        @JsonProperty("long_term_goals") String longTermGoal) {

    public static ModelFeatures from(FinancialData d) {
        return new ModelFeatures(
                d.getIncome(),
                d.getSavings(),
                d.getCreditUsage(),
                d.getLoanBalance(),
                d.getInvestmentPortfolio(),
                d.getMonthlyEssentials(),
                d.getAge(),
                d.getCreditScore(),
                d.getRiskAppetite(),
                d.getEmploymentStatus(),
                d.getEducationLevel(),
                d.getLongTermGoal());
    }
}
