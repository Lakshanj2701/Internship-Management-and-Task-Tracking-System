package com.internship.tracker.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secret", "unit-test-secret-key-at-least-32-characters-long");
        ReflectionTestUtils.setField(jwtService, "expirationMs", 3600000L);
        ReflectionTestUtils.invokeMethod(jwtService, "init");
    }

    @Test
    void generateAndParseToken_roundTrips() {
        String token = jwtService.generateToken("user@example.com", Map.of("role", "ADMIN"));

        assertThat(jwtService.extractUsername(token)).isEqualTo("user@example.com");
        assertThat(jwtService.isTokenValid(token, "user@example.com")).isTrue();
    }

    @Test
    void isTokenValid_returnsFalse_forExpiredToken() {
        ReflectionTestUtils.setField(jwtService, "expirationMs", -1000L);
        String token = jwtService.generateToken("user@example.com", Map.of());

        assertThat(jwtService.isTokenValid(token, "user@example.com")).isFalse();
    }

    @Test
    void isTokenValid_returnsFalse_forMismatchedUsername() {
        String token = jwtService.generateToken("user@example.com", Map.of());

        assertThat(jwtService.isTokenValid(token, "someone-else@example.com")).isFalse();
    }

}
