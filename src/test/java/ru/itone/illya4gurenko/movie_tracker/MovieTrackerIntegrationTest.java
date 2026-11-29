package ru.itone.illya4gurenko.movie_tracker;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import ru.itone.illya4gurenko.movie_tracker.dto.movie.MovieRequest;
import ru.itone.illya4gurenko.movie_tracker.dto.security.AuthResponse;
import ru.itone.illya4gurenko.movie_tracker.dto.security.RegisterRequest;
import ru.itone.illya4gurenko.movie_tracker.security.RefreshTokenService;
import ru.itone.illya4gurenko.movie_tracker.security.TokenBlacklistService;
import ru.itone.illya4gurenko.movie_tracker.service.MovieCacheVersionService;
import tools.jackson.databind.ObjectMapper;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class MovieTrackerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private TokenBlacklistService tokenBlacklistService;

    @MockitoBean
    private RefreshTokenService refreshTokenService;

    @MockitoBean
    private MovieCacheVersionService movieCacheVersionService;

    @Test
    void getMoviesWithoutToken_shouldReturn401() throws Exception {
        mockMvc.perform(get("/api/movies"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void registerAndCreateMovie_shouldReturn201AndList() throws Exception {
        RegisterRequest request = new RegisterRequest("ilya", "password123");
        when(refreshTokenService.createRefreshToken("ilya")).thenReturn("refresh");

        String json = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();

        String token = objectMapper.readValue(json, AuthResponse.class).accessToken();

        MovieRequest movieRequest = new MovieRequest("QWE", "comedy", 2000, 8, "ahahahah");

        mockMvc.perform(post("/api/movies").header("Authorization", "Bearer " + token).contentType(MediaType.APPLICATION_JSON).content(objectMapper.
                writeValueAsString(movieRequest))).andExpect(status().isCreated());

        mockMvc.perform(get("/api/movies").header("Authorization", "Bearer " + token))
                .andExpect(jsonPath("$.content[0].title").value("QWE"))
                .andExpect(status().isOk());
    }

    @Test
    void blacklistedToken_shouldReturn401() throws Exception{
        RegisterRequest request = new RegisterRequest("gleb", "password123");
        when(refreshTokenService.createRefreshToken("gleb")).thenReturn("refresh");

        String json = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();

        String token = objectMapper.readValue(json, AuthResponse.class).accessToken();

        when(tokenBlacklistService.isTokenBlacklisted(token)).thenReturn(true);

        mockMvc.perform(get("/api/movies").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

}
