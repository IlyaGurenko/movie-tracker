package ru.itone.illya4gurenko.movie_tracker.dto.movie;

public record MovieResponse(
        Long id,
        String title,
        String genre,
        Integer releaseYear,
        Integer rating,
        String review)
{}
