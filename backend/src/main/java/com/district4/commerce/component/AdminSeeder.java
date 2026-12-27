package com.district4.commerce.component;

import com.district4.commerce.model.Role;
import com.district4.commerce.model.User;
import com.district4.commerce.repository.UserRepository;
import com.district4.commerce.util.PasswordUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.util.Optional;

/**
 * Creates the first admin from ADMIN_EMAIL and ADMIN_PASSWORD. Without them, no admin
 * exists: there is no default password, and registration only creates customers.
 */
@Component
public class AdminSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);
    private static final int MIN_PASSWORD_LENGTH = 12;

    private final UserRepository userRepository;
    private final String email;
    private final String password;

    public AdminSeeder(
            UserRepository userRepository,
            @Value("${app.admin.email:${ADMIN_EMAIL:}}") String email,
            @Value("${app.admin.password:${ADMIN_PASSWORD:}}") String password) {
        this.userRepository = userRepository;
        this.email = email.toLowerCase().trim();
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (email.isBlank() || password.isBlank()) {
            log.info("AdminSeeder: ADMIN_EMAIL and ADMIN_PASSWORD not set, skipping admin account");
            return;
        }
        if (password.length() < MIN_PASSWORD_LENGTH) {
            throw new IllegalStateException(
                "ADMIN_PASSWORD must be at least " + MIN_PASSWORD_LENGTH + " characters");
        }

        Optional<User> existing = userRepository.findByEmail(email);
        if (existing.isPresent()) {
            // Never promote an existing customer: anyone could have registered this address first.
            if (existing.get().getRole() != Role.ADMIN) {
                log.warn("AdminSeeder: ADMIN_EMAIL already belongs to a customer account, not promoting it");
            }
            return;
        }

        User admin = new User(email, PasswordUtils.hash(password), "Store", "Admin");
        admin.setRole(Role.ADMIN);
        userRepository.save(admin);
        log.info("AdminSeeder: admin account created");
    }
}
