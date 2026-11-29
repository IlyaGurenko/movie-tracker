--liquibase formatted sql

--changeset illya:001-create-schema
CREATE SCHEMA IF NOT EXISTS movie_tracker;

--changeset ilya:002-init-table-users
CREATE TABLE IF NOT EXISTS movie_tracker.users
(
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL
);

--changeset ilya:003-init-table-movies
CREATE TABLE IF NOT EXISTS movie_tracker.movies
(
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    genre VARCHAR(100),
    release_year INT,
    rating INT,
    review VARCHAR(1000),
    user_id BIGINT NOT NULL REFERENCES movie_tracker.users(id) ON DELETE CASCADE
);