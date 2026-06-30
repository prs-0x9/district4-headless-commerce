package com.district4.commerce;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.retry.annotation.EnableRetry;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableRetry
@EnableScheduling
public class District4CommerceApplication {
    public static void main(String[] args) {
        SpringApplication.run(District4CommerceApplication.class, args);
    }
}
