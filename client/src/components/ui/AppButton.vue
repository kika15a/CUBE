<script setup>
import { computed } from 'vue';
import { RouterLink } from 'vue-router';

const props = defineProps({
  /** Si se indica, el botón es un enlace interno (RouterLink) */
  to: { type: [String, Object], default: null },
  /** Si se indica, es un enlace externo que abre en pestaña nueva (de forma segura) */
  href: { type: String, default: null },
  type: { type: String, default: 'button', validator: (v) => ['button', 'submit'].includes(v) },
  /** Muestra estado de carga y bloquea el botón */
  loading: { type: Boolean, default: false },
  /** Ocupa todo el ancho disponible */
  block: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  variant: {
    type: String,
    default: 'primary',
    validator: (v) => ['primary', 'secondary', 'danger'].includes(v),
  },
});

const tag = computed(() => (props.to ? RouterLink : props.href ? 'a' : 'button'));
const bindings = computed(() => {
  if (props.to) return { to: props.to };
  if (props.href) return { href: props.href, target: '_blank', rel: 'noopener noreferrer' };
  return { type: props.type, disabled: props.loading || props.disabled };
});
</script>

<template>
  <component
    :is="tag"
    v-bind="bindings"
    class="btn"
    :class="[`btn--${variant}`, { 'btn--block': block, 'btn--loading': loading }]"
    :aria-busy="loading || undefined"
  >
    <span v-if="loading" class="btn__spinner" aria-hidden="true" />
    <slot />
  </component>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.8rem 1.5rem;
  border: 0;
  border-radius: 50px;
  background: linear-gradient(45deg, var(--color-accent-strong), var(--color-accent));
  box-shadow: 0 5px 15px rgba(255, 140, 0, 0.3);
  color: #000;
  font-size: 1rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
}
.btn:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(255, 140, 0, 0.5);
}
.btn--secondary {
  background: rgba(255, 255, 255, 0.12);
  box-shadow: none;
  color: var(--color-text);
  border: 1px solid rgba(255, 255, 255, 0.25);
}
.btn--danger {
  background: var(--color-danger);
  box-shadow: none;
  color: #fff;
}
.btn--danger:hover:not(:disabled) {
  box-shadow: 0 8px 20px rgba(255, 65, 54, 0.4);
}
.btn__spinner {
  width: 1em;
  height: 1em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: btn-spin 0.7s linear infinite;
}
@keyframes btn-spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .btn__spinner {
    animation-duration: 2.4s;
  }
}
.btn--block {
  display: flex;
  width: 100%;
}
.btn:disabled,
.btn--loading {
  opacity: 0.55;
  cursor: not-allowed;
}
.btn--loading {
  cursor: progress;
}
</style>
