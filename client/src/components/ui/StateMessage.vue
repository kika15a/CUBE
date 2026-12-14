<script setup>
/**
 * Estado de una región de datos: vacío, cargando o con error.
 * (Para avisar del resultado de una acción del usuario usa AppAlert.)
 */
defineProps({
  variant: {
    type: String,
    default: 'info',
    validator: (v) => ['info', 'loading', 'error'].includes(v),
  },
});
const ROLES = { error: 'alert', loading: 'status' };
</script>

<template>
  <p class="state" :class="`state--${variant}`" :role="ROLES[variant]">
    <slot />
  </p>
</template>

<style scoped>
.state {
  padding: 1rem;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.3);
  color: var(--color-text-muted);
}
.state--error {
  color: var(--color-danger-text);
}
</style>
