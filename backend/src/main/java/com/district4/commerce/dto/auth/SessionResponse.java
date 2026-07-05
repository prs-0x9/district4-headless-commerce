package com.district4.commerce.dto.auth;

public class SessionResponse {

    private final Long id;
    private final String email;
    private final String firstName;
    private final String lastName;

    public SessionResponse(Long id, String email, String firstName, String lastName) {
        this.id = id;
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
}
