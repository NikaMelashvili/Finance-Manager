package com.melashvili.bank_backend.services;

import com.melashvili.bank_backend.exception.ApiException;
import com.melashvili.bank_backend.model.entities.User;
import com.melashvili.bank_backend.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;

    public User getUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("User not found."));
    }

    public Optional<byte[]> getProfilePicture(Long id) {
        return Optional.ofNullable(getUser(id).getProfilePicture());
    }
}
