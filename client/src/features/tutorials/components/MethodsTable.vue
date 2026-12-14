<script setup>
defineProps({
  headers: { type: Array, required: true },
  /** [{ cube, rows: [{ level, method, keys }] }] */
  groups: { type: Array, required: true },
});
</script>

<template>
  <div class="table-wrap" tabindex="0" role="region" aria-label="Tabla de métodos (desplazable)">
    <table class="table">
      <thead>
        <tr>
          <th v-for="header in headers" :key="header" scope="col">{{ header }}</th>
        </tr>
      </thead>
      <tbody>
        <template v-for="group in groups" :key="group.cube">
          <tr v-for="(row, index) in group.rows" :key="row.method">
            <th
              v-if="index === 0"
              :rowspan="group.rows.length"
              scope="rowgroup"
              class="table__cube"
            >
              {{ group.cube }}
            </th>
            <td>{{ row.level }}</td>
            <td>
              <strong>{{ row.method }}</strong>
            </td>
            <td>{{ row.keys }}</td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-wrap {
  overflow-x: auto; /* en móvil la tabla se desplaza dentro de su caja, no la página */
  border-radius: 10px;
}
.table {
  width: 100%;
  min-width: 560px;
  border-collapse: collapse;
}
th,
td {
  padding: 0.8rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  text-align: left;
}
thead th {
  background: rgba(0, 0, 0, 0.45);
  color: var(--color-accent);
}
.table__cube {
  background: rgba(0, 0, 0, 0.25);
  font-size: 1.1rem;
  vertical-align: middle;
}
tbody tr:hover td {
  background: rgba(255, 255, 255, 0.06);
}
</style>
