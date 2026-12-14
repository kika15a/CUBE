<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import {
  faCircleCheck,
  faCircleExclamation,
  faCircleInfo,
} from '@fortawesome/free-solid-svg-icons';

defineProps({
  variant: {
    type: String,
    default: 'error',
    validator: (v) => ['error', 'success', 'info'].includes(v),
  },
  /** Línea destacada opcional sobre el mensaje */
  title: { type: String, default: '' },
  /** Atajo para mensajes de una línea. Sin mensaje ni contenido, no se muestra nada. */
  message: { type: String, default: '' },
});

const ICONS = { error: faCircleExclamation, success: faCircleCheck, info: faCircleInfo };
</script>

<template>
  <div
    v-if="message || $slots.default"
    class="alert"
    :class="`alert--${variant}`"
    :role="variant === 'error' ? 'alert' : 'status'"
  >
    <FontAwesomeIcon :icon="ICONS[variant]" class="alert__icon" />
    <div class="alert__body">
      <p v-if="title" class="alert__title">{{ title }}</p>
      <slot>{{ message }}</slot>
    </div>
  </div>
</template>

<style scoped>
.alert {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.8rem 1rem;
  border-left: 4px solid var(--alert-color);
  border-radius: 8px;
  background: var(--alert-bg);
  text-align: left;
  font-size: 0.95rem;
  line-height: 1.5;
}
.alert__icon {
  margin-top: 0.2rem;
  color: var(--alert-color);
}
.alert__title {
  margin-bottom: 0.2rem;
  font-weight: 700;
  color: var(--alert-color);
}
.alert--error {
  --alert-color: var(--color-danger);
  --alert-bg: rgba(255, 65, 54, 0.15);
}
.alert--success {
  --alert-color: var(--color-success);
  --alert-bg: rgba(46, 204, 64, 0.12);
}
.alert--info {
  --alert-color: var(--color-accent);
  --alert-bg: rgba(255, 215, 0, 0.1);
}
</style>
