package ru.itone.illya4gurenko.movie_tracker.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.itone.illya4gurenko.movie_tracker.entity.Movie;

import java.util.List;
import java.util.Optional;

public interface MovieRepository extends JpaRepository<Movie, Long> {
    List<Movie> findAllByUserId(Long userId);
    Optional<Movie> findByIdAndUserId( Long id, Long userId);
}
