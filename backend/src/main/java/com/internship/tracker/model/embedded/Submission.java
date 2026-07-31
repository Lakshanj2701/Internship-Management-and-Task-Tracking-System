package com.internship.tracker.model.embedded;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Submission {

    private String repositoryLink;
    private String documentLink;
    private String notes;
    private Instant submittedAt;

}
