package ru.itone.illya4gurenko.movie_tracker.dto.security;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        String role) {
}
