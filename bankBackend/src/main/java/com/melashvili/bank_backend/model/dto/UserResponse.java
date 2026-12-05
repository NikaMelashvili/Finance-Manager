package com.melashvili.bank_backend.model.dto;

import com.melashvili.bank_backend.model.entities.User;

import java.time.Instant;

public record UserResponse(Long id, String email, boolean hasProfilePicture, Instant createdAt) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getEmail(), user.getProfilePicture() != null, user.getCreatedAt());
    }
}
