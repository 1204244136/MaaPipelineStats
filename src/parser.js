import { Parser, Language } from 'web-tree-sitter';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname } from 'node:path';

const grammars = {
  go: 'go',
  c: 'cpp',
  cc: 'cpp',
  cpp: 'cpp',
  cxx: 'cpp',
  h: 'cpp',
  hpp: 'cpp',
  hh: 'cpp',
  hxx: 'cpp',
  inl: 'cpp',
  ipp: 'cpp',
  mm: 'cpp',
  py: 'python',
  pyw: 'python',
  js: 'javascript',
  jsx: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  ts: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  tsx: 'tsx',
};

const languages = new Map();
let ready;
function bytes(grammar) {
  const name = 'tree-sitter' + (grammar ? '-' + grammar : '') + '.wasm';
  if (typeof MPS_BUNDLED !== 'undefined') return readFileSync(new URL('./wasm/' + name, import.meta.url));
  const resolve = createRequire(import.meta.url).resolve;
  return readFileSync(resolve((grammar ? '@vscode/tree-sitter-wasm/wasm/' : 'web-tree-sitter/') + name));
}

// A syntax tree is borrowed by visit only for the duration of that call.
// Retaining JS syntax nodes after tree.delete() would keep dangling WASM handles.
export async function parseFiles(files, visit) {
  const diagnostics = { parsed: 0, unsupported: [], partial: [], skipped: [] };
  const parserByGrammar = new Map();
  try {
    for (const file of files) {
      const language = grammars[extname(file.path).slice(1).toLowerCase()];
      if (!language || typeof language !== 'string') {
        diagnostics.unsupported.push(file.path);
        continue;
      }
      if (file.source.length > 4000000) {
        diagnostics.skipped.push(file.path);
        continue;
      }
      ready ??= Parser.init({ wasmBinary: bytes() });
      await ready;
      if (!parserByGrammar.has(language)) {
        if (!languages.has(language)) languages.set(language, Language.load(bytes(language)));
        const parser = new Parser();
        parser.setLanguage(await languages.get(language));
        parserByGrammar.set(language, parser);
      }
      const parser = parserByGrammar.get(language);
      // Framework calling convention macros can otherwise swallow the identifier
      // of a callback. Preserve offsets and source positions for evidence.
      const source =
        language === 'cpp'
          ? file.source.replace(
              /^([ \t]*(?:extern "C" )?MaaBool[ \t]+)MAA_CALL(?=\s+\w+\s*\()/gm,
              (_, prefix) => prefix + '        ',
            )
          : file.source;
      const tree = parser.parse(source);
      if (!tree) {
        diagnostics.skipped.push(file.path);
        continue;
      }
      try {
        const root = tree.rootNode;
        if (root.hasError) diagnostics.partial.push(file.path);
        visit({ ...file, language, root });
        diagnostics.parsed++;
      } finally {
        tree.delete();
      }
    }
  } finally {
    for (const parser of parserByGrammar.values()) parser.delete();
  }
  return diagnostics;
}
