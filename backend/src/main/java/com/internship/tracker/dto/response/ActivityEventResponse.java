package com.internship.tracker.dto.response;

import java.time.Instant;

public record ActivityEventResponse(
        String type,
        String description,
        String actorName,
        Instant timestamp
) {
}
