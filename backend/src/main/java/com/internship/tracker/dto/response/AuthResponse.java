package com.internship.tracker.dto.response;

public record AuthResponse(
        String token,
        String tokenType,
        long expiresIn,
        UserSummaryResponse user
) {
}
