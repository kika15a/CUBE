<script setup>
import { computed, ref, watch } from 'vue';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import {
  faPause,
  faPlay,
  faRotateRight,
  faShuffle,
  faStop,
} from '@fortawesome/free-solid-svg-icons';
import { getErrorMessage, getFieldErrors } from '@/api/http';
import AppButton from '@/components/ui/AppButton.vue';
import GlassCard from '@/components/ui/GlassCard.vue';
import RubikCube from '@/components/ui/RubikCube.vue';
import { getCubeType } from '@/config/cubeTypes';
import { useAuthStore } from '@/stores/auth';
import { useSolvesStore } from '@/stores/solves';
import { useSpaceKey } from '../composables/useSpaceKey';
import { useStopwatch } from '../composables/useStopwatch';
import { formatTime } from '../formatTime';
import { generateScramble } from '../scramble';

const props = defineProps({
  /** Tipo de cubo seleccionado: '2x2' | '3x3' | '4x4' */
  cube: { type: String, required: true },
});
/** Avisa si hay un intento en curso (para bloquear el selector de cubo). */
const emit = defineEmits(['busy-change']);

const auth = useAuthStore();
const solves = useSolvesStore();
const { status, elapsedMs, start, pause, stop, reset } = useStopwatch();

const STATUS_LABELS = {
  idle: 'LISTO',
  running: 'CRONOMETRANDO',
  paused: 'PAUSADO',
  finished: 'FINALIZADO',
};

const cubeType = computed(() => getCubeType(props.cube));
const isActive = computed(() => status.value === 'running' || status.value === 'paused');
const scramble = ref(generateScramble(props.cube));
const feedback = ref({ kind: 'ok', text: '' });

watch(isActive, (value) => emit('busy-change', value), { immediate: true });
watch(
  () => props.cube,
  () => {
    reset();
    newScramble();
  },
);

function newScramble() {
  scramble.value = generateScramble(props.cube);
}

function begin() {
  feedback.value = { kind: 'ok', text: '' };
  start();
}

async function finish() {
  const ms = stop();
  if (ms === null) return;
  if (!auth.isAuthenticated) return; // visitantes: se muestra la invitación a iniciar sesión

  try {
    await solves.add({ cube: props.cube, ms, scramble: scramble.value });
    feedback.value = { kind: 'ok', text: `Tiempo guardado: ${formatTime(ms)}` };
    newScramble();
  } catch (error) {
    const firstFieldError = Object.values(getFieldErrors(error))[0];
    feedback.value = {
      kind: 'error',
      text: `No se pudo guardar: ${firstFieldError ?? getErrorMessage(error)}`,
    };
  }
}

/** ESPACIO y clic derecho: inicia, y si ya corre, detiene y guarda. */
function primaryAction() {
  if (status.value === 'running') finish();
  else begin();
}

useSpaceKey(primaryAction);
</script>

<template>
  <GlassCard class="panel" :lift="false" @contextmenu.prevent="primaryAction">
    <p class="panel__status" :class="`panel__status--${status}`">{{ STATUS_LABELS[status] }}</p>

    <p class="panel__time" role="timer" aria-label="Tiempo transcurrido">
      {{ formatTime(elapsedMs) }}
    </p>

    <p class="panel__hint">
      Presiona <kbd>ESPACIO</kbd> o <kbd>CLIC DERECHO</kbd> para iniciar y detener
    </p>

    <div class="panel__scramble">
      <span class="panel__scramble-label">Mezcla</span>
      <code class="panel__scramble-moves">{{ scramble }}</code>
      <AppButton variant="secondary" :disabled="isActive" @click="newScramble">
        <FontAwesomeIcon :icon="faShuffle" />
        Nueva mezcla
      </AppButton>
    </div>

    <RubikCube
      class="panel__cube"
      :grid="cubeType.grid"
      :faces="cubeType.faces"
      :dimension="110"
      :spinning="status === 'running'"
      :label="`Cubo Rubik ${cube}`"
    />

    <div class="panel__controls">
      <AppButton :disabled="status === 'running'" @click="begin">
        <FontAwesomeIcon :icon="faPlay" />
        {{ status === 'paused' ? 'Continuar' : 'Iniciar' }}
      </AppButton>
      <AppButton :disabled="status !== 'running'" @click="pause">
        <FontAwesomeIcon :icon="faPause" />
        Pausar
      </AppButton>
      <AppButton :disabled="!isActive" @click="finish">
        <FontAwesomeIcon :icon="faStop" />
        Detener
      </AppButton>
      <AppButton variant="secondary" :disabled="status === 'idle'" @click="reset">
        <FontAwesomeIcon :icon="faRotateRight" />
        Reiniciar
      </AppButton>
    </div>

    <p class="panel__feedback" :class="`panel__feedback--${feedback.kind}`" role="status">
      {{ feedback.text }}
    </p>
    <p v-if="status === 'finished' && !auth.isAuthenticated" class="panel__feedback" role="status">
      <RouterLink :to="{ name: 'login', query: { redirect: '/tiempos' } }"
        >Inicia sesión</RouterLink
      >
      para guardar tus tiempos y ver tus estadísticas.
    </p>
  </GlassCard>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.1rem;
  padding: 2rem 1.5rem;
  text-align: center;
}
.panel__status {
  padding: 0.3rem 1.2rem;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.45);
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.1em;
}
.panel__status--running {
  color: var(--color-success);
}
.panel__status--paused {
  color: var(--color-accent);
}
.panel__status--finished {
  color: var(--color-accent-strong);
}
.panel__time {
  font-family: 'Courier New', monospace;
  font-size: clamp(3rem, 12vw, 5.5rem);
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  color: var(--color-accent);
  text-shadow: 0 0 20px rgba(255, 215, 0, 0.45);
}
.panel__hint {
  color: var(--color-text-muted);
}
kbd {
  padding: 0.1rem 0.5rem;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 5px;
  background: rgba(0, 0, 0, 0.4);
  font-size: 0.85em;
}
.panel__scramble {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  max-width: 100%;
}
.panel__scramble-label {
  color: var(--color-accent);
  font-weight: 600;
}
.panel__scramble-moves {
  max-width: 100%;
  padding: 0.4rem 0.8rem;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.4);
  overflow-wrap: anywhere;
  letter-spacing: 0.06em;
}
.panel__cube {
  margin: 1rem 0;
}
.panel__controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}
.panel__feedback {
  min-height: 1.4em;
  font-size: 0.95rem;
}
.panel__feedback--ok {
  color: var(--color-success);
}
.panel__feedback--error {
  color: var(--color-danger-text);
}
</style>
