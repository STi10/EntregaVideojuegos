-- ============================================================
--  init.sql  —  Catálogo de videojuegos
--  Crea las 3 tablas del sistema: users, studios y games.
--  Ejecutar sobre una base de datos PostgreSQL ya creada:
--    psql -U postgres -d games_catalog -f sql/init.sql
-- ============================================================

-- Se eliminan primero para poder re-ejecutar el script sin errores.
-- El orden importa: games depende de studios.
DROP TABLE IF EXISTS games;
DROP TABLE IF EXISTS studios;
DROP TABLE IF EXISTS users;

-- ------------------------------------------------------------
--  Usuarios del sistema (registro y autenticación)
-- ------------------------------------------------------------
CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
--  Estudios de desarrollo de videojuegos
-- ------------------------------------------------------------
CREATE TABLE studios (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(150) NOT NULL,
    country       VARCHAR(100),
    founded_year  INTEGER,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
--  Videojuegos publicados.
--  Relación N:1 con studios mediante la clave foránea studio_id.
--  ON DELETE RESTRICT: no se puede borrar un estudio que aún
--  tenga juegos asociados (la API lo traduce a un 409 Conflict).
-- ------------------------------------------------------------
CREATE TABLE games (
    id           SERIAL PRIMARY KEY,
    title        VARCHAR(200) NOT NULL,
    genre        VARCHAR(100),
    release_year INTEGER,
    price        NUMERIC(6, 2),
    studio_id    INTEGER NOT NULL REFERENCES studios(id) ON DELETE RESTRICT,
    created_at   TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Índice sobre la FK para acelerar los JOIN y los filtros por estudio.
CREATE INDEX idx_games_studio_id ON games(studio_id);

-- ------------------------------------------------------------
--  Datos de ejemplo (opcional, útil para probar los GET públicos)
-- ------------------------------------------------------------
INSERT INTO studios (name, country, founded_year) VALUES
    ('Nintendo EPD',   'Japón',   2015),
    ('CD Projekt Red', 'Polonia', 2002),
    ('Santa Monica',   'EE. UU.', 1999);

INSERT INTO games (title, genre, release_year, price, studio_id) VALUES
    ('The Legend of Zelda: Tears of the Kingdom', 'Aventura', 2023, 69.99, 1),
    ('The Witcher 3: Wild Hunt',                  'RPG',      2015, 29.99, 2),
    ('Cyberpunk 2077',                            'RPG',      2020, 49.99, 2),
    ('God of War Ragnarök',                       'Acción',   2022, 59.99, 3);
