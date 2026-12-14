<script setup>
import { computed, ref, watch } from 'vue';
import { getErrorMessage } from '@/api/http';
import AppAlert from '@/components/ui/AppAlert.vue';
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue';
import GlassCard from '@/components/ui/GlassCard.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import SegmentedControl from '@/components/ui/SegmentedControl.vue';
import { CUBE_TYPES } from '@/config/cubeTypes';
import SolveHistory from '@/features/timer/components/SolveHistory.vue';
import SolveStats from '@/features/timer/components/SolveStats.vue';
import TimerPanel from '@/features/timer/components/TimerPanel.vue';
import { computeStats } from '@/features/timer/stats';
import { useAuthStore } from '@/stores/auth';
import { useSolvesStore } from '@/stores/solves';

const auth = useAuthStore();
const solves = useSolvesStore();

const cubeOptions = CUBE_TYPES.map((c) => ({ value: c.id, label: c.id }));
const cube = ref('3x3');
const busy = ref(false); // hay un intento en curso: no se puede cambiar de cubo
const actionError = ref('');
const confirmingClear = ref(false);

const stats = computed(() => computeStats(solves.items.map((s) => s.ms)));

// Carga los tiempos al entrar, al cambiar de cubo y al iniciar/cerrar sesión.
watch(
  [cube, () => auth.isAuthenticated],
  ([selectedCube, authenticated]) => {
    actionError.value = '';
    if (authenticated) solves.load(selectedCube);
    else solves.reset();
  },
  { immediate: true },
);

async function removeSolve(id) {
  actionError.value = '';
  try {
    await solves.remove(id);
  } catch (error) {
    actionError.value = getErrorMessage(error);
  }
}

async function clearSolves() {
  actionError.value = '';
  try {
    await solves.clear();
  } catch (error) {
    actionError.value = getErrorMessage(error);
  }
}
</script>

<template>
  <div class="timer-view">
    <PageHeader title="Cronómetro para Cubos">
      <SegmentedControl
        v-model="cube"
        :options="cubeOptions"
        legend="Tipo de cubo"
        :disabled="busy"
      />
    </PageHeader>

    <div class="timer-view__layout">
      <TimerPanel :cube="cube" @busy-change="busy = $event" />

      <div class="timer-view__side">
        <GlassCard :lift="false" class="timer-view__card">
          <SolveStats :stats="stats" />
        </GlassCard>
        <GlassCard :lift="false" class="timer-view__card">
          <SolveHistory
            :solves="solves.items"
            :status="solves.status"
            :error="solves.error"
            :is-authenticated="auth.isAuthenticated"
            @remove="removeSolve"
            @clear="confirmingClear = true"
          />
          <AppAlert :message="actionError" class="timer-view__alert" />
        </GlassCard>
      </div>
    </div>

    <ConfirmDialog
      v-model:open="confirmingClear"
      title="¿Borrar todos tus tiempos?"
      :message="`Se eliminarán los tiempos del cubo ${cube}. Esta acción no se puede deshacer.`"
      confirm-label="Borrar todo"
      danger
      @confirm="clearSolves"
    />
  </div>
</template>

<style scoped>
.timer-view {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2.5rem 5%;
}
.timer-view__layout {
  display: grid;
  gap: 1.5rem;
  align-items: start;
}
.timer-view__side {
  display: grid;
  gap: 1.5rem;
}
.timer-view__card {
  padding: 1.5rem;
}
.timer-view__alert {
  margin-top: 1rem;
}
@media (min-width: 1000px) {
  .timer-view__layout {
    grid-template-columns: 1.2fr 1fr;
  }
}
</style>
