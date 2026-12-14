<script setup>
import { onMounted, ref, useId, watch } from 'vue';
import AppButton from './AppButton.vue';

/**
 * Confirmación modal basada en <dialog> nativo: el navegador atrapa el foco,
 * cierra con ESC y devuelve el foco al elemento que la abrió.
 * Uso: <ConfirmDialog v-model:open="visible" title="…" @confirm="hacerAlgo" />
 */
const open = defineModel('open', { type: Boolean, default: false });
defineProps({
  title: { type: String, required: true },
  message: { type: String, default: '' },
  confirmLabel: { type: String, default: 'Confirmar' },
  cancelLabel: { type: String, default: 'Cancelar' },
  /** Acción destructiva: botón rojo */
  danger: { type: Boolean, default: false },
});
const emit = defineEmits(['confirm', 'cancel']);

const dialog = ref(null);
const titleId = useId();
const messageId = useId();

onMounted(() => {
  if (open.value) dialog.value?.showModal();
});

// El estado (v-model) manda; sincronizamos el <dialog> nativo con él.
watch(open, (isOpen) => {
  const el = dialog.value;
  if (!el) return;
  if (isOpen && !el.open) el.showModal();
  else if (!isOpen && el.open) el.close();
});

function onClose() {
  open.value = false; // cierre nativo (ESC o dialog.close())
}

function cancel() {
  emit('cancel');
  open.value = false;
}

function confirm() {
  emit('confirm');
  open.value = false;
}

// Clic sobre el fondo oscuro (el propio <dialog>, no su contenido) = cancelar
function onDialogClick(event) {
  if (event.target === dialog.value) cancel();
}
</script>

<template>
  <dialog
    ref="dialog"
    class="dialog"
    :aria-labelledby="titleId"
    :aria-describedby="message ? messageId : undefined"
    @cancel="emit('cancel')"
    @close="onClose"
    @click="onDialogClick"
  >
    <div class="dialog__panel">
      <h2 :id="titleId" class="dialog__title">{{ title }}</h2>
      <p v-if="message" :id="messageId" class="dialog__message">{{ message }}</p>
      <slot />
      <div class="dialog__actions">
        <AppButton variant="secondary" @click="cancel">{{ cancelLabel }}</AppButton>
        <AppButton :variant="danger ? 'danger' : 'primary'" @click="confirm">
          {{ confirmLabel }}
        </AppButton>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.dialog {
  width: min(92vw, 28rem);
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: 15px;
  background: #151a3d;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
  color: var(--color-text);
}
.dialog::backdrop {
  background: rgba(0, 0, 0, 0.6);
}
.dialog__panel {
  display: grid;
  gap: 1rem;
  padding: 1.75rem;
}
.dialog__title {
  font-size: 1.4rem;
  color: var(--color-accent);
}
.dialog__message {
  line-height: 1.5;
  color: var(--color-text-muted);
}
.dialog__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.5rem;
}
</style>
