package com.melashvili.bank_backend.model.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.time.LocalDate;

/**
 * One month of a user's finances. All amounts are monthly figures, except the
 * balances (savings, credit usage, loan balance, investment portfolio).
 */
@Entity
@Getter
@Setter
@NoArgsConstructor
@Table(name = "user_data",
        uniqueConstraints = @UniqueConstraint(name = "uk_user_data_user_month",
                columnNames = {"user_id", "record_month"}))
public class FinancialData {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    /** First day of the month the record describes. */
    @Column(name = "record_month")
    private LocalDate recordMonth;

    private Double income;

    private Double savings;

    @Column(name = "credit_usage")
    private Double creditUsage;

    @Column(name = "loan_balance")
    private Double loanBalance;

    @Column(name = "investment_portfolio")
    private Double investmentPortfolio;

    @Column(name = "monthly_essentials")
    private Double monthlyEssentials;

    @Column(name = "monthly_discretionary")
    private Double monthlyDiscretionary;

    /** Derived: essentials + discretionary. */
    @Column(name = "monthly_spending")
    private Double monthlySpending;

    /** Derived: (loan balance + credit usage) / income. */
    @Column(name = "debt_to_income_ratio")
    private Double debtToIncomeRatio;

    private Integer age;

    @Column(name = "credit_score")
    private Integer creditScore;

    @Column(name = "risk_appetite")
    private String riskAppetite;

    @Column(name = "employment_status")
    private String employmentStatus;

    @Column(name = "education_level")
    private String educationLevel;

    @Column(name = "long_term_goals")
    private String longTermGoal;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private Instant updatedAt;
}
