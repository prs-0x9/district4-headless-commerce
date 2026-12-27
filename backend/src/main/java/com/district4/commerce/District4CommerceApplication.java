package com.district4.commerce;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.retry.annotation.EnableRetry;
import org.springframework.scheduling.annotation.EnableScheduling;

// Accounts live in our own users table, so Spring's generated default user is switched off
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@EnableRetry
@EnableScheduling
public class District4CommerceApplication {
    public static void main(String[] args) {
        SpringApplication.run(District4CommerceApplication.class, args);
    }
}
