const playerService = require('../services/playerService');

/**
 * GET /api/players
 * Permite filtrar por:
 *  - season (ej: 2024-2025)
 *  - competition (ej: League)
 *  - teamId (id numérico de teams)
 *  - position (Forward, Midfielder, Goalkeeper, etc.)
 *
 * Devuelve una lista de jugadores (una fila por combinación jugador+stats)
 * ordenada por performance_index DESC.
 */
async function getPlayers(req, res) {
  try {
    const { season, competition, teamId, position } = req.query;

    const options = {};

    if (season) {
      options.season = season;
    }

    if (competition) {
      options.competition = competition;
    }

    if (teamId) {
      const parsedTeamId = parseInt(teamId, 10);
      if (!Number.isNaN(parsedTeamId)) {
        options.teamId = parsedTeamId;
      } else {
        return res.status(400).json({ error: 'teamId debe ser numérico' });
      }
    }

    if (position) {
      options.position = position;
    }

    const players = await playerService.getPlayersWithStats(options);
    res.json(players);
  } catch (error) {
    console.error('Error al obtener jugadores:', error);
    res.status(500).json({ error: 'Error al obtener jugadores' });
  }
}

/**
 * GET /api/players/:id
 * Devuelve el jugador y todas sus estadísticas disponibles,
 * incluyendo el índice de rendimiento por cada registro de stats.
 */
async function getPlayerById(req, res) {
  try {
    const playerId = parseInt(req.params.id, 10);

    if (Number.isNaN(playerId)) {
      return res.status(400).json({ error: 'ID de jugador inválido' });
    }

    const rows = await playerService.getPlayerByIdWithStats(playerId);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ error: 'Jugador no encontrado' });
    }

    const basicInfo = {
      id: rows[0].id,
      full_name: rows[0].full_name,
      position: rows[0].position,
      team_id: rows[0].team_id,
      team_name: rows[0].team_name,
      team_short_name: rows[0].team_short_name
    };

    const stats = rows
      .filter((r) => r.stats_id !== null)
      .map((r) => ({
        stats_id: r.stats_id,
        season: r.season,
        competition: r.competition,
        matches_played: r.matches_played,
        goals: r.goals,
        assists: r.assists,
        minutes_played: r.minutes_played,
        yellow_cards: r.yellow_cards,
        red_cards: r.red_cards,
        performance_index: r.performance_index
      }));

    res.json({
      ...basicInfo,
      stats
    });
  } catch (error) {
    console.error('Error al obtener jugador por id:', error);
    res.status(500).json({ error: 'Error al obtener jugador' });
  }
}

module.exports = {
  getPlayers,
  getPlayerById
};

