package com.internship.tracker.dto.response;

import com.internship.tracker.model.User;

import java.time.Instant;
import java.time.LocalDate;

public record InternResponse(
        String id,
        String fullName,
        String email,
        String internId,
        String phone,
        String university,
        LocalDate startDate,
        LocalDate endDate,
        boolean active,
        Instant createdAt,
        Instant updatedAt
) {

    public static InternResponse from(User user) {
        return new InternResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getInternId(),
                user.getPhone(),
                user.getUniversity(),
                user.getStartDate(),
                user.getEndDate(),
                user.isActive(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }

}
