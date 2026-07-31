package com.internship.tracker.service;

import com.internship.tracker.dto.request.LoginRequest;
import com.internship.tracker.dto.response.AuthResponse;
import com.internship.tracker.dto.response.UserSummaryResponse;
import com.internship.tracker.model.User;
import com.internship.tracker.repository.UserRepository;
import com.internship.tracker.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        if (!user.isActive()) {
            throw new AccessDeniedException("Account is deactivated");
        }

        String token = jwtService.generateToken(user.getEmail(), Map.of(
                "role", user.getRole().name(),
                "uid", user.getId()
        ));

        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs() / 1000, toSummary(user));
    }

    public UserSummaryResponse toSummary(User user) {
        return new UserSummaryResponse(user.getId(), user.getFullName(), user.getEmail(), user.getRole());
    }

}
