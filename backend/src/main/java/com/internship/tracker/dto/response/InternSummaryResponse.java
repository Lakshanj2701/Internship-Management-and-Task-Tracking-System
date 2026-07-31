package com.internship.tracker.dto.response;

import com.internship.tracker.model.User;

public record InternSummaryResponse(
        String id,
        String fullName,
        String email,
        String internId
) {

    public static InternSummaryResponse from(User user) {
        return new InternSummaryResponse(user.getId(), user.getFullName(), user.getEmail(), user.getInternId());
    }

}
