<script setup>
import { useId } from 'vue';

/** Grupo de opciones excluyentes con aspecto de "pastillas" (radios accesibles). */
const model = defineModel({ type: [String, Number], required: true });
defineProps({
  /** [{ value, label }] */
  options: { type: Array, required: true },
  /** Nombre accesible del grupo (no se muestra) */
  legend: { type: String, required: true },
  disabled: { type: Boolean, default: false },
});

const name = useId();
</script>

<template>
  <fieldset class="segmented" :disabled="disabled">
    <legend class="sr-only">{{ legend }}</legend>
    <label v-for="option in options" :key="option.value" class="segmented__option">
      <input
        v-model="model"
        class="segmented__input"
        type="radio"
        :name="name"
        :value="option.value"
      />
      <span class="segmented__label">{{ option.label }}</span>
    </label>
  </fieldset>
</template>

<style scoped>
.segmented {
  display: inline-flex;
  gap: 0.5rem;
  padding: 0;
  border: 0;
}
.segmented__option {
  position: relative;
  cursor: pointer;
}
.segmented__input {
  position: absolute;
  opacity: 0;
  inset: 0;
}
.segmented__label {
  display: block;
  padding: 0.5rem 1.4rem;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: var(--color-inset);
  font-weight: 600;
  transition: background 0.2s ease;
}
.segmented__input:checked + .segmented__label {
  border-color: var(--color-accent);
  background: var(--color-accent);
  color: #111;
}
.segmented__input:focus-visible + .segmented__label {
  outline: 3px solid var(--color-accent);
  outline-offset: 2px;
}
.segmented:disabled {
  opacity: 0.55;
}
.segmented:disabled .segmented__option {
  cursor: not-allowed;
}
</style>
