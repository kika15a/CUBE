<script setup>
defineProps({
  title: { type: String, required: true },
  /** Movimientos en notación estándar, ej. "R U R' U'" */
  moves: { type: String, required: true },
  note: { type: String, default: '' },
});
</script>

<template>
  <figure class="algorithm">
    <figcaption class="algorithm__title">{{ title }}:</figcaption>
    <code class="algorithm__moves">{{ moves }}</code>
    <p v-if="note" class="algorithm__note">{{ note }}</p>
  </figure>
</template>

<style scoped>
.algorithm {
  margin: 1rem 0;
  padding: 1rem 1.25rem;
  border-left: 4px solid var(--color-accent);
  border-radius: 8px;
  background: var(--color-inset);
}
.algorithm__title {
  margin-bottom: 0.4rem;
  font-weight: 600;
  color: var(--color-accent);
}
.algorithm__moves {
  display: block;
  font-size: 1.1rem;
  letter-spacing: 0.08em;
  overflow-wrap: anywhere;
}
.algorithm__note {
  margin-top: 0.6rem;
  font-size: 0.95rem;
  color: var(--color-text-muted);
}
</style>
