<script setup>
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import AppButton from '@/components/ui/AppButton.vue';
import GlassCard from '@/components/ui/GlassCard.vue';
import ExplodedCube from '@/features/not-found/components/ExplodedCube.vue';
</script>

<template>
  <section class="not-found">
    <GlassCard :lift="false" class="not-found__card">
      <h1 class="not-found__code">404</h1>
      <h2 class="not-found__title">¡Página no encontrada!</h2>
      <p class="not-found__text">
        Parece que el cubo que estás buscando se ha desarmado. La página que intentas acceder no
        existe o ha sido movida.
      </p>
      <ExplodedCube />
      <AppButton :to="{ name: 'home' }">
        <FontAwesomeIcon :icon="faArrowLeft" />
        Regresar a la página principal
      </AppButton>
    </GlassCard>
  </section>
</template>

<style scoped>
.not-found {
  display: grid;
  place-items: center;
  min-height: 70vh;
  padding: 2rem 5%;
}
.not-found__card {
  width: 100%;
  max-width: 800px;
  padding: 3rem;
  text-align: center;
}
.not-found__code {
  margin-bottom: 1rem;
  font-size: clamp(4.5rem, 18vw, 8rem);
  font-weight: 900;
  line-height: 1;
  background: linear-gradient(to right, var(--color-danger), var(--color-accent));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.not-found__title {
  margin-bottom: 1.5rem;
  font-size: clamp(1.6rem, 5vw, 2.5rem);
  color: var(--color-accent);
}
.not-found__text {
  max-width: 600px;
  margin: 0 auto 2.5rem;
  font-size: clamp(1.1rem, 2.5vw, 1.3rem);
  line-height: 1.6;
  color: var(--color-text-muted);
}
@media (max-width: 768px) {
  .not-found__card {
    padding: 2rem 1.25rem;
  }
}
</style>
