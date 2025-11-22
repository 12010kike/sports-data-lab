const pool = require('../config/db');
const { calculatePerformanceIndex } = require('../utils/performanceIndex');

/**
 * Obtiene jugadores junto con sus estadísticas por temporada y
 * calcula un índice de rendimiento (0–100) para cada fila.
 *
 * Filtros opcionales:
 *  - season
 *  - competition
 *  - teamId
 *  - position
 *
 * El resultado se devuelve ordenado por performance_index DESC.
 */
async function getPlayersWithStats(options = {}) {
  const { season, teamId, position, competition } = options;

  const values = [];
  const conditions = [];

  if (season) {
    values.push(season);
    conditions.push(`ps.season = $${values.length}`);
  }

  if (competition) {
    values.push(competition);
    conditions.push(`ps.competition = $${values.length}`);
  }

  if (teamId) {
    values.push(teamId);
    conditions.push(`p.team_id = $${values.length}`);
  }

  if (position) {
    values.push(position);
    conditions.push(`p.position = $${values.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const query = `
    SELECT
      p.id,
      p.full_name,
      p.position,
      p.team_id,
      t.name AS team_name,
      t.short_name AS team_short_name,
      ps.season,
      ps.competition,
      ps.matches_played,
      ps.goals,
      ps.assists,
      ps.minutes_played,
      ps.yellow_cards,
      ps.red_cards
    FROM players p
    JOIN teams t ON p.team_id = t.id
    LEFT JOIN player_stats ps ON ps.player_id = p.id
    ${whereClause}
  `;

  const result = await pool.query(query, values);

  // Calculamos el índice de rendimiento para cada fila
  const playersWithIndex = result.rows.map((row) => {
    const performanceIndex = calculatePerformanceIndex({
      goals: row.goals,
      assists: row.assists,
      minutes_played: row.minutes_played
    });

    return {
      ...row,
      performance_index: performanceIndex
    };
  });

  // Ordenar por índice de rendimiento DESC (ranking)
  playersWithIndex.sort((a, b) => b.performance_index - a.performance_index);

  return playersWithIndex;
}

/**
 * Obtiene un jugador por id junto con todas sus estadísticas.
 * Para cada registro de stats se calcula también el índice de rendimiento.
 */
async function getPlayerByIdWithStats(playerId) {
  const query = `
    SELECT
      p.id,
      p.full_name,
      p.position,
      p.team_id,
      t.name AS team_name,
      t.short_name AS team_short_name,
      ps.id AS stats_id,
      ps.season,
      ps.competition,
      ps.matches_played,
      ps.goals,
      ps.assists,
      ps.minutes_played,
      ps.yellow_cards,
      ps.red_cards
    FROM players p
    JOIN teams t ON p.team_id = t.id
    LEFT JOIN player_stats ps ON ps.player_id = p.id
    WHERE p.id = $1
    ORDER BY ps.season DESC NULLS LAST
  `;

  const result = await pool.query(query, [playerId]);

  if (result.rows.length === 0) {
    return null;
  }

  // Calculamos índice de rendimiento por cada fila de stats
  const enrichedRows = result.rows.map((row) => {
    if (row.stats_id === null) {
      // Jugador sin estadísticas asociadas
      return {
        ...row,
        performance_index: 0
      };
    }

    const performanceIndex = calculatePerformanceIndex({
      goals: row.goals,
      assists: row.assists,
      minutes_played: row.minutes_played
    });

    return {
      ...row,
      performance_index: performanceIndex
    };
  });

  return enrichedRows;
}

/**
 * Versión simple que devuelve solo datos básicos de jugadores, sin stats.
 */
async function getAllPlayers() {
  const query = `
    SELECT
      p.id,
      p.full_name,
      p.position,
      p.team_id,
      t.name AS team_name,
      t.short_name AS team_short_name
    FROM players p
    JOIN teams t ON p.team_id = t.id
    ORDER BY t.name ASC, p.full_name ASC
  `;

  const result = await pool.query(query);
  return result.rows;
}

module.exports = {
  getPlayersWithStats,
  getPlayerByIdWithStats,
  getAllPlayers
};

