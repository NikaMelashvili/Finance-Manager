package com.melashvili.bank_backend.model.dto;

import com.melashvili.bank_backend.model.entities.AnalysisResult;

import java.time.Instant;
import java.util.Locale;

public record AnalysisResponse(
        Long id,
        double recommendedDiscretionary,
        double actualDiscretionary,
        int monthsAnalysed,
        String message,
        Instant createdAt) {

    public static AnalysisResponse from(AnalysisResult result) {
        return new AnalysisResponse(
                result.getId(),
                result.getRecommendedDiscretionary(),
                result.getActualDiscretionary(),
                result.getMonthsAnalysed(),
                buildMessage(result),
                result.getCreatedAt());
    }

    private static String buildMessage(AnalysisResult r) {
        String period = r.getMonthsAnalysed() == 1 ? "month" : r.getMonthsAnalysed() + " months";
        double difference = r.getActualDiscretionary() - r.getRecommendedDiscretionary();
        String comparison;
        if (Math.abs(difference) < 1) {
            comparison = "That is right in line with your actual spending.";
        } else if (difference > 0) {
            comparison = String.format(Locale.US,
                    "You spent %,.0f GEL on average, %,.0f GEL over that budget.",
                    r.getActualDiscretionary(), difference);
        } else {
            comparison = String.format(Locale.US,
                    "You spent %,.0f GEL on average, %,.0f GEL under that budget.",
                    r.getActualDiscretionary(), -difference);
        }
        return String.format(Locale.US,
                "Based on your last %s of data, a sustainable discretionary budget for you is about %,.0f GEL per month. %s",
                period, r.getRecommendedDiscretionary(), comparison);
    }
}
