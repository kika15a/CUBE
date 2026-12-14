<script setup>
import GlassCard from '@/components/ui/GlassCard.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import SectionHeading from '@/components/ui/SectionHeading.vue';
import LoginForm from '@/features/auth/components/LoginForm.vue';
</script>

<template>
  <section class="auth">
    <PageHeader title="Iniciar sesión">
      <p>Nos emociona tenerte de nuevo aquí. Bienvenido.</p>
    </PageHeader>
    <GlassCard class="auth__card" :lift="false">
      <SectionHeading as="h2" class="auth__subtitle">Bienvenido</SectionHeading>
      <LoginForm />
    </GlassCard>
  </section>
</template>

<style scoped>
.auth {
  padding: 3rem 5% 1rem;
}
.auth__card {
  width: 100%;
  max-width: 450px;
  margin: 0 auto;
  padding: 2.5rem;
  text-align: center;
}
.auth__subtitle {
  justify-content: center;
  margin-bottom: 1.5rem;
}
</style>
