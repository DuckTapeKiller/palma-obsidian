// Construye main.js, con el motor y sus datos dentro: node construye.mjs
import { build } from 'esbuild';

const comun = { bundle: true, target: 'es2022', charset: 'utf8', legalComments: 'none', logLevel: 'warning', define: { 'import.meta.url': '""' } };
// El corrector trabaja en un hilo aparte, y su código viaja dentro de main.js como un texto.
const obrero = await build({ ...comun, entryPoints: ['src/obrero.ts'], format: 'iife', write: false, minify: true });

const banner = `/*! Palma, by DuckTapeKiller. Apache-2.0. Source, licences and credits: https://github.com/DuckTapeKiller/palma-obsidian
It contains Harper (Apache-2.0), rules and dictionaries from LanguageTool (LGPL-2.1-or-later), synonyms from RLA-ES (LGPL-2.1) and data under CC BY-SA 4.0. */`;
await build({
  ...comun,
  entryPoints: ['src/main.ts'],
  outfile: 'main.js',
  format: 'cjs',
  banner: { js: banner },
  external: ['obsidian', '@codemirror/state', '@codemirror/view'],
  loader: { '.gz': 'base64' },
  alias: { 'incrustado:motor': './motor/piezas.js', 'incrustado:reglas': './motor/reglas.json' },
  plugins: [
    {
      name: 'obrero',
      setup(b) {
        b.onResolve({ filter: /^incrustado:obrero$/ }, () => ({ path: 'obrero', namespace: 'obrero' }));
        b.onLoad({ filter: /.*/, namespace: 'obrero' }, () => ({ contents: obrero.outputFiles[0].text, loader: 'text' }));
      },
    },
  ],
});
