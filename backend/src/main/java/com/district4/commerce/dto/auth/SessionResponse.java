package com.district4.commerce.dto.auth;

import com.district4.commerce.model.Role;
import com.district4.commerce.model.User;

/** The signed-in user as the frontend sees it. Never includes the password hash. */
public record SessionResponse(Long id, String email, String firstName, String lastName, Role role) {

    public static SessionResponse from(User user) {
        return new SessionResponse(
            user.getId(), user.getEmail(), user.getFirstName(), user.getLastName(), user.getRole());
    }
}
