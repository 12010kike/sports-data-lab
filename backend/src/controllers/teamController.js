const teamService = require('../services/teamService');

async function getAllTeams(req, res) {
  try {
    const teams = await teamService.getAllTeams();
    res.json(teams);
  } catch (error) {
    console.error('Error al obtener equipos:', error);
    res.status(500).json({ error: 'Error al obtener equipos' });
  }
}

async function getTeamById(req, res) {
  try {
    const id = parseInt(req.params.id, 10);

    if (Number.isNaN(id)) {
      return res.status(400).json({ error: 'ID de equipo inválido' });
    }

    const team = await teamService.getTeamById(id);

    if (!team) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    res.json(team);
  } catch (error) {
    console.error('Error al obtener equipo por id:', error);
    res.status(500).json({ error: 'Error al obtener equipo' });
  }
}

module.exports = {
  getAllTeams,
  getTeamById
};
