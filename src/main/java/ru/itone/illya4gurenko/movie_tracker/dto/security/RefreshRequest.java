package ru.itone.illya4gurenko.movie_tracker.dto.security;

import jakarta.validation.constraints.NotBlank;

public record RefreshRequest(
        @NotBlank String refreshToken
) {
}
