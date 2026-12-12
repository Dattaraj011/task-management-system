package com.example.taskmanagement.dto;

public class AuthResponseDTO {

    private String token;
    private Long id;
    private String name;
    private String email;

    public AuthResponseDTO(String token, Long id, String name, String email) {
        this.token = token;
        this.id = id;
        this.name = name;
        this.email = email;
    }

    public String getToken() {
        return token;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }
}