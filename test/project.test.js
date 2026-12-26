import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { inspectProject, inspectProjectWithAgents } from '../src/project.js';
import { writeReports } from '../src/output.js';
import { chart, markdownReport } from '../src/render.js';

function fixture(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'maa-stats-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [name, value] of Object.entries(files)) {
    const path = join(dir, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, typeof value === 'string' ? value : JSON.stringify(value));
  }
  return dir;
}

const entry = (name) => ({ name, entry: name });

test('archive inventories preserve PI imports named like build directories', (t) => {
  const dir = fixture(t, {
    'assets/interface.json': { import: ['tasks/DemoTask/Target/Target.json'] },
    'assets/tasks/DemoTask/Target/Target.json': { task: [entry('Check')] },
    'assets/resource/pipeline/main.json': { Check: { action: 'Click' } },
  });
  assert.equal(inspectProject(dir).builtinShare, 1);
});

test('every resolved task has one vote even if one task has hundreds of nodes', (t) => {
  const nodes = { Script: { action: 'Command' }, Dead: { action: 'Click' }, Empty: {} };
  for (let i = 0; i < 150; i++) nodes['N' + i] = { action: 'Click', next: i === 149 ? [] : ['N' + (i + 1)] };
  const dir = fixture(t, {
    'interface.json': { task: [entry('N0'), entry('Script'), entry('Empty')] },
    'resource/pipeline/main.json': nodes,
    'agent/main.py': 'raise RuntimeError("must not run")',
  });
  const r = inspectProject(dir);
  assert.equal(r.builtinShare, 0.5);
  assert.equal(r.assessed, 2);
  assert.equal(r.graph.reachableNodeCount, 152);
  assert.equal(r.graph.tasks[1].customExample, 'Script');
  assert.equal(r.graph.tasks[2].builtinShare, null);
  assert.deepEqual(r.graph.tasks[1].customFiles, ['resource/pipeline/main.json']);
});

test('PI imports, resource selection, controller overlays and task patches stay isolated', (t) => {
  const dir = fixture(t, {
    'assets/interface.jsonc': {
      controller: [{ name: 'PC' }, { name: 'Phone', attach_resource_path: ['./mobile'] }],
      resource: [
        { name: 'CN', path: ['{PROJECT_DIR}/packs/base'], controller: ['PC'] },
        { name: 'EN', path: ['./packs/base', './packs/english'] },
      ],
      task: [entry('Start')],
      import: ['tasks/first.json', 'tasks/preset.json'],
    },
    'assets/tasks/first.json': {
      task: [
        {
          name: 'PhoneOnly',
          controller: ['Phone'],
          entry: 'Start',
          pipeline_override: { Start: { action: 'Custom' } },
        },
        { name: 'CNOnly', resource: ['CN'], entry: 'CN' },
      ],
    },
    'assets/tasks/preset.json': { preset: [{ task: [entry('NotATask')] }], pretask: { name: 'Launch' } },
    'assets/packs/base/pipeline/A.json':
      '\uFEFF{ // jsonc\n "Start": { "action": "Click", }, "CN": { "action": "Click" } }',
    'assets/packs/english/pipeline/B.jsonc': { Start: { action: 'Command' } },
    'assets/mobile/pipeline/C.json': { Start: { action: 'Swipe' } },
    'agent/a.py': 'pass',
  });
  const phone = inspectProject(dir, { controller: 'Phone' });
  assert.equal(phone.profile.resource, 'EN');
  assert.equal(phone.profile.totalTasks, 3);
  assert.equal(phone.profile.loadedFiles, 3);
  assert.deepEqual(
    phone.graph.tasks.map((x) => x.kind),
    ['builtin', 'delegated'],
  );
  assert.equal(phone.graph.tasks[1].customFiles.at(-1), 'assets/tasks/first.json');
  assert.equal(inspectProject(dir, { resource: 'EN' }).kinds.delegated, 1);
  const base = inspectProject(dir);
  assert.equal(base.kinds.builtin, 2);
  assert.equal(base.sources.pipelineBytes, phone.sources.pipelineBytes);
  assert.throws(() => inspectProject(dir, { controller: 'Phone', resource: 'CN' }), /compatible/);
  assert.throws(() => inspectProject(dir, { resource: 'Missing' }), /Choices: CN, EN/);
});

test('unresolved and source-only inputs never manufacture a score', (t) => {
  const dir = fixture(t, { 'resource/pipeline/Test.json': { Start: { action: 'Custom' } } });
  const report = inspectProject(dir);
  assert.equal(report.builtinShare, null);
  assert.equal(report.sources.pipelineShare, null);
  assert.equal(report.graph.tasks.length, 0);
  assert.ok(!chart(report).includes('NaN'));
  assert.match(markdownReport(report), /agent-root/);
  assert.throws(() => inspectProject(fixture(t, {})), /No Pipeline/);
});

test('custom source roots override default exclusions only above the specified path', (t) => {
  const dir = fixture(t, {
    'interface.json': { task: [entry('Run')] },
    'tools/pack/flow/demo.json': { Run: { action: 'Command' } },
    'tools/auto/main.py': 'x'.repeat(80000),
    'tools/auto/tests/test.py': 'pass',
    'agent/main.py': 'x'.repeat(30),
  });
  const r = inspectProject(dir, { agentRoots: ['agent', 'tools/auto'], pipelineRoots: ['tools/pack/flow'] });
  assert.equal(r.sources.agentBytes, 80030);
  assert.equal(r.builtinShare, 0);
  assert.ok(r.sources.pipelineShare < 0.001);
});

test('bad JSONC, duplicate declarations and unsafe imports fail with actionable errors', (t) => {
  assert.throws(() => inspectProject(fixture(t, { 'interface.json': '{\n"task": }' })), /interface.json:2/);
  assert.throws(
    () => inspectProject(fixture(t, { 'interface.json': { import: ['../private.json'] } })),
    /outside project/,
  );
  assert.throws(
    () => inspectProject(fixture(t, { 'interface.json': { import: ['missing.json'] } })),
    /missing.json/,
  );
  assert.throws(
    () =>
      inspectProject(
        fixture(t, {
          'pipeline/a.json': { A: {} },
          'pipeline/b.json': { A: {} },
        }),
      ),
    /Duplicate node/,
  );
});

test('Git inventories omit untracked files and honor working-tree edits to tracked paths', (t) => {
  const dir = fixture(t, { 'pipeline/base.json': { A: { action: 'Custom' } }, 'agent/private.py': 'pass' });
  execFileSync('git', ['init', '--quiet', dir]);
  execFileSync('git', ['-C', dir, 'add', 'pipeline/base.json']);
  writeFileSync(join(dir, 'pipeline/base.json'), '{"A":{"action":"Click"}}');
  const r = inspectProject(dir);
  assert.equal(r.profile.inventory, 'git');
  assert.equal(r.graph.customNodeCount, 0);
  assert.equal(r.sources.agentBytes, 0);
});

test('untrusted labels cannot inject SVG, Markdown or workflow commands', (t) => {
  const dir = fixture(t, {
    'interface.json': { name: '<script>\\\n![x](test)', task: [{ name: '@user|\n::error::', entry: 'Go' }] },
    'pipeline/nodes.json': { Go: { action: 'Click' } },
  });
  const result = inspectProject(dir);
  writeReports(join(dir, 'out'), result);
  assert.doesNotMatch(readFileSync(join(dir, 'out/report.html'), 'utf8'), /<script>/);
  assert.doesNotMatch(chart(result), /<script>/);
  assert.doesNotMatch(markdownReport(result), /<script>|!\[|@user|\n::error/);
  const json = JSON.parse(readFileSync(join(dir, 'out/report.json')));
  assert.equal(json.builtinShare, 1);
});

test('linked imports and linked output directories are never followed', (t) => {
  const dir = fixture(t, { 'interface.json': { import: ['link/hidden.json'] } });
  const external = fixture(t, { 'hidden.json': {} });
  symlinkSync(external, join(dir, 'link'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.throws(() => inspectProject(dir), /inventory/);
  assert.throws(() => writeReports(join(dir, 'link'), {}), /symlink/);
});

test('defaults and PI options propagate into callback parameters and do not leak to siblings', async (t) => {
  const dir = fixture(t, {
    'interface.json': {
      controller: [{ name: 'Desktop', type: 'Win32' }],
      resource: [{ name: 'Main', path: ['pack'] }],
      task: [
        { name: 'With', entry: 'A', option: ['Pick'] },
        { name: 'Without', entry: 'A' },
      ],
      import: ['more.json'],
    },
    'more.json': {
      option: {
        Pick: {
          type: 'select',
          default_case: 'First',
          cases: [{ name: 'First', pipeline_override: { A: { custom_action_param: { key: 'Target' } } } }],
        },
      },
    },
    'pack/default_pipeline.json': { Default: { pre_delay: 10 }, Custom: { custom_action: 'Forward' } },
    'pack/pipeline/code.json': {
      A: { action: 'Custom', custom_action_param: { key: 'Other' } },
      Target: { action: 'Click', next: 'Other' },
      Other: { recognition: 'OCR' },
    },
    'agent/bridge.py':
      '@AgentServer.custom_action("Forward")\nclass F:\n    def run(self, ctx, arg):\n        ctx.run_task(arg.custom_action_param["key"])\n',
    'agent/extra.rs': '// Unsupported language',
  });
  const r = await inspectProjectWithAgents(dir);
  assert.deepEqual(r.profile.defaultFiles, ['pack/default_pipeline.json']);
  assert.deepEqual(
    r.agentBridge.tasks.map((x) => x.callbackTargets),
    [['Target'], ['Other']],
  );
  assert.deepEqual(r.agentBridge.parse.unsupported, ['agent/extra.rs']);
  assert.equal(r.agentBridge.coverage.registrations.total, 1);
  assert.equal(r.agentBridge.tasks[0].relationships[0].sources.at(-1), 'more.json');
  assert.ok(!JSON.stringify(r).includes('custom_action_param'));
});
