import { onBeforeUnmount, ref } from 'vue';

/**
 * Cronómetro de alta precisión.
 * Usa performance.now() (reloj monotónico, no se altera si cambia la hora del sistema)
 * y requestAnimationFrame (se sincroniza con la pantalla) en lugar de setInterval.
 *
 * Estados: 'idle' → 'running' ⇄ 'paused' → 'finished'
 */
export function useStopwatch() {
  const status = ref('idle');
  const elapsedMs = ref(0);

  let accumulated = 0; // tiempo de tramos anteriores (antes de pausar)
  let startedAt = 0;
  let frame = 0;

  const tick = () => {
    elapsedMs.value = accumulated + (performance.now() - startedAt);
    frame = requestAnimationFrame(tick);
  };

  function start() {
    if (status.value === 'running') return;
    if (status.value !== 'paused') accumulated = 0; // desde idle/finished empieza un intento nuevo
    startedAt = performance.now();
    status.value = 'running';
    frame = requestAnimationFrame(tick);
  }

  function freeze() {
    cancelAnimationFrame(frame);
    accumulated += performance.now() - startedAt;
    elapsedMs.value = accumulated;
  }

  function pause() {
    if (status.value !== 'running') return;
    freeze();
    status.value = 'paused';
  }

  /** Termina el intento. @returns {number|null} ms enteros (≥1), o null si no había intento */
  function stop() {
    if (status.value === 'running') freeze();
    else if (status.value !== 'paused') return null;

    const finalMs = Math.max(1, Math.round(accumulated));
    elapsedMs.value = finalMs;
    status.value = 'finished';
    return finalMs;
  }

  function reset() {
    cancelAnimationFrame(frame);
    accumulated = 0;
    elapsedMs.value = 0;
    status.value = 'idle';
  }

  onBeforeUnmount(() => cancelAnimationFrame(frame));

  return { status, elapsedMs, start, pause, stop, reset };
}
