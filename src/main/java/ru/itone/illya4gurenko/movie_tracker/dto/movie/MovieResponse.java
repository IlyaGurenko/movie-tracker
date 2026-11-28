package ru.itone.illya4gurenko.movie_tracker.dto.movie;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class MovieResponse{
    private Long id;
    private String title;
    private String genre;
    private Integer releaseYear;
    private Integer rating;
    private String review;
}


