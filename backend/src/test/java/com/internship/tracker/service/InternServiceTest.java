package com.internship.tracker.service;

import com.internship.tracker.dto.request.CreateInternRequest;
import com.internship.tracker.dto.response.InternResponse;
import com.internship.tracker.exception.DuplicateResourceException;
import com.internship.tracker.model.User;
import com.internship.tracker.model.enums.Role;
import com.internship.tracker.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class InternServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private MongoTemplate mongoTemplate;

    @InjectMocks
    private InternService internService;

    @Test
    void createIntern_throwsDuplicateResource_whenEmailAlreadyExists() {
        when(userRepository.existsByEmail("existing@intern.com")).thenReturn(true);

        CreateInternRequest request = new CreateInternRequest(
                "Existing Intern", "existing@intern.com", "Password123", null, null, null, null, null);

        assertThatThrownBy(() -> internService.createIntern(request))
                .isInstanceOf(DuplicateResourceException.class);
    }

    @Test
    void createIntern_savesEncodedPasswordAndInternRole_whenEmailIsNew() {
        when(userRepository.existsByEmail("new@intern.com")).thenReturn(false);
        when(passwordEncoder.encode("Password123")).thenReturn("hashed-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CreateInternRequest request = new CreateInternRequest(
                "New Intern", "new@intern.com", "Password123", "IT21009999", null, null, null, null);

        InternResponse response = internService.createIntern(request);

        assertThat(response.email()).isEqualTo("new@intern.com");
        assertThat(response.internId()).isEqualTo("IT21009999");
        verify(userRepository).save(argThatUser());
    }

    private User argThatUser() {
        return org.mockito.ArgumentMatchers.argThat(u ->
                u.getPassword().equals("hashed-password") && u.getRole() == Role.INTERN);
    }

}
