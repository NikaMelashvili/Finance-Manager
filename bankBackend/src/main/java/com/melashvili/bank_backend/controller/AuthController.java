package com.melashvili.bank_backend.controller;

import com.melashvili.bank_backend.model.dto.LoginRequest;
import com.melashvili.bank_backend.model.dto.RegisterRequest;
import com.melashvili.bank_backend.model.dto.UserResponse;
import com.melashvili.bank_backend.model.entities.User;
import com.melashvili.bank_backend.security.AuthCookies;
import com.melashvili.bank_backend.services.AuthService;
import com.melashvili.bank_backend.services.JwtService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;
    private final AuthCookies authCookies;

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest request) {
        return withAuthCookie(HttpStatus.CREATED, authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponse> login(@Valid @RequestBody LoginRequest request) {
        return withAuthCookie(HttpStatus.OK, authService.login(request));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, authCookies.clear().toString())
                .build();
    }

    private ResponseEntity<UserResponse> withAuthCookie(HttpStatus status, User user) {
        String token = jwtService.generateToken(user.getId());
        return ResponseEntity.status(status)
                .header(HttpHeaders.SET_COOKIE, authCookies.create(token).toString())
                .body(UserResponse.from(user));
    }
}
