const pool = require('../config/db');

// Obtiene todos los equipos ordenados alfabéticamente
async function getAllTeams() {
  const query = `
    SELECT id, name, short_name, country, league
    FROM teams
    ORDER BY name ASC
  `;

  const result = await pool.query(query);
  return result.rows;
}

// Obtiene un equipo por id
async function getTeamById(id) {
  const query = `
    SELECT id, name, short_name, country, league
    FROM teams
    WHERE id = $1
  `;

  const result = await pool.query(query, [id]);
  return result.rows[0] || null;
}

module.exports = {
  getAllTeams,
  getTeamById
};
