// A path is counted exactly once. Bytes are supplied by the caller, so this
// module can measure a working tree, a Git tree or an in-memory fixture.
const languagesByExtension = new Map();
for (const [name, extensions] of Object.entries({
  'C++': 'cc cpp cxx h hh hpp hxx inl ipp mm',
  C: 'c',
  'C#': 'cs',
  Go: 'go',
  Python: 'py pyw',
  JavaScript: 'js jsx mjs cjs',
  TypeScript: 'ts tsx mts cts',
  Rust: 'rs',
  Java: 'java',
  Kotlin: 'kt kts',
  Lua: 'lua',
  Swift: 'swift',
  Dart: 'dart',
})) {
  for (const extension of extensions.split(' ')) languagesByExtension.set(extension, name);
}

const ignoredDirectory =
  /(?:^|\/)(?:\.[^/]+|__pycache__|__tests__|tests?|testdata|fixtures|vendor|third[_-]?party|node_modules|venv|build|cmake-build-[^/]+|install|target|dist|coverage|obj|out|tools|docs)\//i;
const ignoredSource =
  /(?:^|\/)(?:test_[^/]*\.[^./]+|(?:conftest|setup)\.py|[^/]*[._-](?:spec|tests?)\.[^./]+|[^/]*\.(?:config|min|d)\.[cm]?[jt]sx?)$/i;
const pipelinePath = /^(?:assets\/)?(?:resources?[^/]*\/(?:[^/]+\/)*)?pipeline\//i;
const agentPath =
  /^(?:(?:src|assets)\/)?(?:agents?|(?:go|python|cpp|rust|node)[_-]agent|agent[_-](?:go|python|cpp|rust|node))\//i;

// Match complete directory components, never a sibling such as agent-old.
function prefixMatcher(prefixes, filterChildren = false) {
  const roots = prefixes.map((prefix) => {
    const root = prefix
      .replaceAll('\\', '/')
      .replace(/^(?:\.\/)+/, '')
      .replace(/\/+$/, '');
    if (!prefix || /^(?:[\\/]|[a-z]:)/i.test(prefix) || root.split('/').includes('..')) {
      throw new TypeError(`Expected a repository-relative path, got ${JSON.stringify(prefix)}`);
    }
    return root === '.' ? '' : root;
  });
  return (path) =>
    roots.some((root) => {
      if (root && path !== root && !path.startsWith(root + '/')) return false;
      const child = root ? path.slice(root.length + 1) : path;
      return !filterChildren || !ignoredDirectory.test(child);
    });
}

function defaultAgentMatcher(files) {
  // Also handle projects where the repository itself is the Agent package.
  const go = files.some(({ path }) => path === 'go.mod');
  const python = files.some(({ path }) => path === 'agent.py' || path === 'main.py');
  const rust = files.some(({ path }) => path === 'Cargo.toml');
  return (path) =>
    agentPath.test(path) ||
    /^agent\.[^/]+$/i.test(path) ||
    (go && /^(?:(?:cmd|internal|pkg)\/.*|[^/]+)\.go$/.test(path)) ||
    (python && /^(?:(?:custom|utils)\/.*|[^/]+)\.py$/.test(path)) ||
    (rust && /^src\/.*\.rs$/.test(path));
}

/**
 * Measure the size of Pipeline resources and Agent source code.
 * Paths are repository-relative and slash-separated. An explicit root list
 * replaces discovery for that category, including an empty list.
 *
 * @param {{path: string, bytes: number}[]} files
 * @param {{agentRoots?: string[], pipelineRoots?: string[], exclude?: string[]}} [options]
 */
export function measureSources(files, { agentRoots, pipelineRoots, resourceDirs = [], exclude = [] } = {}) {
  const defaultAgent = defaultAgentMatcher(files);
  const declared = prefixMatcher(resourceDirs, true);
  const isAgent =
    agentRoots === undefined
      ? (path) => defaultAgent(path) && !ignoredDirectory.test(path)
      : prefixMatcher(agentRoots, true);
  const isPipeline =
    pipelineRoots === undefined
      ? (path) => declared(path) || (pipelinePath.test(path) && !ignoredDirectory.test(path))
      : prefixMatcher(pipelineRoots, true);
  const excluded = prefixMatcher(exclude);
  const languages = {};
  const pipelineFiles = [];
  const agentFiles = [];
  const seen = new Set();
  let pipelineBytes = 0;
  let agentBytes = 0;
  for (const { path, bytes } of files) {
    if (seen.has(path) || excluded(path)) continue;
    seen.add(path);
    const extension = path.slice(path.lastIndexOf('.') + 1).toLowerCase();
    if ((extension === 'json' || extension === 'jsonc') && isPipeline(path)) {
      pipelineFiles.push(path);
      pipelineBytes += bytes;
    } else {
      const language = languagesByExtension.get(extension);
      if (!language || ignoredSource.test(path) || !isAgent(path)) continue;
      agentFiles.push(path);
      agentBytes += bytes;
      languages[language] = (languages[language] ?? 0) + bytes;
    }
  }
  const total = pipelineBytes + agentBytes;
  return {
    pipelineBytes,
    agentBytes,
    pipelineShare: total === 0 ? null : pipelineBytes / total,
    languages,
    pipelineFiles: pipelineFiles.sort(),
    agentFiles: agentFiles.sort(),
  };
}
