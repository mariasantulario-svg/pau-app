// ── Sistema de XP unificado ────────────────────────────────────────────
// Cada módulo otorga XP según la misma escala para que sea justo.

export const XP_REWARDS = {
  /** Ejercicio completado perfecto (todos los aciertos) */
  perfect: 40,
  /** Ejercicio completado parcialmente */
  partial: 20,
  /** XP base por completar cualquier ejercicio */
  base: 10,
} as const;

/**
 * Calcula los XP a otorgar según el rendimiento.
 * @param correct - número de respuestas correctas
 * @param total - número total de preguntas
 * @returns XP a sumar
 */
export const calculateXP = (correct: number, total: number): number => {
  if (total === 0) return 0;
  const ratio = correct / total;
  if (ratio === 1) return XP_REWARDS.perfect;
  if (ratio >= 0.5) return XP_REWARDS.partial;
  if (ratio > 0) return XP_REWARDS.base;
  return 0;
};

// ── Colores de botones ─────────────────────────────────────────────────
export const BUTTON_STYLES = {
  primary: 'bg-gradient-to-r from-blue-500 to-purple-600 text-white',
  success: 'bg-gradient-to-r from-green-500 to-blue-600 text-white',
  warning: 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white',
  danger: 'bg-gradient-to-r from-red-500 to-pink-600 text-white',
} as const;
