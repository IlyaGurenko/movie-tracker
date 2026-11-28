package ru.itone.illya4gurenko.movie_tracker.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ru.itone.illya4gurenko.movie_tracker.dto.security.AuthResponse;
import ru.itone.illya4gurenko.movie_tracker.dto.security.LoginRequest;
import ru.itone.illya4gurenko.movie_tracker.dto.security.RefreshRequest;
import ru.itone.illya4gurenko.movie_tracker.dto.security.RegisterRequest;
import ru.itone.illya4gurenko.movie_tracker.service.AuthService;

/**
 * Контроллер аутентификации пользователя
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request){
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request){
        AuthResponse response = authService.login(request);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(@Valid @RequestBody RefreshRequest request){
        AuthResponse response = authService.refresh(request);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@RequestHeader("Authorization") String authHeader, @RequestBody(required = false) RefreshRequest request){
        authService.logout(authHeader, request);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
