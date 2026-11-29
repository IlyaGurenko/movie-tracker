package ru.itone.illya4gurenko.movie_tracker.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.itone.illya4gurenko.movie_tracker.dto.movie.MovieRequest;
import ru.itone.illya4gurenko.movie_tracker.dto.movie.MovieResponse;
import ru.itone.illya4gurenko.movie_tracker.dto.movie.PageResponse;
import ru.itone.illya4gurenko.movie_tracker.entity.Movie;
import ru.itone.illya4gurenko.movie_tracker.entity.User;
import ru.itone.illya4gurenko.movie_tracker.exception.MovieNotFoundException;
import ru.itone.illya4gurenko.movie_tracker.repository.MovieRepository;
import ru.itone.illya4gurenko.movie_tracker.repository.UserRepository;

import java.util.ArrayList;
import java.util.stream.Collectors;

/**
 * Сервис crud-операций с фильмами
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class MovieService {

    private final UserRepository userRepository;
    private final MovieRepository movieRepository;
    private final MovieCacheVersionService movieCacheVersionService;

    /**
     * Метод получения всех фильмов с пагинацией и опциональными фильтрами
     */
    @Cacheable(value = "movies", key = "#username + ':' + (#genre ?: 'all') + ':' + (#minRating ?: 'all') + ':' + #pageable.pageNumber + ':' + #pageable.pageSize + ':' +#pageable.sort + ':v' + @movieCacheVersionService.getVersion(#username)")
    @Transactional(readOnly = true)
    public PageResponse<MovieResponse> getAllMovies(String username, String genre, Integer minRating, Pageable pageable){
        if(genre != null && !genre.isBlank()){
            genre = genre.trim().toLowerCase();
        }
        else{
            genre = null;
        }
        Page<Movie> moviePage =  movieRepository.findAllByFilters(findUserByUsername(username).getId(), genre, minRating, pageable);
        log.debug("получены фильмы, всего: {}", moviePage.getTotalElements());
        return new PageResponse<MovieResponse>(
                moviePage.getContent().stream().map(this::mapMovieToMovieResponse).collect(Collectors.toCollection(ArrayList::new)),
                pageable.getPageNumber(),
                pageable.getPageSize(),
                moviePage.getTotalElements(),
                moviePage.getTotalPages(),
                moviePage.isLast());

    }

    /**
     * Метод получения фильма по id
     */
    @Cacheable(value = "movie", key = "#id + ':' + #username")
    @Transactional(readOnly = true)
    public MovieResponse getMovieById(Long id, String username){
        User user = findUserByUsername(username);
        Movie movie = movieRepository.findByIdAndUserId(id, user.getId()).orElseThrow(() -> new MovieNotFoundException("фильм не найден"));
        log.debug("получен фильм c id: {}", id);
        return mapMovieToMovieResponse(movie);
    }

    /**
     * Метод добавления фильма
     */
    @Transactional
    public MovieResponse addMovie(MovieRequest request, String username){
        Movie movie = new Movie();
        movie.setTitle(request.title());
        movie.setGenre(request.genre());
        movie.setReleaseYear(request.releaseYear());
        movie.setRating(request.rating());
        movie.setReview(request.review());
        movie.setUser(findUserByUsername(username));
        log.info("фильм : {} добавлен", request.title());
        MovieResponse movieResponse = mapMovieToMovieResponse(movieRepository.save(movie));
        movieCacheVersionService.incrementVersion(username);
        return movieResponse;
    }

    /**
     * Метод обновления фильма
     */
    @CacheEvict(value = "movie", key = "#id + ':' + #username")
    @Transactional
    public MovieResponse updateMovie(Long id, MovieRequest request, String username){
        User user = findUserByUsername(username);
        Movie movie = movieRepository.findByIdAndUserId(id, user.getId()).orElseThrow(() -> new MovieNotFoundException("фильм не найден"));
        movie.setTitle(request.title());
        movie.setGenre(request.genre());
        movie.setReleaseYear(request.releaseYear());
        movie.setRating(request.rating());
        movie.setReview(request.review());
        log.info("фильм с id: {} обновлен", id);
        MovieResponse movieResponse = mapMovieToMovieResponse(movieRepository.save(movie));
        movieCacheVersionService.incrementVersion(username);
        return movieResponse;
    }

    /**
     * Метод удаления фильма
     */
    @CacheEvict(value = "movie", key = "#id + ':' + #username")
    @Transactional
    public void deleteMovie(Long id, String username){
        User user = findUserByUsername(username);
        Movie movie = movieRepository.findByIdAndUserId(id, user.getId()).orElseThrow(() -> new MovieNotFoundException("фильм не найден"));
        movieRepository.delete(movie);
        movieCacheVersionService.incrementVersion(username);
        log.info("фильм с id: {} удален", id);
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
