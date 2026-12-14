<script setup>
import PageHeader from '@/components/ui/PageHeader.vue';
import SectionHeading from '@/components/ui/SectionHeading.vue';
import CubeCard from '@/features/home/components/CubeCard.vue';
import FeatureCard from '@/features/home/components/FeatureCard.vue';
import { CUBES, FEATURES } from '@/features/home/homeContent';
</script>

<template>
  <div class="home">
    <PageHeader class="hero" title="CUBE CENTER" size="lg" glow>
      <p class="hero__text">
        Descubre formas de solucionar el cubo Rubik, atrévete a armar los distintos cubos y registra
        tus tiempos.
      </p>
    </PageHeader>

    <section class="cubes" aria-label="Tipos de cubo">
      <CubeCard v-for="cube in CUBES" :key="cube.id" :cube="cube" />
    </section>

    <section class="features" aria-labelledby="features-title">
      <SectionHeading id="features-title" size="lg" class="features__title">
        ¿Por qué elegir Cube Center?
      </SectionHeading>
      <div class="features__grid">
        <FeatureCard
          v-for="feature in FEATURES"
          :key="feature.id"
          :icon="feature.icon"
          :title="feature.title"
          :description="feature.description"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  padding: 4rem 5% 2rem;
}
.hero__text {
  font-size: 1.2rem;
}

.cubes {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 3rem;
  padding: 2rem 5%;
}
@media (max-width: 900px) {
  .cubes {
    flex-direction: column;
    align-items: center;
  }
}

.features {
  max-width: 1200px;
  margin: 3rem auto;
  padding: 4rem 5%;
  border-radius: 20px;
  background: rgba(0, 0, 0, 0.3);
}
.features__title {
  justify-content: center;
  margin-bottom: 3rem;
}
.features__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 2rem;
}
</style>
