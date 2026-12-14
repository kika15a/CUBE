<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

defineProps({
  icon: { type: Object, required: true },
  /** Obligatorio: un botón de solo ícono necesita nombre accesible */
  label: { type: String, required: true },
  /** Estado de un botón de alternancia (aria-pressed). Sin valor, no es de alternancia. */
  pressed: { type: Boolean, default: undefined },
  /** Color al pasar el cursor */
  tone: { type: String, default: 'muted', validator: (v) => ['muted', 'danger'].includes(v) },
});
</script>

<template>
  <button
    type="button"
    class="icon-btn"
    :class="`icon-btn--${tone}`"
    :aria-label="label"
    :aria-pressed="pressed"
  >
    <FontAwesomeIcon :icon="icon" />
  </button>
</template>

<style scoped>
.icon-btn {
  padding: 0.4rem;
  border: 0;
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
}
.icon-btn--muted:hover {
  color: var(--color-text);
}
.icon-btn--danger:hover {
  color: var(--color-danger);
}
</style>
