package ru.itone.illya4gurenko.movie_tracker.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MovieCacheVersionService {

    private final StringRedisTemplate redisTemplate;

    public long getVersion(String username){
        String val = redisTemplate.opsForValue().get("movies:version:" + username);
        return val == null ? 1L : Long.parseLong(val);
    }

    public void incrementVersion(String username){
        redisTemplate.opsForValue().increment("movies:version:" + username);
    }
}
