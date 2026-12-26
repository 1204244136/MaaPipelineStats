import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

const notice = readFileSync('node_modules/jsonc-parser/LICENSE.md', 'utf8').replaceAll('\r\n', '\n').trim();
await build({
  entryPoints: ['src/action.js'],
  outfile: 'dist/index.cjs',
  bundle: true,
  platform: 'node',
  // The UMD entry wraps require() in a factory, hiding imports from esbuild.
  mainFields: ['module', 'main'],
  target: 'node22',
  format: 'cjs',
  charset: 'utf8',
  banner: { js: '/* Includes jsonc-parser\n' + notice + '\n*/' },
});
