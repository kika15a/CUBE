import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Comprobaciones estáticas sobre el código fuente de Vue. No compilan los componentes
 * (eso lo hace `npm run build`), pero detectan rápido los errores típicos de un
 * refactor: imports rotos, componentes usados sin importar e imports que sobran.
 */
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src');

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const files = walk(SRC).filter((f) => /\.(vue|js)$/.test(f));
const vueFiles = files.filter((f) => f.endsWith('.vue'));
const rel = (f) => path.relative(SRC, f);

// Componentes que Vue / Vue Router registran globalmente
const GLOBAL_COMPONENTS = new Set([
  'RouterLink',
  'RouterView',
  'Teleport',
  'Transition',
  'TransitionGroup',
  'KeepAlive',
  'Suspense',
]);

function importSpecifiers(code) {
  const specs = [];
  for (const m of code.matchAll(/import\s+(?:[^'";]*?\sfrom\s+)?['"]([^'"]+)['"]/g))
    specs.push(m[1]);
  for (const m of code.matchAll(/import\(\s*['"]([^'"]+)['"]\s*\)/g)) specs.push(m[1]);
  return specs;
}

function resolves(spec, fromFile) {
  if (!spec.startsWith('@/') && !spec.startsWith('.')) return true; // paquete npm
  const base = spec.startsWith('@/')
    ? path.join(SRC, spec.slice(2))
    : path.resolve(path.dirname(fromFile), spec);
  return [base, `${base}.js`, `${base}.vue`, path.join(base, 'index.js')].some(
    (candidate) => existsSync(candidate) && statSync(candidate).isFile(),
  );
}

const split = (code) => ({
  script: code.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? '',
  template: code.match(/<template>([\s\S]*)<\/template>/)?.[1] ?? '',
});

describe('integridad del código del cliente', () => {
  test('todos los imports apuntan a archivos que existen', () => {
    const broken = [];
    for (const file of files) {
      for (const spec of importSpecifiers(readFileSync(file, 'utf8'))) {
        if (!resolves(spec, file)) broken.push(`${rel(file)} → ${spec}`);
      }
    }
    assert.deepEqual(broken, []);
  });

  test('todo componente usado en una plantilla está importado', () => {
    const missing = [];
    for (const file of vueFiles) {
      const { script, template } = split(readFileSync(file, 'utf8'));
      const imported = new Set(
        [...script.matchAll(/import\s+(?:\{[^}]*\}\s*,?\s*)?(\w+)?[^;]*?from/g)]
          .map((m) => m[1])
          .filter(Boolean),
      );
      for (const m of script.matchAll(/import\s*\{([^}]*)\}/g))
        m[1].split(',').forEach((n) =>
          imported.add(
            n
              .trim()
              .split(/\s+as\s+/)
              .pop(),
          ),
        );
      for (const [, tag] of template.matchAll(/<([A-Z][A-Za-z0-9]*)[\s/>]/g)) {
        if (!imported.has(tag) && !GLOBAL_COMPONENTS.has(tag))
          missing.push(`${rel(file)} usa <${tag}> sin importarlo`);
      }
    }
    assert.deepEqual([...new Set(missing)], []);
  });

  test('no sobran componentes importados que nadie usa', () => {
    const unused = [];
    for (const file of vueFiles) {
      const code = readFileSync(file, 'utf8');
      // Se cuenta fuera de las líneas de import: la ruta del archivo también contiene el nombre
      const body = code.replace(/^import .*$/gm, '');
      for (const [, name] of code.matchAll(/^import\s+([A-Z]\w*)\s+from\s+['"][^'"]+\.vue['"]/gm)) {
        if (!new RegExp(`\\b${name}\\b`).test(body))
          unused.push(`${rel(file)} importa ${name} y no lo usa`);
      }
    }
    assert.deepEqual(unused, []);
  });

  test('el código ya no depende de client/legacy ni de CDN externos', () => {
    const offenders = files.filter((f) => /legacy|cdnjs\.cloudflare/.test(readFileSync(f, 'utf8')));
    assert.deepEqual(offenders.map(rel), []);
  });
});

describe('librería de componentes (components/ui)', () => {
  const uiFiles = vueFiles.filter((f) =>
    rel(f).startsWith(path.join('components', 'ui') + path.sep),
  );

  test('cada componente de la galería existe en components/ui', () => {
    const gallery = readFileSync(path.join(SRC, 'views', 'ComponentsView.vue'), 'utf8');
    const shown = [...gallery.matchAll(/from\s+'@\/components\/ui\/(\w+)\.vue'/g)].map((m) => m[1]);
    const real = uiFiles.map((f) => path.basename(f, '.vue'));
    for (const name of shown) assert.ok(real.includes(name), `${name} no existe`);
  });

  test('todos los componentes UI reutilizables aparecen en la galería', () => {
    const gallery = readFileSync(path.join(SRC, 'views', 'ComponentsView.vue'), 'utf8');
    // Piezas de fondo/ilustración que no tienen variantes que mostrar
    const exempt = new Set(['FloatingCubes', 'RubikCube']);
    const missing = uiFiles
      .map((f) => path.basename(f, '.vue'))
      .filter((name) => !exempt.has(name) && !gallery.includes(`<${name}`));
    assert.deepEqual(missing, []);
  });

  test('los botones de solo ícono exigen nombre accesible', () => {
    const code = readFileSync(path.join(SRC, 'components', 'ui', 'IconButton.vue'), 'utf8');
    assert.match(code, /label:\s*\{\s*type:\s*String,\s*required:\s*true/);
  });
});
