<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import AlgorithmBlock from './AlgorithmBlock.vue';

defineProps({
  /** { id, title, icon, intro?, steps } — ver tutorialsContent.js */
  method: { type: Object, required: true },
});
</script>

<template>
  <article class="method">
    <h3 class="method__title">
      <FontAwesomeIcon :icon="method.icon" />
      {{ method.title }}
    </h3>
    <p v-if="method.intro">{{ method.intro }}</p>

    <section v-for="step in method.steps" :key="step.title" class="method__step">
      <h4 class="method__step-title">{{ step.title }}</h4>
      <p v-if="step.text">{{ step.text }}</p>
      <AlgorithmBlock
        v-for="algorithm in step.algorithms ?? []"
        :key="algorithm.title"
        :title="algorithm.title"
        :moves="algorithm.moves"
        :note="algorithm.note"
      />
    </section>
  </article>
</template>

<style scoped>
.method__title {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 1rem;
  font-size: 1.35rem;
}
.method__title svg {
  color: var(--color-accent-strong);
}
.method__step {
  margin-top: 1.4rem;
}
.method__step-title {
  margin-bottom: 0.4rem;
  font-size: 1.1rem;
  color: var(--color-accent-strong);
}
</style>
