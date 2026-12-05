package com.melashvili.bank_backend.services;

import com.melashvili.bank_backend.exception.ApiException;
import com.melashvili.bank_backend.model.dto.LoginRequest;
import com.melashvili.bank_backend.model.dto.RegisterRequest;
import com.melashvili.bank_backend.model.entities.User;
import com.melashvili.bank_backend.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public User register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with this email already exists.");
        }

        byte[] picture = request.profilePicture() == null || request.profilePicture().length == 0
                ? null
                : ProfilePictures.normalize(request.profilePicture());

        return userRepository.save(new User(email, passwordEncoder.encode(request.password()), picture));
    }

    @Transactional(readOnly = true)
    public User login(LoginRequest request) {
        String email = normalizeEmail(request.email());
        // Throws BadCredentialsException on a wrong email or password.
        authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(email, request.password()));
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));
    }

    private static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
