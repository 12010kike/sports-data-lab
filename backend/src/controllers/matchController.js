const matchService = require('../services/matchService');

/**
 * GET /api/matches
 * Query param opcional:
 *  - status: 'scheduled', 'finished' o 'cancelled'
 */
async function getMatches(req, res) {
  try {
    const { status } = req.query;
    const options = {};

    if (status) {
      options.status = status;
    }

    const matches = await matchService.getMatches(options);
    res.json(matches);
  } catch (error) {
    console.error('Error al obtener partidos:', error);
    res.status(500).json({ error: 'Error al obtener partidos' });
  }
}

/**
 * GET /api/matches/:id
 */
async function getMatchById(req, res) {
  try {
    const matchId = parseInt(req.params.id, 10);

    if (Number.isNaN(matchId)) {
      return res.status(400).json({ error: 'ID de partido inválido' });
    }

    const match = await matchService.getMatchById(matchId);

    if (!match) {
      return res.status(404).json({ error: 'Partido no encontrado' });
    }

    res.json(match);
  } catch (error) {
    console.error('Error al obtener partido por id:', error);
    res.status(500).json({ error: 'Error al obtener partido' });
  }
}

module.exports = {
  getMatches,
  getMatchById
};
