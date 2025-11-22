-- Limpiar tablas y reiniciar IDs
TRUNCATE TABLE saved_predictions, player_stats, matches, players, teams
RESTART IDENTITY CASCADE;

-- ============================================================
-- 1. Equipos (teams)
-- ============================================================
INSERT INTO teams (name, short_name, country, league)
VALUES
    ('FC Barcelona',    'BAR', 'Spain',   'La Liga'),
    ('Real Madrid',     'RMA', 'Spain',   'La Liga'),
    ('Manchester City', 'MCI', 'England', 'Premier League'),
    ('Bayern Munich',   'FCB', 'Germany', 'Bundesliga');

-- En este punto, los IDs generados automáticamente serán:
-- 1: FC Barcelona
-- 2: Real Madrid
-- 3: Manchester City
-- 4: Bayern Munich

-- ============================================================
-- 2. Jugadores (players)
--    3 jugadores por equipo: delantero, mediocampista, portero
-- ============================================================
INSERT INTO players (team_id, full_name, position, shirt_number, nationality, date_of_birth)
VALUES
    -- FC Barcelona (team_id = 1)
    (1, 'Robert Lewandowski',    'Forward',     9,  'Poland',    '1988-08-21'),
    (1, 'Pedri Gonzalez',        'Midfielder',  8,  'Spain',     '2002-11-25'),
    (1, 'Marc-Andre ter Stegen', 'Goalkeeper',  1,  'Germany',   '1992-04-30'),

    -- Real Madrid (team_id = 2)
    (2, 'Vinicius Junior',       'Forward',     7,  'Brazil',    '2000-07-12'),
    (2, 'Jude Bellingham',       'Midfielder',  5,  'England',   '2003-06-29'),
    (2, 'Thibaut Courtois',      'Goalkeeper',  1,  'Belgium',   '1992-05-11'),

    -- Manchester City (team_id = 3)
    (3, 'Erling Haaland',        'Forward',     9,  'Norway',    '2000-07-21'),
    (3, 'Kevin De Bruyne',       'Midfielder', 17,  'Belgium',   '1991-06-28'),
    (3, 'Ederson Moraes',        'Goalkeeper', 31,  'Brazil',    '1993-08-17'),

    -- Bayern Munich (team_id = 4)
    (4, 'Harry Kane',            'Forward',    10,  'England',   '1993-07-28'),
    (4, 'Jamal Musiala',         'Midfielder', 42,  'Germany',   '2003-02-26'),
    (4, 'Manuel Neuer',          'Goalkeeper', 1,   'Germany',   '1986-03-27');

-- IDs esperados para players (en este orden):
--  1: Lewandowski
--  2: Pedri
--  3: Ter Stegen
--  4: Vinicius
--  5: Bellingham
--  6: Courtois
--  7: Haaland
--  8: De Bruyne
--  9: Ederson
-- 10: Kane
-- 11: Musiala
-- 12: Neuer

-- ============================================================
-- 3. Estadísticas de jugadores por temporada (player_stats)
--    Temporada 2024-2025, datos ficticios pero razonables
-- ============================================================
INSERT INTO player_stats (
    player_id, season, competition,
    matches_played, goals, assists, minutes_played,
    yellow_cards, red_cards
)
VALUES
    -- FC Barcelona
    (1, '2024-2025', 'League', 30, 22,  5, 2500, 3, 0),  -- Lewandowski
    (2, '2024-2025', 'League', 28,  6,  9, 2300, 5, 0),  -- Pedri
    (3, '2024-2025', 'League', 34,  0,  0, 3060, 1, 0),  -- Ter Stegen

    -- Real Madrid
    (4, '2024-2025', 'League', 29, 18, 10, 2400, 4, 0),  -- Vinicius
    (5, '2024-2025', 'League', 27, 17,  8, 2350, 5, 0),  -- Bellingham
    (6, '2024-2025', 'League', 30,  0,  0, 2700, 2, 0),  -- Courtois

    -- Manchester City
    (7, '2024-2025', 'League', 31, 25,  4, 2600, 3, 0),  -- Haaland
    (8, '2024-2025', 'League', 24,  9, 15, 2100, 4, 0),  -- De Bruyne
    (9, '2024-2025', 'League', 33,  0,  0, 2970, 3, 0),  -- Ederson

    -- Bayern Munich
    (10, '2024-2025', 'League', 30, 23,  6, 2500, 2, 0), -- Kane
    (11, '2024-2025', 'League', 26, 11,  7, 2200, 3, 0), -- Musiala
    (12, '2024-2025', 'League', 32,  0,  0, 2880, 1, 0); -- Neuer

-- ============================================================
-- 4. Partidos (matches)
--    Algunos finalizados (finished) y otros programados (scheduled)
-- ============================================================
INSERT INTO matches (
    home_team_id, away_team_id, match_date,
    stadium, competition, status,
    home_goals, away_goals
)
VALUES
    -- Partidos ya jugados
    (1, 2, '2024-10-20 20:00:00+00', 'Spotify Camp Nou', 'La Liga', 'finished', 2, 1),
    (3, 4, '2024-11-15 19:45:00+00', 'Etihad Stadium',   'Champions League', 'finished', 3, 2),

    -- Partidos futuros (sin goles, status = scheduled)
    (1, 3, '2025-02-10 20:00:00+00', 'Spotify Camp Nou', 'Champions League', 'scheduled', NULL, NULL),
    (2, 4, '2025-02-20 20:00:00+00', 'Santiago Bernabeu', 'Champions League', 'scheduled', NULL, NULL);

-- IDs esperados para matches:
-- 1: Barcelona vs Real Madrid (finished)
-- 2: Manchester City vs Bayern (finished)
-- 3: Barcelona vs Manchester City (scheduled)
-- 4: Real Madrid vs Bayern (scheduled)

-- ============================================================
-- 5. Predicciones guardadas (saved_predictions)
--    Ejemplo de probabilidades ya calculadas para partidos futuros
-- ============================================================
INSERT INTO saved_predictions (
    match_id, model_version,
    prob_home_win, prob_draw, prob_away_win,
    notes
)
VALUES
    -- Para el partido 3: Barcelona vs Manchester City
    (3, 'v1.0', 0.4500, 0.2500, 0.3000, 'Prediccion inicial basada en fuerza promedio de plantillas'),

    -- Para el partido 4: Real Madrid vs Bayern
    (4, 'v1.0', 0.4000, 0.3000, 0.3000, 'Prediccion inicial basada en rendimiento actual de equipos');