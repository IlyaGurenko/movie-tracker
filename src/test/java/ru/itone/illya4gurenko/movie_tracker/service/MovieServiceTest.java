package ru.itone.illya4gurenko.movie_tracker.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import ru.itone.illya4gurenko.movie_tracker.dto.movie.MovieRequest;
import ru.itone.illya4gurenko.movie_tracker.dto.movie.MovieResponse;
import ru.itone.illya4gurenko.movie_tracker.dto.movie.PageResponse;
import ru.itone.illya4gurenko.movie_tracker.entity.Movie;
import ru.itone.illya4gurenko.movie_tracker.entity.Role;
import ru.itone.illya4gurenko.movie_tracker.entity.User;
import ru.itone.illya4gurenko.movie_tracker.exception.MovieNotFoundException;
import ru.itone.illya4gurenko.movie_tracker.repository.MovieRepository;
import ru.itone.illya4gurenko.movie_tracker.repository.UserRepository;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class MovieServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private MovieRepository movieRepository;

    @InjectMocks
    private MovieService movieService;

    @Mock
    private MovieCacheVersionService movieCacheVersionService;

    @Test
    void getAllMovies_shouldNormalizeGenreAndReturnPage() {
        User user = new User(15L, "ilya", "123123123", Role.ROLE_USER);
        Movie movie = new Movie(15L, "movie", "sci-fi", 1999, 10, "", user);
        Pageable pageable = PageRequest.of(0, 10);
        Page<Movie> moviePage = new PageImpl<>(List.of(movie), pageable, 1);

        when(userRepository.findByUsername("ilya")).thenReturn(Optional.of(user));
        when(movieRepository.findAllByFilters(user.getId(), "sci-fi", null, pageable)).thenReturn(moviePage);

        PageResponse<MovieResponse> movies = movieService.getAllMovies(user.getUsername(), "  Sci-Fi  ", null, pageable);

        assertAll(
                () -> assertEquals(1, movies.getContent().size()),
                () -> assertEquals("movie", movies.getContent().getFirst().getTitle())
        );

        verify(movieRepository).findAllByFilters(user.getId(), "sci-fi", null, pageable);
    }

    @Test
    void getMovieById_success() {
        User user = new User(15L, "ilya", "123123123", Role.ROLE_USER);
        Movie movie = new Movie(15L, "movie", "sci-fi", 1999, 10, "", user);
        when(userRepository.findByUsername("ilya")).thenReturn(Optional.of(user));
        when(movieRepository.findByIdAndUserId(15L, 15L)).thenReturn(Optional.of(movie));

        MovieResponse mov = movieService.getMovieById(15L, "ilya");

        assertEquals("movie", mov.getTitle());

        verify(movieRepository).findByIdAndUserId(15L, 15L);
    }

    @Test
    void updateMovie_notFound_shouldThrow() {
        User user = new User(15L, "ilya", "123123123", Role.ROLE_USER);
        MovieRequest movieRequest = new MovieRequest("movie", "sci-fi", 1999, 10, "");
        when(userRepository.findByUsername("ilya")).thenReturn(Optional.of(user));
        when(movieRepository.findByIdAndUserId(15L, 15L)).thenReturn(Optional.empty());

        assertThrows(MovieNotFoundException.class, () -> movieService.updateMovie(15L, movieRequest, "ilya"));

        verify(movieRepository, never()).save(any());
    }

    @Test
    void deleteMovie_success() {
        User user = new User(15L, "ilya", "123123123", Role.ROLE_USER);
        Movie movie = new Movie(15L, "movie", "sci-fi", 1999, 10, "", user);
        when(userRepository.findByUsername("ilya")).thenReturn(Optional.of(user));
        when(movieRepository.findByIdAndUserId(15L, 15L)).thenReturn(Optional.of(movie));

        movieService.deleteMovie(15L, "ilya");

        verify(movieRepository).delete(movie);
    }
}
