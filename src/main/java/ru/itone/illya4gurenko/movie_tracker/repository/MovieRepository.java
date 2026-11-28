package ru.itone.illya4gurenko.movie_tracker.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import ru.itone.illya4gurenko.movie_tracker.entity.Movie;

import java.util.Optional;

/**
 * Интерфейс обращения к таблице movies
 */
@Repository
public interface MovieRepository extends JpaRepository<Movie, Long> {
    Page<Movie> findAllByUserId(Long userId, Pageable pageable);
    Optional<Movie> findByIdAndUserId( Long id, Long userId);
    @Query("""
            SELECT m FROM Movie m WHERE m.user.id = :userId
            AND (:genre IS NULL OR LOWER(m.genre) = :genre)
            AND (:minRating IS NULL OR m.rating >= :minRating)
            """)
    Page<Movie> findAllByFilters(@Param("userId") Long userId, @Param("genre") String genre, @Param("minRating") Integer minRating, Pageable pageable);
}
