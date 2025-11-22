// Utilidad para calcular el índice de rendimiento (0–100) de un jugador
// Fórmula basada en goles, asistencias y minutos jugados.
//
// Referencias máximas (pueden ajustarse en el futuro):
//  - MAX_GOALS_REF = 30
//  - MAX_ASSISTS_REF = 15
//  - MAX_MINUTES_REF = 3000
//
// score = 0.5 * gScore + 0.3 * aScore + 0.2 * mScore
// performance_index = round(score * 100)

const MAX_GOALS_REF = 30;
const MAX_ASSISTS_REF = 15;
const MAX_MINUTES_REF = 3000;

const WEIGHT_GOALS = 0.5;
const WEIGHT_ASSISTS = 0.3;
const WEIGHT_MINUTES = 0.2;

function safeNumber(value) {
  if (typeof value === 'number' && !Number.isNaN(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

function normalize(value, maxRef) {
  const v = safeNumber(value);
  if (maxRef <= 0) return 0;
  const ratio = v / maxRef;
  if (ratio < 0) return 0;
  if (ratio > 1) return 1;
  return ratio;
}

/**
 * Calcula el índice de rendimiento (0–100) a partir de las estadísticas de un jugador.
 * @param {Object} stats
 * @param {number} stats.goals
 * @param {number} stats.assists
 * @param {number} stats.minutes_played
 * @returns {number} Índice entero en [0, 100]
 */
function calculatePerformanceIndex(stats = {}) {
  const goalsScore = normalize(stats.goals, MAX_GOALS_REF);
  const assistsScore = normalize(stats.assists, MAX_ASSISTS_REF);
  const minutesScore = normalize(stats.minutes_played, MAX_MINUTES_REF);

  const score =
    WEIGHT_GOALS * goalsScore +
    WEIGHT_ASSISTS * assistsScore +
    WEIGHT_MINUTES * minutesScore;

  const index = Math.round(score * 100);

  // Aseguramos que esté en el rango [0, 100]
  if (index < 0) return 0;
  if (index > 100) return 100;
  return index;
}

module.exports = {
  calculatePerformanceIndex
};
