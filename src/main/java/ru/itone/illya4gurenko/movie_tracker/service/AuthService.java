package ru.itone.illya4gurenko.movie_tracker.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import ru.itone.illya4gurenko.movie_tracker.dto.security.AuthResponse;
import ru.itone.illya4gurenko.movie_tracker.dto.security.LoginRequest;
import ru.itone.illya4gurenko.movie_tracker.dto.security.RegisterRequest;
import ru.itone.illya4gurenko.movie_tracker.entity.Role;
import ru.itone.illya4gurenko.movie_tracker.entity.User;
import ru.itone.illya4gurenko.movie_tracker.exception.UserAlreadyExistsException;
import ru.itone.illya4gurenko.movie_tracker.repository.UserRepository;
import ru.itone.illya4gurenko.movie_tracker.security.JwtService;
import ru.itone.illya4gurenko.movie_tracker.security.TokenBlacklistService;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final TokenBlacklistService tokenBlacklistService;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.username())) {
            throw new UserAlreadyExistsException("пользователь существует");
        }

        User newUser = new User();
        newUser.setUsername(request.username());
        newUser.setPassword(passwordEncoder.encode(request.password()));
        newUser.setRole(Role.ROLE_USER);

        userRepository.save(newUser);

        return new AuthResponse(jwtService.generateToken(request.username()));
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username(), request.password()));

        return new AuthResponse(jwtService.generateToken(request.username()));
    }

    public void logout(String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            long ttlMillis = jwtService.extractExpiration(token).getTime() - System.currentTimeMillis();
            tokenBlacklistService.blacklistToken(token, ttlMillis);
        }
    }
}
