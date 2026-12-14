<script setup>
import { computed } from 'vue';
import { faTrashCan } from '@fortawesome/free-solid-svg-icons';
import AppButton from '@/components/ui/AppButton.vue';
import IconButton from '@/components/ui/IconButton.vue';
import SectionHeading from '@/components/ui/SectionHeading.vue';
import StateMessage from '@/components/ui/StateMessage.vue';
import { formatTime } from '../formatTime';

const props = defineProps({
  solves: { type: Array, required: true },
  /** 'idle' | 'loading' | 'ready' | 'error' */
  status: { type: String, required: true },
  error: { type: String, default: '' },
  isAuthenticated: { type: Boolean, required: true },
  /** Máximo de filas visibles (la lista completa puede tener miles) */
  limit: { type: Number, default: 50 },
});
defineEmits(['remove', 'clear']);

const visible = computed(() => props.solves.slice(0, props.limit));
const dateFormat = new Intl.DateTimeFormat('es-MX', { dateStyle: 'short', timeStyle: 'short' });
const formatDate = (iso) => dateFormat.format(new Date(iso));
</script>

<template>
  <section class="history" aria-labelledby="history-title">
    <header class="history__header">
      <SectionHeading id="history-title" size="sm">Historial</SectionHeading>
      <AppButton
        v-if="isAuthenticated && solves.length > 0"
        variant="secondary"
        @click="$emit('clear')"
      >
        Borrar todo
      </AppButton>
    </header>

    <StateMessage v-if="!isAuthenticated">
      <RouterLink :to="{ name: 'login', query: { redirect: '/tiempos' } }"
        >Inicia sesión</RouterLink
      >
      o
      <RouterLink :to="{ name: 'registro' }">crea una cuenta</RouterLink>
      para guardar tus tiempos.
    </StateMessage>
    <StateMessage v-else-if="status === 'loading'" variant="loading">Cargando…</StateMessage>
    <StateMessage v-else-if="status === 'error'" variant="error">{{ error }}</StateMessage>
    <StateMessage v-else-if="solves.length === 0">
      Aún no tienes tiempos con este cubo. ¡Haz tu primera resolución!
    </StateMessage>

    <template v-else>
      <ol class="history__list">
        <li v-for="solve in visible" :key="solve.id" class="history__item">
          <span class="history__time">{{ formatTime(solve.ms) }}</span>
          <span class="history__date">{{ formatDate(solve.createdAt) }}</span>
          <IconButton
            :icon="faTrashCan"
            tone="danger"
            :label="`Eliminar el tiempo ${formatTime(solve.ms)}`"
            @click="$emit('remove', solve.id)"
          />
        </li>
      </ol>
      <p v-if="solves.length > limit" class="history__more">
        Mostrando los últimos {{ limit }} de {{ solves.length }}.
      </p>
    </template>
  </section>
</template>

<style scoped>
.history__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}
.history__list {
  display: grid;
  gap: 0.5rem;
  max-height: 22rem;
  padding-right: 0.25rem;
  overflow-y: auto;
  list-style: none;
}
.history__item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.6rem 0.9rem;
  border-radius: 10px;
  background: var(--color-inset);
}
.history__time {
  font-family: 'Courier New', monospace;
  font-size: 1.1rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.history__date {
  margin-left: auto;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}
.history__more {
  margin-top: 0.75rem;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}
</style>
