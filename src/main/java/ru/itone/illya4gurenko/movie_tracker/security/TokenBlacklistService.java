package ru.itone.illya4gurenko.movie_tracker.security;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

/**
 * Сервис черного списка токенов
 */
@Service
@RequiredArgsConstructor
public class TokenBlacklistService {

    private final StringRedisTemplate redisTemplate;

    public void blacklistToken(String token, long ttlMillis){
        if(ttlMillis > 0){
            redisTemplate.opsForValue().set("blacklist:" + token, "revoked", ttlMillis, TimeUnit.MILLISECONDS);
        }
    }

    public Boolean isTokenBlacklisted(String token){
        return Boolean.TRUE.equals(redisTemplate.hasKey("blacklist:" + token));
    }
}
