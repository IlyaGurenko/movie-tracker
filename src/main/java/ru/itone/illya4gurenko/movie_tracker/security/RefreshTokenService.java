package ru.itone.illya4gurenko.movie_tracker.security;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

/**
 * Сервис генерации долгоживущего токена
 */
@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    @Value("${jwt.refresh-expiration}")
    private long refreshExpiration;

    private final StringRedisTemplate redisTemplate;

    public String createRefreshToken(String username){
        String token = UUID.randomUUID().toString();
        redisTemplate.opsForValue().set("refresh:" + token, username, refreshExpiration, TimeUnit.MILLISECONDS);
        return token;
    }

    public Optional<String> getUsernameByToken(String token){
        return Optional.ofNullable(redisTemplate.opsForValue().get("refresh:" + token));
    }

    public void deleteRefreshToken(String token){
        redisTemplate.delete("refresh:" + token);
    }
}
