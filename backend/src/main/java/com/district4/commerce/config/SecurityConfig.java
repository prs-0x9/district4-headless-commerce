package com.district4.commerce.config;

import jakarta.servlet.DispatcherType;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;

import static org.springframework.security.web.util.matcher.AntPathRequestMatcher.antMatcher;

/**
 * Session-based security. Anything not listed below is denied, so a new endpoint
 * stays closed until someone decides who may call it.
 */
@Configuration
public class SecurityConfig {

    @Bean
    public SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http, SecurityContextRepository contextRepository) throws Exception {

        // The frontend reads the XSRF-TOKEN cookie and echoes it in a header.
        // A null attribute name makes Spring send the cookie on every first visit.
        CsrfTokenRequestAttributeHandler csrfHandler = new CsrfTokenRequestAttributeHandler();
        csrfHandler.setCsrfRequestAttributeName(null);

        http
            .authorizeHttpRequests(auth -> auth
                .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()

                // Admin only
                .requestMatchers(antMatcher(HttpMethod.GET, "/api/orders")).hasRole("ADMIN")
                .requestMatchers(antMatcher(HttpMethod.PATCH, "/api/orders/*/status")).hasRole("ADMIN")
                .requestMatchers(antMatcher(HttpMethod.POST, "/api/products/sync")).hasRole("ADMIN")

                // Any signed-in customer
                .requestMatchers(antMatcher(HttpMethod.POST, "/api/orders")).authenticated()
                .requestMatchers(antMatcher(HttpMethod.GET, "/api/orders/mine")).authenticated()
                .requestMatchers(antMatcher(HttpMethod.POST, "/api/checkout/**")).authenticated()

                // Public
                .requestMatchers(antMatcher(HttpMethod.GET, "/api/products/**")).permitAll()
                .requestMatchers(antMatcher("/api/auth/**")).permitAll()
                .requestMatchers(antMatcher(HttpMethod.POST, "/api/webhooks/stripe")).permitAll()

                .anyRequest().denyAll())
            .csrf(csrf -> csrf
                .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                .csrfTokenRequestHandler(csrfHandler)
                // Stripe can't send our token. The webhook checks Stripe's signature instead.
                .ignoringRequestMatchers(antMatcher("/api/webhooks/stripe")))
            .securityContext(context -> context.securityContextRepository(contextRepository))
            .requestCache(cache -> cache.disable())
            .exceptionHandling(errors -> errors
                .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
            .logout(logout -> logout
                .logoutUrl("/api/auth/logout")
                .deleteCookies("JSESSIONID")
                .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)));

        return http.build();
    }
}
