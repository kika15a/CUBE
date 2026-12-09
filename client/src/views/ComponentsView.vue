<script setup>
import { ref } from 'vue';
import { faShuffle, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import AppAlert from '@/components/ui/AppAlert.vue';
import AppButton from '@/components/ui/AppButton.vue';
import BaseInput from '@/components/ui/BaseInput.vue';
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue';
import GlassCard from '@/components/ui/GlassCard.vue';
import IconButton from '@/components/ui/IconButton.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import SectionHeading from '@/components/ui/SectionHeading.vue';
import SegmentedControl from '@/components/ui/SegmentedControl.vue';
import StateMessage from '@/components/ui/StateMessage.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';

// Galería de la librería de componentes. Solo existe en desarrollo (ver router/index.js).
const text = ref('');
const password = ref('');
const size = ref('3x3');
const sizes = [
  { value: '2x2', label: '2x2' },
  { value: '3x3', label: '3x3' },
  { value: '4x4', label: '4x4' },
];
const dialogOpen = ref(false);
const lastDialogResult = ref('—');
const loading = ref(false);

function fakeLoad() {
  loading.value = true;
  setTimeout(() => (loading.value = false), 1500);
}
</script>

<template>
  <div class="gallery">
    <PageHeader title="Librería de componentes">
      <p>
        Todas las piezas de <code>components/ui/</code> con sus variantes. Si cambias una, aquí ves
        el efecto en todos sus estados.
      </p>
    </PageHeader>

    <GlassCard :lift="false" class="gallery__block">
      <SectionHeading size="sm" divider>AppButton</SectionHeading>
      <div class="gallery__row">
        <AppButton>Primario</AppButton>
        <AppButton variant="secondary">Secundario</AppButton>
        <AppButton variant="danger">Peligro</AppButton>
        <AppButton disabled>Deshabilitado</AppButton>
        <AppButton :loading="loading" @click="fakeLoad">
          {{ loading ? 'Cargando…' : 'Probar carga' }}
        </AppButton>
        <AppButton variant="secondary"> <FontAwesomeIcon :icon="faShuffle" /> Con ícono </AppButton>
        <AppButton :to="{ name: 'home' }">Enlace interno</AppButton>
      </div>
    </GlassCard>

    <GlassCard :lift="false" class="gallery__block">
      <SectionHeading size="sm" divider>IconButton</SectionHeading>
      <div class="gallery__row">
        <IconButton :icon="faTrashCan" label="Eliminar (tono muted)" />
        <IconButton :icon="faTrashCan" tone="danger" label="Eliminar (tono danger)" />
      </div>
    </GlassCard>

    <GlassCard :lift="false" class="gallery__block">
      <SectionHeading size="sm" divider>BaseInput</SectionHeading>
      <div class="gallery__stack">
        <BaseInput v-model="text" label="Campo de texto" placeholder="Escribe algo" />
        <BaseInput v-model="password" label="Contraseña (con ojo)" type="password" />
        <BaseInput model-value="x" label="Con error" error="Este campo tiene un error" />
      </div>
    </GlassCard>

    <GlassCard :lift="false" class="gallery__block">
      <SectionHeading size="sm" divider>SegmentedControl</SectionHeading>
      <div class="gallery__row">
        <SegmentedControl v-model="size" :options="sizes" legend="Tamaño de cubo" />
        <SegmentedControl
          v-model="size"
          :options="sizes"
          legend="Tamaño (deshabilitado)"
          disabled
        />
        <span>Seleccionado: {{ size }}</span>
      </div>
    </GlassCard>

    <GlassCard :lift="false" class="gallery__block">
      <SectionHeading size="sm" divider>AppAlert</SectionHeading>
      <div class="gallery__stack">
        <AppAlert variant="error" message="Correo o contraseña incorrectos." />
        <AppAlert variant="success" title="Recuerda"
          >Mezcla bien el cubo antes de empezar.</AppAlert
        >
        <AppAlert variant="info" message="Tus tiempos se guardan por tipo de cubo." />
      </div>
    </GlassCard>

    <GlassCard :lift="false" class="gallery__block">
      <SectionHeading size="sm" divider>StateMessage</SectionHeading>
      <div class="gallery__stack">
        <StateMessage>Aún no tienes tiempos con este cubo.</StateMessage>
        <StateMessage variant="loading">Cargando…</StateMessage>
        <StateMessage variant="error">No se pudo cargar la información.</StateMessage>
      </div>
    </GlassCard>

    <GlassCard :lift="false" class="gallery__block">
      <SectionHeading size="sm" divider>SectionHeading</SectionHeading>
      <div class="gallery__stack">
        <SectionHeading size="sm">Tamaño sm</SectionHeading>
        <SectionHeading size="md" :icon="faShuffle">Tamaño md con ícono</SectionHeading>
        <SectionHeading size="lg" divider>Tamaño lg con línea</SectionHeading>
      </div>
    </GlassCard>

    <GlassCard :lift="false" class="gallery__block">
      <SectionHeading size="sm" divider>StatusBadge</SectionHeading>
      <div class="gallery__row">
        <StatusBadge status="idle" />
        <StatusBadge status="loading" />
        <StatusBadge status="online" />
        <StatusBadge status="offline" />
      </div>
    </GlassCard>

    <GlassCard :lift="false" class="gallery__block">
      <SectionHeading size="sm" divider>ConfirmDialog</SectionHeading>
      <div class="gallery__row">
        <AppButton variant="danger" @click="dialogOpen = true">Abrir confirmación</AppButton>
        <span>Último resultado: {{ lastDialogResult }}</span>
      </div>
      <ConfirmDialog
        v-model:open="dialogOpen"
        title="¿Borrar todos tus tiempos?"
        message="Esta acción no se puede deshacer."
        confirm-label="Borrar todo"
        danger
        @confirm="lastDialogResult = 'confirmado'"
        @cancel="lastDialogResult = 'cancelado'"
      />
    </GlassCard>
  </div>
</template>

<style scoped>
.gallery {
  max-width: 900px;
  margin: 0 auto;
  padding: 3rem 5% 1rem;
}
.gallery__block {
  margin-bottom: 1.5rem;
  padding: 1.5rem;
}
.gallery__block > :first-child {
  margin-bottom: 1rem;
}
.gallery__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}
.gallery__stack {
  display: grid;
  gap: 1rem;
}
</style>
