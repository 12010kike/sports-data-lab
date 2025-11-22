const pool = require('../config/db');

/**
 * Obtiene partidos con nombres de equipos, filtrando opcionalmente por estado.
 * status puede ser: 'scheduled', 'finished', 'cancelled'.
 */
async function getMatches(options = {}) {
  const { status } = options;

  const values = [];
  let whereClause = '';

  if (status) {
    values.push(status);
    whereClause = `WHERE m.status = $1`;
  }

  const query = `
    SELECT
      m.id,
      m.match_date,
      m.stadium,
      m.competition,
      m.status,
      m.home_team_id,
      ht.name AS home_team_name,
      ht.short_name AS home_team_short_name,
      m.away_team_id,
      at.name AS away_team_name,
      at.short_name AS away_team_short_name,
      m.home_goals,
      m.away_goals
    FROM matches m
    JOIN teams ht ON m.home_team_id = ht.id
    JOIN teams at ON m.away_team_id = at.id
    ${whereClause}
    ORDER BY m.match_date ASC
  `;

  const result = await pool.query(query, values);
  return result.rows;
}

/**
 * Obtiene un partido específico por id, con nombres de equipos.
 */
async function getMatchById(matchId) {
  const query = `
    SELECT
      m.id,
      m.match_date,
      m.stadium,
      m.competition,
      m.status,
      m.home_team_id,
      ht.name AS home_team_name,
      ht.short_name AS home_team_short_name,
      m.away_team_id,
      at.name AS away_team_name,
      at.short_name AS away_team_short_name,
      m.home_goals,
      m.away_goals
    FROM matches m
    JOIN teams ht ON m.home_team_id = ht.id
    JOIN teams at ON m.away_team_id = at.id
    WHERE m.id = $1
  `;

  const result = await pool.query(query, [matchId]);
  return result.rows[0] || null;
}

module.exports = {
  getMatches,
  getMatchById
};
