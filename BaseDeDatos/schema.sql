-- ============================================================
-- Sports Data Lab - Esquema de Base de Datos (PostgreSQL)
-- Archivo: db/schema.sql
-- ============================================================

-- Opcional: borrar tablas si existen (para recrear el esquema desde cero)
DROP TABLE IF EXISTS saved_predictions;
DROP TABLE IF EXISTS player_stats;
DROP TABLE IF EXISTS matches;
DROP TABLE IF EXISTS players;
DROP TABLE IF EXISTS teams;

-- ============================================================
-- Tabla: teams (equipos)
-- ============================================================
CREATE TABLE teams (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    short_name VARCHAR(20),
    country VARCHAR(60),
    league VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índice para búsquedas frecuentes por nombre de equipo
CREATE INDEX idx_teams_name ON teams (name);

-- ============================================================
-- Tabla: players (jugadores)
-- ============================================================
CREATE TABLE players (
    id SERIAL PRIMARY KEY,
    team_id INTEGER REFERENCES teams (id) ON DELETE SET NULL,
    full_name VARCHAR(120) NOT NULL,
    position VARCHAR(30) NOT NULL,
    shirt_number INTEGER,
    nationality VARCHAR(60),
    date_of_birth DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices útiles para filtros en el ranking
CREATE INDEX idx_players_team_id ON players (team_id);
CREATE INDEX idx_players_position ON players (position);

-- ============================================================
-- Tabla: player_stats (estadísticas por jugador y temporada)
--
-- Este diseño asume estadísticas agregadas por temporada
-- (también serviría para "por torneo" si se utiliza el campo competition).
-- ============================================================
CREATE TABLE player_stats (
    id SERIAL PRIMARY KEY,
    player_id INTEGER NOT NULL REFERENCES players (id) ON DELETE CASCADE,
    season VARCHAR(20) NOT NULL,               -- Ejemplo: '2024-2025'
    competition VARCHAR(100),                  -- Liga, torneo, etc. (opcional)
    matches_played INTEGER NOT NULL DEFAULT 0,
    goals INTEGER NOT NULL DEFAULT 0,
    assists INTEGER NOT NULL DEFAULT 0,
    minutes_played INTEGER NOT NULL DEFAULT 0,
    yellow_cards INTEGER NOT NULL DEFAULT 0,
    red_cards INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (player_id, season, competition)
);

CREATE INDEX idx_player_stats_player_id ON player_stats (player_id);
CREATE INDEX idx_player_stats_season ON player_stats (season);

-- ============================================================
-- Tabla: matches (partidos)
--
-- Algunos partidos serán pasados (con goles cargados) y otros
-- futuros (goles NULL) para usarlos en la pantalla de predicción.
-- ============================================================
CREATE TABLE matches (
    id SERIAL PRIMARY KEY,
    home_team_id INTEGER NOT NULL REFERENCES teams (id) ON DELETE RESTRICT,
    away_team_id INTEGER NOT NULL REFERENCES teams (id) ON DELETE RESTRICT,
    match_date TIMESTAMPTZ NOT NULL,
    stadium VARCHAR(120),
    competition VARCHAR(100),
    status VARCHAR(20) NOT NULL DEFAULT 'scheduled', -- scheduled | finished | cancelled
    home_goals INTEGER,
    away_goals INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (home_team_id <> away_team_id),
    CHECK (status IN ('scheduled', 'finished', 'cancelled'))
);

-- Índices para listar partidos por fecha y estado
CREATE INDEX idx_matches_date ON matches (match_date);
CREATE INDEX idx_matches_status ON matches (status);

-- ============================================================
-- Tabla: saved_predictions (predicciones guardadas)
--
-- Esta tabla es opcional pero útil si quieres almacenar
-- las probabilidades calculadas para análisis futuro.
-- ============================================================
CREATE TABLE saved_predictions (
    id SERIAL PRIMARY KEY,
    match_id INTEGER NOT NULL REFERENCES matches (id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    model_version VARCHAR(50) DEFAULT 'v1.0',
    prob_home_win NUMERIC(5,4) NOT NULL,  -- [0, 1]
    prob_draw NUMERIC(5,4) NOT NULL,      -- [0, 1]
    prob_away_win NUMERIC(5,4) NOT NULL,  -- [0, 1]
    notes TEXT,
    CHECK (prob_home_win >= 0 AND prob_home_win <= 1),
    CHECK (prob_draw >= 0 AND prob_draw <= 1),
    CHECK (prob_away_win >= 0 AND prob_away_win <= 1),
    CHECK (prob_home_win + prob_draw + prob_away_win <= 1.001), -- tolerancia flotante
    CHECK (prob_home_win + prob_draw + prob_away_win >= 0.999)
);

CREATE INDEX idx_saved_predictions_match_id ON saved_predictions (match_id);
