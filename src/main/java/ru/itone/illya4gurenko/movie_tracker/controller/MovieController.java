package ru.itone.illya4gurenko.movie_tracker.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import ru.itone.illya4gurenko.movie_tracker.dto.movie.MovieRequest;
import ru.itone.illya4gurenko.movie_tracker.dto.movie.MovieResponse;
import ru.itone.illya4gurenko.movie_tracker.dto.movie.PageResponse;
import ru.itone.illya4gurenko.movie_tracker.service.MovieService;

/**
 * Контроллер crud-операций с фильмами
 */
@RestController
@RequestMapping("/api/movies")
@RequiredArgsConstructor
public class MovieController {

    private final MovieService movieService;

    @GetMapping()
    public ResponseEntity<PageResponse<MovieResponse>> getAllMovie(Authentication authentication,
                                                                   @PageableDefault(size = 10) Pageable pageable,
                                                                   @RequestParam(required = false) String genre,
                                                                   @RequestParam(required = false) Integer minRating) {
        return ResponseEntity.status(HttpStatus.OK).body(movieService.getAllMovies(authentication.getName(), genre, minRating, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MovieResponse> getMovieById(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.status(HttpStatus.OK).body(movieService.getMovieById(id, authentication.getName()));
    }

    @PostMapping()
    public ResponseEntity<MovieResponse> addMovie(@Valid @RequestBody MovieRequest request, Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED).body(movieService.addMovie(request, authentication.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MovieResponse> updateMovie(@PathVariable Long id, @Valid @RequestBody MovieRequest request, Authentication authentication) {
        return ResponseEntity.status(HttpStatus.OK).body(movieService.updateMovie(id, request, authentication.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMovie(@PathVariable Long id, Authentication authentication) {
        movieService.deleteMovie(id, authentication.getName());
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
