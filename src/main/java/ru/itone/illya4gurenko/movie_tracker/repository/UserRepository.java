package ru.itone.illya4gurenko.movie_tracker.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.itone.illya4gurenko.movie_tracker.entity.User;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Boolean existsByUsername(String username);
}
