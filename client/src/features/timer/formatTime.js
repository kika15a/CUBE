const pad = (n) => String(n).padStart(2, '0');

/**
 * Milisegundos → "MM:SS.cc" (centésimas), p. ej. 75430 → "01:15.43".
 * Los valores inválidos o negativos se muestran como 00:00.00.
 */
export function formatTime(ms) {
  const total = Number.isFinite(ms) ? Math.max(0, Math.floor(ms)) : 0;
  const centis = Math.floor((total % 1000) / 10);
  const seconds = Math.floor(total / 1000) % 60;
  const minutes = Math.floor(total / 60_000);
  return `${pad(minutes)}:${pad(seconds)}.${pad(centis)}`;
}
