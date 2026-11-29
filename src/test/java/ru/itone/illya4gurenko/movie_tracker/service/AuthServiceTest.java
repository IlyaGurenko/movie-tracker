package ru.itone.illya4gurenko.movie_tracker.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import ru.itone.illya4gurenko.movie_tracker.dto.security.AuthResponse;
import ru.itone.illya4gurenko.movie_tracker.dto.security.RefreshRequest;
import ru.itone.illya4gurenko.movie_tracker.dto.security.RegisterRequest;
import ru.itone.illya4gurenko.movie_tracker.entity.Role;
import ru.itone.illya4gurenko.movie_tracker.entity.User;
import ru.itone.illya4gurenko.movie_tracker.exception.UserAlreadyExistsException;
import ru.itone.illya4gurenko.movie_tracker.repository.UserRepository;
import ru.itone.illya4gurenko.movie_tracker.security.JwtService;
import ru.itone.illya4gurenko.movie_tracker.security.RefreshTokenService;
import ru.itone.illya4gurenko.movie_tracker.security.TokenBlacklistService;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private TokenBlacklistService tokenBlacklistService;

    @Mock
    private RefreshTokenService refreshTokenService;

    @InjectMocks
    private AuthService authService;

    @Test
    void register_success() {
        RegisterRequest request = new RegisterRequest("ilya", "password123");

        when(userRepository.existsByUsername("ilya")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("pass");
        when(jwtService.generateToken("ilya")).thenReturn("access");
        when(refreshTokenService.createRefreshToken("ilya")).thenReturn("refresh");

        AuthResponse response = authService.register(request);

        assertAll(
                () -> assertEquals("access", response.accessToken(), "токен доступа"),
                () -> assertEquals("refresh", response.refreshToken(), "токен обновления")
        );

        verify(userRepository).save(any(User.class));
    }

    @Test
    void register_userAlreadyExists() {
        RegisterRequest request = new RegisterRequest("ilya", "password123");

        when(userRepository.existsByUsername("ilya")).thenReturn(true);

        assertThrows(UserAlreadyExistsException.class, () -> authService.register(request));

        verify(userRepository, never()).save(any());
    }

    @Test
    void refresh_success() {
        RefreshRequest request = new RefreshRequest("old");
        User user = new User(15L, "ilya", "123123123", Role.ROLE_USER);

        when(refreshTokenService.getUsernameByToken(request.refreshToken())).thenReturn(Optional.of("ilya"));
        when(jwtService.generateToken("ilya")).thenReturn("access");
        when(refreshTokenService.createRefreshToken("ilya")).thenReturn("refresh");
        when(userRepository.findByUsername("ilya")).thenReturn(Optional.of(user));

        AuthResponse response = authService.refresh(request);

        assertAll(
                () -> assertEquals("access", response.accessToken(), "токен доступа"),
                () -> assertEquals("refresh", response.refreshToken(), "токен обновления")
        );

        verify(refreshTokenService).deleteRefreshToken("old");
    }

    @Test
    void refresh_invalidToken() {
        RefreshRequest request = new RefreshRequest("bad");

        when(refreshTokenService.getUsernameByToken("bad")).thenReturn(Optional.empty());

        assertThrows(BadCredentialsException.class, () -> authService.refresh(request));

        verify(refreshTokenService, never()).deleteRefreshToken(any());
    }
}
