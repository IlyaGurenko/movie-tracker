package ru.itone.illya4gurenko.movie_tracker.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import ru.itone.illya4gurenko.movie_tracker.entity.Movie;

import java.util.Optional;

public interface MovieRepository extends JpaRepository<Movie, Long> {
    Page<Movie> findAllByUserId(Long userId, Pageable pageable);
    Optional<Movie> findByIdAndUserId( Long id, Long userId);
}
