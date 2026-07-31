package com.internship.tracker.dto.response;

import com.internship.tracker.model.enums.Role;

public record UserSummaryResponse(
        String id,
        String fullName,
        String email,
        Role role
) {
}
