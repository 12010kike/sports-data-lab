import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_BASE_URL from '../config/api';

const POSICIONES = [
  { value: '', label: 'Todas las posiciones' },
  { value: 'Forward', label: 'Delanteros' },
  { value: 'Midfielder', label: 'Mediocampistas' },
  { value: 'Defender', label: 'Defensas' },
  { value: 'Goalkeeper', label: 'Porteros' }
];

function RankingJugadores() {
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingTeams, setLoadingTeams] = useState(false);
  const [error, setError] = useState('');

  const DEFAULT_SEASON = '2024-2025';
  const DEFAULT_COMPETITION = 'League';

  // Cargar equipos para el dropdown
  useEffect(() => {
    async function fetchTeams() {
      try {
        setLoadingTeams(true);
        setError('');
        const response = await axios.get(`${API_BASE_URL}/api/teams`);
        setTeams(response.data);
      } catch (err) {
        console.error('Error al cargar equipos:', err);
        setError('No se pudieron cargar los equipos.');
      } finally {
        setLoadingTeams(false);
      }
    }

    fetchTeams();
  }, []);

  // Cargar jugadores cada vez que cambian filtros
  useEffect(() => {
    async function fetchPlayers() {
      try {
        setLoading(true);
        setError('');

        const params = new URLSearchParams();
        params.append('season', DEFAULT_SEASON);
        params.append('competition', DEFAULT_COMPETITION);

        if (selectedTeamId) {
          params.append('teamId', selectedTeamId);
        }

        if (selectedPosition) {
          params.append('position', selectedPosition);
        }

        const url = `${API_BASE_URL}/api/players?${params.toString()}`;
        const response = await axios.get(url);

        setPlayers(response.data || []);
      } catch (err) {
  console.error('Error al cargar jugadores:', err.response?.data || err.message);
  setError('No se pudieron cargar los jugadores.');
} finally {
  setLoading(false);
}

    }

    fetchPlayers();
  }, [selectedTeamId, selectedPosition]);

  return (
    <section className="space-y-4">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Ranking de jugadores
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Ranking basado en el índice de rendimiento (0–100) calculado a partir
            de goles, asistencias y minutos jugados en la temporada{' '}
            <span className="font-semibold">{DEFAULT_SEASON}</span> (
            {DEFAULT_COMPETITION}).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Filtro por equipo */}
          <div className="flex flex-col text-xs text-slate-300">
            <label htmlFor="teamFilter" className="mb-1">
              Equipo
            </label>
            <select
              id="teamFilter"
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              className="w-48 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-sm text-slate-100 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option value="">Todos los equipos</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro por posición */}
          <div className="flex flex-col text-xs text-slate-300">
            <label htmlFor="positionFilter" className="mb-1">
              Posición
            </label>
            <select
              id="positionFilter"
              value={selectedPosition}
              onChange={(e) => setSelectedPosition(e.target.value)}
              className="w-48 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-sm text-slate-100 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              {POSICIONES.map((pos) => (
                <option key={pos.value} value={pos.value}>
                  {pos.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {loadingTeams && (
        <p className="text-xs text-slate-400">Cargando lista de equipos...</p>
      )}

      {error && (
        <div className="rounded-md border border-red-700 bg-red-950/40 px-3 py-2 text-xs text-red-200">
          {error}
        </div>
      )}

      {/* Tabla */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
        <table className="min-w-full divide-y divide-slate-800">
          <thead className="bg-slate-900/80">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                #
              </th>
              <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                Jugador
              </th>
              <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                Equipo
              </th>
              <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                Posición
              </th>
              <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-400">
                Goles
              </th>
              <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-400">
                Asistencias
              </th>
              <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-400">
                Minutos
              </th>
              <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-400">
                Índice
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading && (
              <tr>
                <td
                  colSpan={8}
                  className="px-3 py-4 text-center text-xs text-slate-400"
                >
                  Cargando jugadores...
                </td>
              </tr>
            )}

            {!loading && players.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="px-3 py-4 text-center text-xs text-slate-400"
                >
                  No se encontraron jugadores para los filtros seleccionados.
                </td>
              </tr>
            )}

            {!loading &&
              players.map((player, index) => (
                <tr
                  key={`${player.id}-${player.season || 'na'}-${
                    player.competition || 'na'
                  }`}
                  className={
                    index < 3
                      ? 'bg-slate-900/80'
                      : index % 2 === 0
                      ? 'bg-slate-900/40'
                      : 'bg-slate-900/20'
                  }
                >
                  <td className="px-3 py-2 text-xs text-slate-300">
                    {index + 1}
                  </td>
                  <td className="px-3 py-2 text-sm font-medium text-white">
                    {player.full_name}
                  </td>
                  <td className="px-3 py-2 text-xs text-slate-300">
                    {player.team_name}
                  </td>
                  <td className="px-3 py-2 text-xs text-slate-300">
                    {player.position}
                  </td>
                  <td className="px-3 py-2 text-right text-xs text-slate-100">
                    {player.goals ?? 0}
                  </td>
                  <td className="px-3 py-2 text-right text-xs text-slate-100">
                    {player.assists ?? 0}
                  </td>
                  <td className="px-3 py-2 text-right text-xs text-slate-100">
                    {player.minutes_played ?? 0}
                  </td>
                  <td className="px-3 py-2 text-right text-xs font-semibold text-primary-300">
                    {player.performance_index ?? 0}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <p className="mt-2 text-xs text-slate-400">
        Nota: el índice de rendimiento se calcula en el backend combinando goles,
        asistencias y minutos jugados con pesos específicos, y se normaliza a una
        escala de 0 a 100. La tabla ya viene ordenada de mayor a menor índice.
      </p>
    </section>
  );
}

export default RankingJugadores;

