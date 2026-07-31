package com.internship.tracker.model.embedded;

import com.internship.tracker.model.enums.ReviewAction;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Feedback {

    private String comment;
    private ReviewAction action;
    private String givenBy;
    private String givenByName;
    private Instant givenAt;

}
