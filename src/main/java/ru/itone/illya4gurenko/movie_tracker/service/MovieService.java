package ru.itone.illya4gurenko.movie_tracker.service;

import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.itone.illya4gurenko.movie_tracker.dto.movie.MovieRequest;
import ru.itone.illya4gurenko.movie_tracker.dto.movie.MovieResponse;
import ru.itone.illya4gurenko.movie_tracker.entity.Movie;
import ru.itone.illya4gurenko.movie_tracker.entity.User;
import ru.itone.illya4gurenko.movie_tracker.exception.MovieNotFoundException;
import ru.itone.illya4gurenko.movie_tracker.repository.MovieRepository;
import ru.itone.illya4gurenko.movie_tracker.repository.UserRepository;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MovieService {

    private final UserRepository userRepository;
    private final MovieRepository movieRepository;

    @Cacheable(value = "movies", key = "#username")
    @Transactional(readOnly = true)
    public List<MovieResponse> getAllMovies(String username){
        List<Movie> movies =  movieRepository.findAllByUserId(findUserByUsername(username).getId());
        return movies.stream().map(this::mapMovieToMovieResponse).collect(Collectors.toCollection(ArrayList::new));
    }

    @CacheEvict(value = "movies", key = "#username")
    @Transactional
    public MovieResponse addMovie(MovieRequest request, String username){
        Movie movie = new Movie();
        movie.setTitle(request.title());
        movie.setGenre(request.genre());
        movie.setReleaseYear(request.releaseYear());
        movie.setRating(request.rating());
        movie.setReview(request.review());
        movie.setUser(findUserByUsername(username));
        return mapMovieToMovieResponse(movieRepository.save(movie));
    }

    @CacheEvict(value = "movies", key = "#username")
    @Transactional
    public MovieResponse updateMovie(Long id, MovieRequest request, String username){
        User user = findUserByUsername(username);
        Movie movie = movieRepository.findByIdAndUserId(id, user.getId()).orElseThrow(() -> new MovieNotFoundException("фильм не найден"));
        movie.setTitle(request.title());
        movie.setGenre(request.genre());
        movie.setReleaseYear(request.releaseYear());
        movie.setRating(request.rating());
        movie.setReview(request.review());
        return mapMovieToMovieResponse(movieRepository.save(movie));
    }

    @CacheEvict(value = "movies", key = "#username")
    @Transactional
    public void deleteMovie(Long id, String username){
        User user = findUserByUsername(username);
        Movie movie = movieRepository.findByIdAndUserId(id, user.getId()).orElseThrow(() -> new MovieNotFoundException("фильм не найден"));
        movieRepository.delete(movie);
    }

    private User findUserByUsername(String username){
        return userRepository.findByUsername(username).orElseThrow(() -> new UsernameNotFoundException(username));
    }

    private MovieResponse mapMovieToMovieResponse(Movie movie){
        return new MovieResponse(
                movie.getId(),
                movie.getTitle(),
                movie.getGenre(),
                movie.getReleaseYear(),
                movie.getRating(),
                movie.getReview()
        );
    }
}
