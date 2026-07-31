package com.internship.tracker.controller;

import com.internship.tracker.config.CorsConfig;
import com.internship.tracker.config.SecurityConfig;
import com.internship.tracker.repository.UserRepository;
import com.internship.tracker.security.CustomUserDetailsService;
import com.internship.tracker.security.JwtAccessDeniedHandler;
import com.internship.tracker.security.JwtAuthenticationEntryPoint;
import com.internship.tracker.security.JwtAuthenticationFilter;
import com.internship.tracker.security.JwtService;
import com.internship.tracker.service.TaskService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(TaskController.class)
@Import({SecurityConfig.class, CorsConfig.class, JwtAuthenticationFilter.class, JwtAuthenticationEntryPoint.class,
        JwtAccessDeniedHandler.class, JwtService.class, CustomUserDetailsService.class})
class TaskControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private TaskService taskService;

    @MockBean
    private UserRepository userRepository;

    @Test
    void getTask_withoutToken_returnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/tasks/some-id"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "INTERN")
    void listTasks_asIntern_returnsForbidden() throws Exception {
        mockMvc.perform(get("/api/tasks"))
                .andExpect(status().isForbidden());
    }

}
