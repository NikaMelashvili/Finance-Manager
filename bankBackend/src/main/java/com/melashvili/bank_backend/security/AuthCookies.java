package com.melashvili.bank_backend.security;

import com.melashvili.bank_backend.config.AppProperties;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;

/**
 * Builds the HttpOnly cookie that carries the JWT. Scripts cannot read it, which
 * keeps the token out of reach of XSS.
 */
@Component
public class AuthCookies {

    public static final String NAME = "authToken";

    private final AppProperties properties;

    public AuthCookies(AppProperties properties) {
        this.properties = properties;
    }

    public ResponseCookie create(String token) {
        return build(token, properties.jwt().expiration());
    }

    public ResponseCookie clear() {
        return build("", Duration.ZERO);
    }

    private ResponseCookie build(String value, Duration maxAge) {
        return ResponseCookie.from(NAME, value)
                .httpOnly(true)
                .secure(properties.cookie().secure())
                .sameSite("Strict")
                .path("/")
                .maxAge(maxAge)
                .build();
    }
}
