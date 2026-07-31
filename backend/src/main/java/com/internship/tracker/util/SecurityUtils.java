package com.internship.tracker.util;

import com.internship.tracker.model.enums.Role;
import com.internship.tracker.security.UserPrincipal;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static UserPrincipal getCurrentPrincipal() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new AccessDeniedException("No authenticated user found");
        }
        return principal;
    }

    public static String getCurrentUserId() {
        return getCurrentPrincipal().getId();
    }

    public static Role getCurrentRole() {
        return getCurrentPrincipal().getRole();
    }

    public static boolean isAdmin() {
        return getCurrentRole() == Role.ADMIN;
    }

}
