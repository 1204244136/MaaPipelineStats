import assert from 'node:assert/strict';
import test from 'node:test';
import { measureSources } from '../src/sources.js';

const paths = (...names) => names.map((path) => ({ path, bytes: 1 }));

test('counts resource layers and Agent source without task options or test code', () => {
  const files = [
    { path: 'assets/resource/pipeline/Login.json', bytes: 80 },
    { path: 'assets/resource_adb/pipeline/base/Login.jsonc', bytes: 20 },
    { path: 'agent/go-service/main.go', bytes: 60 },
    { path: 'agent/cpp-algo/source/navi_config.h', bytes: 15 },
    { path: 'agent/cpp-algo/source/macos.mm', bytes: 25 },
    ...paths(
      'assets/interface.json',
      'assets/resource/default_pipeline.json',
      'assets/tasks/Login.json',
      'assets/locales/zh_cn.json',
      'assets/resource/pipeline/a.png',
      'agent/go-service/main_test.go',
      'agent/cpp-algo/source/Test/test.cpp',
      'tools/verify/verify-resource/pipeline/Login.json',
      'tools/pipeline/Generate.ts',
    ),
  ];
  const result = measureSources(files);
  assert.equal(result.pipelineBytes, 100);
  assert.equal(result.agentBytes, 100);
  assert.equal(result.pipelineShare, 0.5);
  assert.deepEqual(result.languages, { Go: 60, 'C++': 40 });
  assert.deepEqual(result.pipelineFiles, [
    'assets/resource/pipeline/Login.json',
    'assets/resource_adb/pipeline/base/Login.jsonc',
  ]);
  assert.deepEqual(result.agentFiles, [
    'agent/cpp-algo/source/macos.mm',
    'agent/cpp-algo/source/navi_config.h',
    'agent/go-service/main.go',
  ]);
});

test('discovers base, locale and standalone Pipeline folders and multiple Agent languages', () => {
  const result = measureSources(
    paths(
      'resource/base/pipeline/A.json',
      'resource/global_en/pipeline/B.json',
      'assets/resource/zh_cn/pipeline/A.json',
      'pipeline/A.json',
      'assets/pipeline/B.json',
      'agent/main.py',
      'agent/custom/reco/Alpha.py',
      'agents/beta/src/main.rs',
      'assets/agent/app.cs',
      'agent/custom/app.ts',
      'src/agent/main.mjs',
      'agent/node/view.tsx',
    ),
  );
  assert.equal(result.pipelineBytes, 5);
  assert.deepEqual(result.languages, {
    Python: 2,
    Rust: 1,
    'C#': 1,
    TypeScript: 2,
    JavaScript: 1,
  });
});

test('repository-level Agent packages need a matching project marker', () => {
  const files = paths(
    'cmd/demo/main.go',
    'internal/domain/combat.go',
    'pkg/helper.go',
    'handler.go',
    'custom/action/Run.py',
    'utils/log.py',
    'src/lib.rs',
    'scripts/tool.go',
    'example/main.py',
    'generated/other.rs',
  );
  assert.equal(measureSources(files).agentBytes, 0);
  assert.deepEqual(measureSources([...files, ...paths('go.mod', 'main.py', 'Cargo.toml')]).languages, {
    Go: 4,
    Python: 3,
    Rust: 1,
  });
});

test('excludes dependencies, build artifacts, tests and metadata', () => {
  const files = paths(
    'agent/vendor/a.go',
    'agent/src/third_party/ocr.cc',
    'agent/node_modules/x/main.js',
    'agent/__tests__/app.ts',
    'agent/testdata/a.go',
    'agent/test_main.py',
    'agent/main.spec.ts',
    'agent/src/main.test.js',
    'agent/venv/lib/x.py',
    'agent/.venv/lib/x.py',
    'agent/src/vite.config.ts',
    'agent/ui/dist/app.js',
    'agent/types.d.ts',
    'agent/docs/app.js',
    'agent/build/main.cpp',
    'agent/target/compiled.rs',
    'agent/tools/logger.py',
    'pipeline/test/x.json',
    'pipeline/install/y.json',
    'install/resource/base/pipeline/Z.json',
    'agent/go.mod',
  );
  assert.deepEqual(measureSources(files), {
    pipelineBytes: 0,
    agentBytes: 0,
    pipelineShare: null,
    languages: {},
    pipelineFiles: [],
    agentFiles: [],
  });
});

test('explicit roots replace discovery, deduplicate overlaps and respect path boundaries', () => {
  const files = paths(
    'harness/main.py',
    'harness/main.py',
    'harness/helpers/A.py',
    'harness/drop/B.py',
    'harness/drop2/B.py',
    'harness-old/main.py',
    'agent/ignored.go',
    'pack/steps/x.json',
    'pack/steps_2/x.json',
    'pack/steps/ignored.json',
    'pipeline/Y.json',
  );
  const result = measureSources(files, {
    agentRoots: ['./harness/', 'harness/helpers'],
    pipelineRoots: ['pack\\steps'],
    exclude: ['harness/drop', 'pack/steps/ignored.json'],
  });
  assert.deepEqual(result.agentFiles, ['harness/drop2/B.py', 'harness/helpers/A.py', 'harness/main.py']);
  assert.deepEqual(result.pipelineFiles, ['pack/steps/x.json']);
  assert.equal(result.pipelineShare, 0.25);
  assert.equal(measureSources(files, { agentRoots: [] }).pipelineShare, 1);
  assert.equal(measureSources(files, { pipelineRoots: [] }).pipelineShare, 0);
  assert.equal(measureSources(files, { agentRoots: [], pipelineRoots: [] }).pipelineShare, null);
});

test('allows an explicit project root and rejects non-relative prefixes', () => {
  assert.equal(measureSources(paths('entry.ts'), { agentRoots: ['.'] }).agentBytes, 1);
  for (const prefix of ['', '../agent', 'path/../other', '/tmp', 'C:\\example']) {
    assert.throws(() => measureSources([], { exclude: [prefix] }), /repository-relative/);
  }
});
