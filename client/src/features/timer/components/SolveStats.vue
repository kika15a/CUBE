<script setup>
import { computed } from 'vue';
import SectionHeading from '@/components/ui/SectionHeading.vue';
import { formatTime } from '../formatTime';

const props = defineProps({
  /** Resultado de computeStats() */
  stats: { type: Object, required: true },
});

const tiles = computed(() => [
  { label: 'Mejor', value: props.stats.best },
  { label: 'Peor', value: props.stats.worst },
  { label: 'Promedio', value: props.stats.mean },
  { label: 'Ao5', value: props.stats.ao5 },
  { label: 'Ao12', value: props.stats.ao12 },
]);
const show = (ms) => (ms === null ? '—' : formatTime(ms));
</script>

<template>
  <section class="stats" aria-labelledby="stats-title">
    <SectionHeading id="stats-title" size="sm" class="stats__title">
      Estadísticas ({{ stats.count }} intentos)
    </SectionHeading>
    <dl class="stats__grid">
      <div v-for="tile in tiles" :key="tile.label" class="stats__tile">
        <dt>{{ tile.label }}</dt>
        <dd>{{ show(tile.value) }}</dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.stats__title {
  margin-bottom: 1rem;
}
.stats__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 0.75rem;
}
.stats__tile {
  padding: 0.8rem;
  border-radius: 10px;
  background: var(--color-inset);
  text-align: center;
}
dt {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}
dd {
  margin-top: 0.3rem;
  font-family: 'Courier New', monospace;
  font-size: 1.15rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
</style>
