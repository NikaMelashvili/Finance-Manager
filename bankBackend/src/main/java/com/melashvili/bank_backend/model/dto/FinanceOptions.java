package com.melashvili.bank_backend.model.dto;

/**
 * Allowed values for the categorical fields. They must match the categories the
 * prediction model was trained on (see financeModel/generate_csv.py).
 */
public final class FinanceOptions {

    public static final String RISK_APPETITE = "low|medium|high";
    public static final String EMPLOYMENT_STATUS = "full-time|part-time|self-employed|unemployed|retired";
    public static final String EDUCATION_LEVEL = "in school|high school|bachelor's|master's|phd";
    public static final String LONG_TERM_GOAL = "buy house|retirement|travel|invest more";

    private FinanceOptions() {
    }
}
