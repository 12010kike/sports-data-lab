const predictionService = require('../services/predictionService');

/**
 * GET /api/predictions/:matchId
 * Query params opcionales:
 *  - season (ej: 2024-2025)
 *  - competition (ej: League)
 *
 * Ejemplo:
 *  /api/predictions/3?season=2024-2025&competition=League
 */
async function getPredictionForMatch(req, res) {
  try {
    const matchId = parseInt(req.params.matchId, 10);

    if (Number.isNaN(matchId)) {
      return res.status(400).json({ error: 'ID de partido inválido' });
    }

    const { season, competition } = req.query;

    const prediction = await predictionService.predictMatchOutcome(matchId, {
      season,
      competition
    });

    res.json(prediction);
  } catch (error) {
    console.error('Error al calcular la predicción del partido:', error);
    if (error.message === 'Partido no encontrado') {
      return res.status(404).json({ error: 'Partido no encontrado' });
    }
    res.status(500).json({ error: 'Error al calcular la predicción del partido' });
  }
}

module.exports = {
  getPredictionForMatch
};
