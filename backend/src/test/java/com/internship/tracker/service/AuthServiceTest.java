package com.internship.tracker.service;

import com.internship.tracker.dto.request.LoginRequest;
import com.internship.tracker.dto.response.AuthResponse;
import com.internship.tracker.model.User;
import com.internship.tracker.model.enums.Role;
import com.internship.tracker.repository.UserRepository;
import com.internship.tracker.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    @Test
    void login_throwsBadCredentials_whenUserDoesNotExist() {
        when(userRepository.findByEmail("missing@x.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authService.login(new LoginRequest("missing@x.com", "pass")))
                .isInstanceOf(BadCredentialsException.class);
    }

    @Test
    void login_throwsBadCredentials_whenPasswordDoesNotMatch() {
        User user = User.builder().email("x@x.com").password("hashed").active(true).role(Role.ADMIN).build();
        when(userRepository.findByEmail("x@x.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", "hashed")).thenReturn(false);

        assertThatThrownBy(() -> authService.login(new LoginRequest("x@x.com", "wrong")))
                .isInstanceOf(BadCredentialsException.class);
    }

    @Test
    void login_throwsAccessDenied_whenAccountIsDeactivated() {
        User user = User.builder().email("x@x.com").password("hashed").active(false).role(Role.INTERN).build();
        when(userRepository.findByEmail("x@x.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("pass", "hashed")).thenReturn(true);

        assertThatThrownBy(() -> authService.login(new LoginRequest("x@x.com", "pass")))
                .isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void login_returnsToken_onSuccessfulAuthentication() {
        User user = User.builder().id("u1").fullName("Admin").email("x@x.com")
                .password("hashed").active(true).role(Role.ADMIN).build();
        when(userRepository.findByEmail("x@x.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("pass", "hashed")).thenReturn(true);
        when(jwtService.generateToken(anyString(), any(Map.class))).thenReturn("signed-token");
        when(jwtService.getExpirationMs()).thenReturn(86400000L);

        AuthResponse response = authService.login(new LoginRequest("x@x.com", "pass"));

        assertThat(response.token()).isEqualTo("signed-token");
        assertThat(response.user().email()).isEqualTo("x@x.com");
        assertThat(response.user().role()).isEqualTo(Role.ADMIN);
    }

}
