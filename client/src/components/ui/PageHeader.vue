<script setup>
defineProps({
  title: { type: String, required: true },
  /** Nivel semántico: h1 en la mayoría de páginas */
  as: { type: String, default: 'h1', validator: (v) => ['h1', 'h2'].includes(v) },
  /** md: páginas internas · lg: portada y páginas de contenido largo */
  size: { type: String, default: 'md', validator: (v) => ['md', 'lg'].includes(v) },
  /** Resplandor suave detrás del título (portada) */
  glow: { type: Boolean, default: false },
});
</script>

<template>
  <header class="page-header">
    <component
      :is="as"
      class="page-header__title"
      :class="[`page-header__title--${size}`, { 'page-header__title--glow': glow }]"
    >
      {{ title }}
    </component>
    <!-- Contenido opcional bajo el título: subtítulo, controles, etc. -->
    <div v-if="$slots.default" class="page-header__body">
      <slot />
    </div>
  </header>
</template>

<style scoped>
.page-header {
  margin-bottom: 2rem;
  text-align: center;
}
.page-header__title {
  background: var(--gradient-title);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.page-header__title--md {
  font-size: clamp(1.8rem, 5vw, 2.6rem);
}
.page-header__title--lg {
  font-size: clamp(2.5rem, 7vw, 3.5rem);
}
.page-header__title--glow {
  text-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
}
.page-header__body {
  max-width: 700px;
  margin: 1rem auto 0;
  line-height: 1.6;
  color: var(--color-text-muted);
}
</style>
