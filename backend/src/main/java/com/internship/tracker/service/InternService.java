package com.internship.tracker.service;

import com.internship.tracker.dto.request.CreateInternRequest;
import com.internship.tracker.dto.request.UpdateInternRequest;
import com.internship.tracker.dto.request.UpdateOwnProfileRequest;
import com.internship.tracker.dto.response.InternResponse;
import com.internship.tracker.dto.response.PagedResponse;
import com.internship.tracker.exception.DuplicateResourceException;
import com.internship.tracker.exception.ResourceNotFoundException;
import com.internship.tracker.model.User;
import com.internship.tracker.model.enums.Role;
import com.internship.tracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InternService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final MongoTemplate mongoTemplate;

    public InternResponse createIntern(CreateInternRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new DuplicateResourceException("A user with email '" + request.email() + "' already exists");
        }

        User intern = User.builder()
                .fullName(request.fullName())
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                .role(Role.INTERN)
                .internId(request.internId())
                .phone(request.phone())
                .university(request.university())
                .startDate(request.startDate())
                .endDate(request.endDate())
                .active(true)
                .build();

        return InternResponse.from(userRepository.save(intern));
    }

    public PagedResponse<InternResponse> listInterns(String search, Boolean active, Pageable pageable) {
        Criteria criteria = Criteria.where("role").is(Role.INTERN);

        if (StringUtils.hasText(search)) {
            criteria.orOperator(
                    Criteria.where("fullName").regex(search, "i"),
                    Criteria.where("email").regex(search, "i"),
                    Criteria.where("internId").regex(search, "i")
            );
        }

        if (active != null) {
            criteria.and("active").is(active);
        }

        Query query = Query.query(criteria).with(pageable);
        List<InternResponse> content = mongoTemplate.find(query, User.class).stream()
                .map(InternResponse::from)
                .toList();
        long total = mongoTemplate.count(Query.query(criteria), User.class);

        Page<InternResponse> page = new PageImpl<>(content, pageable, total);
        return PagedResponse.of(page);
    }

    public InternResponse getIntern(String id) {
        return InternResponse.from(getInternEntity(id));
    }

    public InternResponse updateIntern(String id, UpdateInternRequest request) {
        User intern = getInternEntity(id);
        intern.setFullName(request.fullName());
        intern.setInternId(request.internId());
        intern.setPhone(request.phone());
        intern.setUniversity(request.university());
        intern.setStartDate(request.startDate());
        intern.setEndDate(request.endDate());
        return InternResponse.from(userRepository.save(intern));
    }

    public InternResponse updateStatus(String id, boolean active) {
        User intern = getInternEntity(id);
        intern.setActive(active);
        return InternResponse.from(userRepository.save(intern));
    }

    public InternResponse getOwnProfile(String internUserId) {
        return InternResponse.from(getInternEntity(internUserId));
    }

    public InternResponse updateOwnProfile(String internUserId, UpdateOwnProfileRequest request) {
        User intern = getInternEntity(internUserId);
        intern.setPhone(request.phone());
        intern.setUniversity(request.university());
        return InternResponse.from(userRepository.save(intern));
    }

    private User getInternEntity(String id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Intern not found with id: " + id));
        if (user.getRole() != Role.INTERN) {
            throw new ResourceNotFoundException("Intern not found with id: " + id);
        }
        return user;
    }

}
