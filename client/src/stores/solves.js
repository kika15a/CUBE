import { ref } from 'vue';
import { defineStore } from 'pinia';
import { clearSolves, createSolve, deleteSolve, fetchSolves } from '@/api/solves';
import { getErrorMessage } from '@/api/http';

/** Tiempos del usuario autenticado para el tipo de cubo que se está viendo. */
export const useSolvesStore = defineStore('solves', () => {
  const items = ref([]); // más recientes primero
  const status = ref('idle'); // 'idle' | 'loading' | 'ready' | 'error'
  const error = ref('');
  const loadedCube = ref(null);

  let requestId = 0; // descarta respuestas viejas si el usuario cambia de cubo rápido

  async function load(cube) {
    const current = ++requestId;
    status.value = 'loading';
    error.value = '';
    try {
      const data = await fetchSolves(cube);
      if (current !== requestId) return;
      items.value = data.solves;
      loadedCube.value = cube;
      status.value = 'ready';
    } catch (err) {
      if (current !== requestId) return;
      error.value = getErrorMessage(err);
      status.value = 'error';
    }
  }

  /** Guarda un tiempo y lo agrega arriba de la lista si corresponde al cubo visible. */
  async function add({ cube, ms, scramble }) {
    const { solve } = await createSolve({ cube, ms, scramble });
    if (solve.cube === loadedCube.value) items.value.unshift(solve);
    return solve;
  }

  async function remove(id) {
    await deleteSolve(id);
    items.value = items.value.filter((s) => s.id !== id);
  }

  async function clear() {
    await clearSolves(loadedCube.value);
    items.value = [];
  }

  /** Limpia todo (se usa al cerrar sesión: no deben quedar datos privados en memoria). */
  function reset() {
    requestId++;
    items.value = [];
    status.value = 'idle';
    error.value = '';
    loadedCube.value = null;
  }

  return { items, status, error, loadedCube, load, add, remove, clear, reset };
});
