package com.internship.tracker.repository;

import com.internship.tracker.model.User;
import com.internship.tracker.model.enums.Role;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    long countByRoleAndActiveTrue(Role role);

    long countByRole(Role role);

    List<User> findByIdIn(List<String> ids);

}
