package com.melashvili.bank_backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.net.URI;
import java.time.Duration;
import java.util.List;

/**
 * Typed view of the {@code app.*} properties in application.properties.
 */
@ConfigurationProperties("app")
public record AppProperties(Jwt jwt, Cookie cookie, Cors cors, Model model) {

    public record Jwt(String secret, Duration expiration) {
    }

    public record Cookie(boolean secure) {
    }

    public record Cors(List<String> allowedOrigins) {
    }

    public record Model(URI url, Duration timeout) {
    }
}
