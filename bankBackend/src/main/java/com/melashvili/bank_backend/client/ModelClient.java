package com.melashvili.bank_backend.client;

import com.melashvili.bank_backend.config.AppProperties;
import com.melashvili.bank_backend.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.List;

/**
 * HTTP client for the Python prediction service (financeModel/app.py).
 * Sends all records in one batch request.
 */
@Component
public class ModelClient {

    private static final String UNAVAILABLE = "The analysis service is unavailable right now. Please try again later.";

    private final RestClient restClient;

    public ModelClient(AppProperties properties) {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(properties.model().timeout());
        requestFactory.setReadTimeout(properties.model().timeout());
        this.restClient = RestClient.builder()
                .baseUrl(properties.model().url().toString())
                .requestFactory(requestFactory)
                .build();
    }

    public List<Double> predict(List<ModelFeatures> records) {
        PredictionResponse response;
        try {
            response = restClient.post()
                    .uri("/predict")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(new PredictionRequest(records))
                    .retrieve()
                    .body(PredictionResponse.class);
        } catch (RestClientException e) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, UNAVAILABLE, e);
        }

        if (response == null || response.predictions() == null || response.predictions().size() != records.size()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, UNAVAILABLE,
                    new IllegalStateException("Unexpected model response: " + response));
        }
        return response.predictions();
    }

    record PredictionRequest(List<ModelFeatures> records) {
    }

    record PredictionResponse(List<Double> predictions) {
    }
}
