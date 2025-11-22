import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_BASE_URL from '../config/api';

// Etiqueta bonita para cada partido en el dropdown
function formatMatchLabel(match) {
  const date = match.match_date ? new Date(match.match_date) : null;

  const dateLabel = date
    ? date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    : 'Fecha sin definir';

  const statusLabel = match.is_future ? 'Futuro' : 'Jugado';

  return `${match.home_team_name} vs ${match.away_team_name} · ${dateLabel} · ${statusLabel}`;
}

function probabilityToPercent(p) {
  if (p == null || Number.isNaN(p)) return 0;
  return Math.round(p * 100);
}

// Lee las fuerzas desde prediction.strengths.{home_strength, away_strength}
function extractStrength(prediction, side) {
  if (!prediction || !prediction.strengths) return null;

  if (side === 'home') {
    return prediction.strengths.home_strength ?? null;
  }

  if (side === 'away') {
    return prediction.strengths.away_strength ?? null;
  }

  return null;
}

// Lee las probabilidades desde prediction.probabilities.{home_win, draw, away_win}
function extractProbabilities(prediction) {
  if (!prediction || !prediction.probabilities) {
    return { home: 0, draw: 0, away: 0 };
  }

  const probs = prediction.probabilities;

  const homeRaw = probs.home_win;
  const drawRaw = probs.draw;
  const awayRaw = probs.away_win;

  return {
    home: probabilityToPercent(homeRaw),
    draw: probabilityToPercent(drawRaw),
    away: probabilityToPercent(awayRaw)
  };
}

function PrediccionesPartidos() {
  const [matches, setMatches] = useState([]);
  const [selectedMatchId, setSelectedMatchId] = useState('');
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [loadingPrediction, setLoadingPrediction] = useState(false);
  const [error, setError] = useState('');

  const DEFAULT_SEASON = '2024-2025';
  const DEFAULT_COMPETITION = 'League';

  // 1) Cargar lista de partidos
  useEffect(() => {
    async function fetchMatches() {
      try {
        setLoadingMatches(true);
        setError('');

        const params = new URLSearchParams();
        params.append('season', DEFAULT_SEASON);
        params.append('competition', DEFAULT_COMPETITION);

        const url = `${API_BASE_URL}/api/matches?${params.toString()}`;
        const response = await axios.get(url);

        const data = response.data || [];
        setMatches(data);

        if (data.length > 0) {
          const futureMatch =
            data.find((m) => m.is_future) || data[0];

          setSelectedMatchId(futureMatch.id.toString());
          setSelectedMatch(futureMatch);
        }
      } catch (err) {
        console.error(
          'Error al cargar partidos:',
          err.response?.data || err.message
        );
        setError('No se pudieron cargar los partidos.');
      } finally {
        setLoadingMatches(false);
      }
    }

    fetchMatches();
  }, []);

  // 2) Cargar predicción cuando cambia el partido seleccionado
  useEffect(() => {
    if (!selectedMatchId) {
      setPrediction(null);
      return;
    }

    async function fetchPrediction() {
      try {
        setLoadingPrediction(true);
        setError('');

        const url = `${API_BASE_URL}/api/predictions/${selectedMatchId}`;
        const response = await axios.get(url);

        console.log('Respuesta de predicción:', response.data);
        setPrediction(response.data || null);

        const match = matches.find(
          (m) => m.id.toString() === selectedMatchId.toString()
        );
        setSelectedMatch(match || null);
      } catch (err) {
        console.error(
          'Error al cargar predicción:',
          err.response?.data || err.message
        );
        setError('No se pudo calcular la predicción para este partido.');
      } finally {
        setLoadingPrediction(false);
      }
    }

    fetchPrediction();
  }, [selectedMatchId, matches]);

  // === Mapping de datos crudos a lo que mostramos ===
  const homeStrength = extractStrength(prediction, 'home');
  const awayStrength = extractStrength(prediction, 'away');
  const { home: homeProb, draw: drawProb, away: awayProb } =
    extractProbabilities(prediction);

  return (
    <section className="space-y-4">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-white">
          Predicción de partidos
        </h1>
        <p className="text-sm text-slate-300">
          Selecciona un partido para ver la probabilidad estimada de victoria
          local, empate y victoria visitante. El modelo utiliza la fuerza
          relativa de las plantillas (índice de rendimiento promedio de los
          jugadores) y reglas simples para calcular las probabilidades.
        </p>
      </header>

      {/* Selector de partido */}
      <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Seleccionar partido
            </p>
            <p className="text-xs text-slate-400">
              Temporada {DEFAULT_SEASON} · {DEFAULT_COMPETITION}
            </p>
          </div>

          <div className="w-full sm:w-2/3 lg:w-1/2">
            <select
              value={selectedMatchId}
              onChange={(e) => setSelectedMatchId(e.target.value)}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-2 text-sm text-slate-100 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              {matches.length === 0 && (
                <option value="">
                  {loadingMatches
                    ? 'Cargando partidos...'
                    : 'No hay partidos disponibles'}
                </option>
              )}

              {matches.map((match) => (
                <option key={match.id} value={match.id}>
                  {formatMatchLabel(match)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loadingMatches && (
          <p className="mt-2 text-xs text-slate-400">
            Cargando lista de partidos...
          </p>
        )}
      </div>

      {/* Área de errores */}
      {error && (
        <div className="rounded-md border border-red-700 bg-red-950/40 px-3 py-2 text-xs text-red-200">
          {error}
        </div>
      )}

      {/* Tarjeta de predicción */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Partido seleccionado
            </p>
            <p className="text-sm font-medium text-white">
              {selectedMatch
                ? `${selectedMatch.home_team_name} vs ${selectedMatch.away_team_name}`
                : 'Ningún partido seleccionado'}
            </p>
            {selectedMatch && selectedMatch.match_date && (
              <p className="text-xs text-slate-400">
                {new Date(
                  selectedMatch.match_date
                ).toLocaleString('es-ES', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}{' '}
                · {selectedMatch.is_future ? 'Futuro' : 'Jugado'}
              </p>
            )}
          </div>

          {prediction && (
            <div className="text-xs text-slate-400">
              <p>
                Fuerza local estimada:{' '}
                <span className="font-semibold text-slate-100">
                  {homeStrength != null
                    ? Number(homeStrength).toFixed(1)
                    : '–'}
                </span>
              </p>
              <p>
                Fuerza visitante estimada:{' '}
                <span className="font-semibold text-slate-100">
                  {awayStrength != null
                    ? Number(awayStrength).toFixed(1)
                    : '–'}
                </span>
              </p>
            </div>
          )}
        </div>

        <div className="space-y-3">
          {loadingPrediction && (
            <p className="text-xs text-slate-400">
              Calculando predicción...
            </p>
          )}

          {!loadingPrediction && !prediction && (
            <p className="text-xs text-slate-400">
              Selecciona un partido para ver las probabilidades calculadas.
            </p>
          )}

          {prediction && (
            <>
              {/* Barra de probabilidades */}
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Distribución de probabilidades
                </p>
                <div className="flex h-6 overflow-hidden rounded-full border border-slate-800 bg-slate-900 text-[10px] font-semibold text-slate-950">
                  <div
                    className="flex items-center justify-center bg-emerald-400/90"
                    style={{ width: `${homeProb}%` }}
                  >
                    {homeProb > 8 && `Local ${homeProb}%`}
                  </div>
                  <div
                    className="flex items-center justify-center bg-slate-300/90"
                    style={{ width: `${drawProb}%` }}
                  >
                    {drawProb > 8 && `Empate ${drawProb}%`}
                  </div>
                  <div
                    className="flex items-center justify-center bg-indigo-400/90"
                    style={{ width: `${awayProb}%` }}
                  >
                    {awayProb > 8 && `Visitante ${awayProb}%`}
                  </div>
                </div>
              </div>

              {/* Detalle numérico */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-800 bg-slate-950/40 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
                    Victoria local
                  </p>
                  <p className="mt-1 text-2xl font-bold text-emerald-200">
                    {homeProb}%
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Probabilidad de que el equipo local gane el partido.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950/40 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-200">
                    Empate
                  </p>
                  <p className="mt-1 text-2xl font-bold text-slate-100">
                    {drawProb}%
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Probabilidad de que el partido termine igualado.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950/40 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-200">
                    Victoria visitante
                  </p>
                  <p className="mt-1 text-2xl font-bold text-indigo-100">
                    {awayProb}%
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Probabilidad de que el equipo visitante se lleve la
                    victoria.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        <p className="mt-2 text-xs text-slate-400">
          Nota: El modelo del backend combina la fuerza promedio de cada
          equipo (a partir del índice de rendimiento de sus jugadores) con
          un pequeño ajuste por ventaja de localía, y normaliza las
          probabilidades para que siempre sumen 100%.
        </p>
      </div>
    </section>
  );
}

export default PrediccionesPartidos;
