package ru.itone.illya4gurenko.movie_tracker.config;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import ru.itone.illya4gurenko.movie_tracker.entity.Role;
import ru.itone.illya4gurenko.movie_tracker.entity.User;
import ru.itone.illya4gurenko.movie_tracker.repository.UserRepository;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${admin.login:admin}")
    private String login;

    @Value("${admin.password:admin123}")
    private String password;

    @Bean
    CommandLineRunner initAdmin(){
        return args -> {
            if (!userRepository.existsByUsername(login)) {
                User admin = new User();
                admin.setUsername(login);
                admin.setPassword(passwordEncoder.encode(password));
                admin.setRole(Role.ROLE_ADMIN);
                userRepository.save(admin);
            }
        };
    }

}
