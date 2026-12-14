/**
 * Estadísticas de cubing. Todas las funciones reciben tiempos en ms
 * ordenados del MÁS RECIENTE al más antiguo (como los entrega la API).
 */

export function mean(values) {
  if (values.length === 0) return null;
  return Math.round(values.reduce((sum, v) => sum + v, 0) / values.length);
}

/**
 * Promedio de los últimos `n` intentos descartando el mejor y el peor
 * (regla de la WCA). Devuelve null si aún no hay `n` intentos.
 */
export function averageOfN(values, n) {
  if (values.length < n) return null;
  const sorted = values.slice(0, n).sort((a, b) => a - b);
  return mean(sorted.slice(1, -1));
}

export function computeStats(values) {
  return {
    count: values.length,
    best: values.length ? Math.min(...values) : null,
    worst: values.length ? Math.max(...values) : null,
    mean: mean(values),
    ao5: averageOfN(values, 5),
    ao12: averageOfN(values, 12),
  };
}
