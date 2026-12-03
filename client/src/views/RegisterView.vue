<script setup>
import GlassCard from '@/components/ui/GlassCard.vue';
import RubikCube from '@/components/ui/RubikCube.vue';
import SectionHeading from '@/components/ui/SectionHeading.vue';
import RegisterForm from '@/features/auth/components/RegisterForm.vue';

const PREVIEW_FACES = {
  front: 'white',
  back: 'yellow',
  top: 'blue',
  bottom: 'green',
  left: 'orange',
  right: 'red',
};
</script>

<template>
  <section class="auth">
    <GlassCard class="auth__card" :lift="false">
      <SectionHeading as="h1" size="lg" class="auth__title">Crear cuenta</SectionHeading>
      <div class="auth__cube">
        <RubikCube :faces="PREVIEW_FACES" :dimension="100" label="Cubo Rubik decorativo" />
      </div>
      <RegisterForm />
    </GlassCard>
  </section>
</template>

<style scoped>
.auth {
  padding: 3rem 5% 1rem;
}
.auth__card {
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
  padding: 2.5rem;
  text-align: center;
}
.auth__title {
  justify-content: center;
  margin-bottom: 1.5rem;
}
.auth__cube {
  margin-bottom: 2rem;
}
</style>
