const pool = require('../config/db');
const matchService = require('./matchService');
const { calculatePerformanceIndex } = require('../utils/performanceIndex');

/**
 * Calcula la fuerza de un equipo (0–100) como el promedio
 * del índice de rendimiento de sus jugadores para una
 * temporada y competición dadas.
 *
 * Si no hay estadísticas, devuelve 50 (fuerza neutra).
 */
async function getTeamStrength(teamId, options = {}) {
  const { season, competition } = options;

  const query = `
    SELECT
      p.id AS player_id,
      ps.goals,
      ps.assists,
      ps.minutes_played
    FROM players p
    JOIN player_stats ps ON ps.player_id = p.id
    WHERE p.team_id = $1
      AND ($2::text IS NULL OR ps.season = $2)
      AND ($3::text IS NULL OR ps.competition = $3)
  `;

  const values = [teamId, season || null, competition || null];

  const result = await pool.query(query, values);

  if (result.rows.length === 0) {
    // Sin datos: asumimos fuerza neutra
    return 50;
  }

  let totalIndex = 0;

  for (const row of result.rows) {
    const index = calculatePerformanceIndex({
      goals: row.goals,
      assists: row.assists,
      minutes_played: row.minutes_played
    });
    totalIndex += index;
  }

  const averageIndex = totalIndex / result.rows.length;
  return averageIndex;
}

/**
 * Dado un matchId, calcula las probabilidades de:
 *  - victoria local
 *  - empate
 *  - victoria visitante
 *
 * Usa la fuerza promedio de las plantillas (0–100) y
 * una probabilidad fija de empate.
 */
async function predictMatchOutcome(matchId, options = {}) {
  const { season, competition } = options;

  const match = await matchService.getMatchById(matchId);

  if (!match) {
    throw new Error('Partido no encontrado');
  }

  const homeStrength = await getTeamStrength(match.home_team_id, {
    season,
    competition
  });

  const awayStrength = await getTeamStrength(match.away_team_id, {
    season,
    competition
  });

  // Caso extremo: sin datos para ninguno
  if (homeStrength <= 0 && awayStrength <= 0) {
    return {
      match,
      model: {
        version: 'v1.0-rule-based',
        season: season || null,
        competition: competition || null,
        note: 'Sin datos de estadisticas; probabilidades neutrales'
      },
      strengths: {
        home_strength: 50,
        away_strength: 50
      },
      probabilities: {
        home_win: 1 / 3,
        draw: 1 / 3,
        away_win: 1 / 3
      }
    };
  }

  const totalStrength = homeStrength + awayStrength;

  const baseHome = homeStrength / totalStrength;
  const baseAway = awayStrength / totalStrength;

  // Probabilidad base de empate (ajustable)
  const drawBase = 0.25;
  const factor = 1 - drawBase; // 0.75

  let probHome = factor * baseHome;
  let probAway = factor * baseAway;
  let probDraw = drawBase;

  // Normalizamos por seguridad para que sumen 1
  const sum = probHome + probAway + probDraw;
  probHome /= sum;
  probAway /= sum;
  probDraw /= sum;

  // Redondeamos a 4 decimales
  const round4 = (x) => Math.round(x * 10000) / 10000;

  return {
    match,
    model: {
      version: 'v1.0-rule-based',
      season: season || null,
      competition: competition || null,
      note: 'Modelo basado en fuerza relativa promedio de plantillas'
    },
    strengths: {
      home_strength: round4(homeStrength),
      away_strength: round4(awayStrength)
    },
    probabilities: {
      home_win: round4(probHome),
      draw: round4(probDraw),
      away_win: round4(probAway)
    }
  };
}

module.exports = {
  getTeamStrength,
  predictMatchOutcome
};
