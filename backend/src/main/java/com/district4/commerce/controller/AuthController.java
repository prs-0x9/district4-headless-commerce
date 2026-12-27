package com.district4.commerce.controller;

import com.district4.commerce.dto.auth.LoginRequest;
import com.district4.commerce.dto.auth.RegisterRequest;
import com.district4.commerce.dto.auth.SessionResponse;
import com.district4.commerce.model.User;
import com.district4.commerce.repository.UserRepository;
import com.district4.commerce.util.PasswordUtils;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(
    origins = {"http://localhost:3000", "http://localhost:3001"},
    allowedHeaders = "*",
    methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.OPTIONS}
)
public class AuthController {

    private final UserRepository userRepository;

    public AuthController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterRequest request) {
        String email = request.getEmail().toLowerCase().trim();

        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email already exists"));
        }

        User saved = userRepository.save(new User(
            email,
            PasswordUtils.hash(request.getPassword()),
            request.getFirstName(),
            request.getLastName()
        ));
        return ResponseEntity.status(HttpStatus.CREATED).body(
            new SessionResponse(saved.getId(), saved.getEmail(), saved.getFirstName(), saved.getLastName())
        );
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        String email = request.getEmail().toLowerCase().trim();
        Optional<User> found = userRepository.findByEmail(email);

        if (found.isEmpty() || !PasswordUtils.verify(request.getPassword(), found.get().getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                Map.of("message", "Invalid email or password")
            );
        }

        User user = found.get();
        return ResponseEntity.ok(
            new SessionResponse(user.getId(), user.getEmail(), user.getFirstName(), user.getLastName())
        );
    }
}
