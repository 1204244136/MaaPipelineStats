import { build } from 'esbuild';
import { chmodSync, readFileSync, mkdirSync, copyFileSync, writeFileSync } from 'node:fs';

function copyWasm(source, destination) {
  copyFileSync(source, destination);
  // Some npm packages ship these data files with executable bits on Unix.
  chmodSync(destination, 0o644);
}

const grammar = 'node_modules/@vscode/tree-sitter-wasm';
mkdirSync('dist/wasm', { recursive: true });
for (const name of ['go', 'cpp', 'python', 'javascript', 'typescript', 'tsx']) {
  const file = 'tree-sitter-' + name + '.wasm';
  copyWasm(grammar + '/wasm/' + file, 'dist/wasm/' + file);
}
copyWasm('node_modules/web-tree-sitter/tree-sitter.wasm', 'dist/wasm/tree-sitter.wasm');
const licenses = ['jsonc-parser/LICENSE.md', 'web-tree-sitter/LICENSE', '@vscode/tree-sitter-wasm/LICENSE'];
writeFileSync(
  'dist/NOTICES.txt',
  licenses
    .map(
      (path) =>
        path +
        '\n\n' +
        readFileSync('node_modules/' + path, 'utf8')
          .replaceAll('\r\n', '\n')
          .trim()
          .replace(/[ \t]+$/gm, ''),
    )
    .join('\n\n') + '\n',
);
await build({
  entryPoints: ['src/action.js'],
  outfile: 'dist/index.cjs',
  bundle: true,
  platform: 'node',
  mainFields: ['module', 'main'],
  target: 'node22',
  format: 'cjs',
  charset: 'utf8',
  define: { MPS_BUNDLED: 'true', 'import.meta.url': 'bundleUrl' },
  banner: {
    js: "// Bundled dependencies and licenses are listed in NOTICES.txt.\nconst bundleUrl=require('node:url').pathToFileURL(__filename).href;",
  },
});
