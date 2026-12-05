package com.melashvili.bank_backend.services;

import com.melashvili.bank_backend.client.ModelClient;
import com.melashvili.bank_backend.client.ModelFeatures;
import com.melashvili.bank_backend.exception.ApiException;
import com.melashvili.bank_backend.model.dto.AnalysisResponse;
import com.melashvili.bank_backend.model.entities.AnalysisResult;
import com.melashvili.bank_backend.model.entities.FinancialData;
import com.melashvili.bank_backend.repositories.AnalysisResultRepository;
import com.melashvili.bank_backend.repositories.FinancialDataRepository;
import com.melashvili.bank_backend.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AnalysisService {

    private final FinancialDataRepository financialDataRepository;
    private final AnalysisResultRepository analysisResultRepository;
    private final UserRepository userRepository;
    private final ModelClient modelClient;

    /**
     * Asks the model for a sustainable discretionary budget for each of the user's
     * last 12 months and stores the average. Deliberately not one transaction:
     * the HTTP call to the model should not hold a database connection open.
     */
    public AnalysisResponse analyse(Long userId) {
        List<FinancialData> records = financialDataRepository.findTop12ByUserIdOrderByRecordMonthDescIdDesc(userId);
        if (records.isEmpty()) {
            throw ApiException.badRequest("Add at least one month of financial data before running an analysis.");
        }

        List<Double> predictions = modelClient.predict(records.stream().map(ModelFeatures::from).toList());

        double recommended = round(average(predictions));
        double actual = round(average(records.stream().map(FinancialData::getMonthlyDiscretionary).toList()));

        AnalysisResult result = analysisResultRepository.save(
                new AnalysisResult(userRepository.getReferenceById(userId), recommended, actual, records.size()));
        return AnalysisResponse.from(result);
    }

    @Transactional(readOnly = true)
    public Optional<AnalysisResponse> latest(Long userId) {
        return analysisResultRepository.findFirstByUserIdOrderByIdDesc(userId).map(AnalysisResponse::from);
    }

    private static double average(List<Double> values) {
        return values.stream().filter(Objects::nonNull).mapToDouble(Double::doubleValue).average().orElse(0);
    }

    private static double round(double value) {
        return Math.round(value * 100) / 100.0;
    }
}
