package com.district4.commerce.controller;

import com.district4.commerce.dto.auth.LoginRequest;
import com.district4.commerce.dto.auth.RegisterRequest;
import com.district4.commerce.dto.auth.SessionResponse;
import com.district4.commerce.model.User;
import com.district4.commerce.repository.UserRepository;
import com.district4.commerce.util.PasswordUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

/** Registration, login and the current session. Logout is configured in SecurityConfig. */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final SecurityContextRepository contextRepository;

    public AuthController(UserRepository userRepository, SecurityContextRepository contextRepository) {
        this.userRepository = userRepository;
        this.contextRepository = contextRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(
            @Valid @RequestBody RegisterRequest body,
            HttpServletRequest request, HttpServletResponse response) {
        String email = body.getEmail().toLowerCase().trim();

        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email already exists"));
        }

        // User defaults to the CUSTOMER role. The request has no role field to tamper with.
        User saved = userRepository.save(new User(
            email,
            PasswordUtils.hash(body.getPassword()),
            body.getFirstName(),
            body.getLastName()
        ));
        startSession(saved, request, response);
        return ResponseEntity.status(HttpStatus.CREATED).body(SessionResponse.from(saved));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest body,
            HttpServletRequest request, HttpServletResponse response) {
        String email = body.getEmail().toLowerCase().trim();
        Optional<User> found = userRepository.findByEmail(email);

        if (found.isEmpty() || !PasswordUtils.verify(body.getPassword(), found.get().getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                Map.of("message", "Invalid email or password")
            );
        }

        startSession(found.get(), request, response);
        return ResponseEntity.ok(SessionResponse.from(found.get()));
    }

    /** Who is signed in. Returns 204 for visitors, so the frontend can ask without causing an error. */
    @GetMapping("/me")
    public ResponseEntity<SessionResponse> currentUser(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.noContent().build();
        }
        return userRepository.findByEmail(authentication.getName())
            .map(user -> ResponseEntity.ok(SessionResponse.from(user)))
            .orElseGet(() -> ResponseEntity.noContent().build());
    }

    private void startSession(User user, HttpServletRequest request, HttpServletResponse response) {
        // A new ID on login stops an attacker from reusing one they planted earlier (session fixation)
        if (request.getSession(false) != null) {
            request.changeSessionId();
        }
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(
            user.getEmail(), null, AuthorityUtils.createAuthorityList("ROLE_" + user.getRole().name())));
        SecurityContextHolder.setContext(context);
        contextRepository.saveContext(context, request, response);
    }
}
