<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

defineProps({
  /** Nivel semántico; elígelo según la jerarquía de la página, no por tamaño */
  as: { type: String, default: 'h2', validator: (v) => ['h1', 'h2', 'h3', 'h4'].includes(v) },
  /** Tamaño visual, independiente del nivel semántico */
  size: { type: String, default: 'md', validator: (v) => ['sm', 'md', 'lg'].includes(v) },
  icon: { type: Object, default: null },
  /** Línea inferior para separar el encabezado del contenido */
  divider: { type: Boolean, default: false },
});
</script>

<template>
  <!-- `id` y otros atributos pasan al elemento raíz (útil para aria-labelledby) -->
  <component
    :is="as"
    class="heading"
    :class="[`heading--${size}`, { 'heading--divider': divider }]"
  >
    <FontAwesomeIcon v-if="icon" :icon="icon" fixed-width />
    <span><slot /></span>
  </component>
</template>

<style scoped>
.heading {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--color-accent);
}
.heading--sm {
  font-size: 1.3rem;
}
.heading--md {
  font-size: clamp(1.4rem, 3.5vw, 2rem);
}
.heading--lg {
  font-size: clamp(1.8rem, 4vw, 2.5rem);
}
.heading--divider {
  padding-bottom: 1rem;
  border-bottom: 2px solid rgba(255, 215, 0, 0.3);
}
</style>
