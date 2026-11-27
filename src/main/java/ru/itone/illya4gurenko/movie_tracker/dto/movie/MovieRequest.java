package ru.itone.illya4gurenko.movie_tracker.dto.movie;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MovieRequest(
        @NotBlank
        String title,
        String genre,
        @Min(1800)
        @Max(2100)
        Integer releaseYear,
        @Min(1)
        @Max(10)
        Integer rating,
        @Size(max = 1000)
        String review
) {
}
