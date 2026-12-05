package com.melashvili.bank_backend.security;

import com.melashvili.bank_backend.model.entities.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/**
 * The security principal for a logged-in user. Controllers receive it through
 * {@code @AuthenticationPrincipal}, so every request is scoped to its own user.
 */
public record AuthenticatedUser(Long id, String email, String passwordHash) implements UserDetails {

    public static AuthenticatedUser from(User user) {
        return new AuthenticatedUser(user.getId(), user.getEmail(), user.getPassword());
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of();
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }
}
