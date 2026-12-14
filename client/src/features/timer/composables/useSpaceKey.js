import { onBeforeUnmount, onMounted } from 'vue';

const INTERACTIVE = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A']);

/**
 * Ejecuta `handler` al presionar ESPACIO, mientras el componente esté montado.
 * No interfiere si el foco está en un campo o botón (ahí la barra espaciadora
 * tiene su significado normal) ni cuando la tecla se mantiene presionada.
 */
export function useSpaceKey(handler) {
  const onKeydown = (event) => {
    if (event.code !== 'Space' || event.repeat) return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable || INTERACTIVE.has(target.tagName))
    ) {
      return;
    }
    event.preventDefault(); // evita que la página haga scroll
    handler();
  };

  onMounted(() => document.addEventListener('keydown', onKeydown));
  onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown));
}
