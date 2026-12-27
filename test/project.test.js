import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { inspectProject, inspectProjectWithAgents } from '../src/project.js';
import { writeReports } from '../src/output.js';
import { chart, markdownReport, textReport } from '../src/render.js';
import { htmlReport } from '../src/html-report.js';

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

test('PI imports, resource selection, controller overlays and task patches stay isolated', async (t) => {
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
  const en = inspectProject(dir, { resource: 'EN' });
  assert.equal(en.profile.combinations.length, 2);
  assert.equal(en.profile.resource, 'EN');
  assert.equal(en.profile.controller, null);
  assert.deepEqual(en.kinds, { builtin: 0, mixed: 1, delegated: 1, unknown: 0 });
  const pc = inspectProject(dir, { controller: 'PC' });
  assert.deepEqual(
    pc.profile.combinations.map((c) => c.resource),
    ['CN', 'EN'],
  );
  assert.deepEqual(
    pc.graph.tasks.map((t) => t.name),
    ['Start', 'CNOnly'],
  );
  const exact = inspectProject(dir, { resource: 'CN', controller: 'PC' });
  assert.equal(exact.kinds.builtin, 2);
  assert.deepEqual(exact.profile.layers, ['assets/packs/base/pipeline']);
  const all = await inspectProjectWithAgents(dir);
  assert.deepEqual(all.graph, inspectProject(dir).graph);
  assert.deepEqual(all.profile.filters, { resource: null, controller: null });
  assert.deepEqual(
    all.profile.combinations.map((c) => [c.resource, c.controller, c.taskCount, c.loadedFiles]),
    [
      ['CN', 'PC', 2, 1],
      ['EN', 'PC', 1, 2],
      ['EN', 'Phone', 2, 3],
    ],
  );
  assert.equal(all.profile.loadedFiles, 3);
  assert.deepEqual(all.profile.layers, []);
  assert.equal(all.sources.pipelineBytes, phone.sources.pipelineBytes);
  assert.deepEqual(all.kinds, { builtin: 1, mixed: 1, delegated: 1, unknown: 0 });
  assert.deepEqual(all.graph.tasks[0].customFiles, [
    'assets/packs/base/pipeline/A.json',
    'assets/packs/english/pipeline/B.jsonc',
  ]);
  assert.deepEqual(
    all.graph.tasks.map((x) => x.profileIds),
    [[0, 1, 2], [2], [0]],
  );
  assert.deepEqual(
    all.agentBridge.tasks.map((x) => x.profileIds),
    [[0, 1, 2], [2], [0]],
  );
  assert.equal(all.agentBridge.total, 3);
  const start = all.agentBridge.tasks[0];
  assert.equal(start.mainFlow.kind, 'unknown');
  assert.equal(start.builtinShare, 0.5);
  assert.deepEqual(
    start.variants.map((v) => [v.kind, v.profileIds]),
    [
      ['purePipeline', [0, 2]],
      ['pureAgent', [1]],
    ],
  );
  assert.match(markdownReport(all), /组合 1、3 · 纯 Pipeline/);
  assert.match(htmlReport(all), /组合 2 · 纯 Agent/);
  assert.match(chart(all), /<desc [^>]*>[^<]*全部兼容组合 · 3 组/);
  assert.match(textReport(en), /资源 EN · 全部兼容控制器（2 组）/);
  assert.match(textReport(pc), /控制器 PC · 全部兼容资源（2 组）/);
  assert.match(chart(exact), /<desc [^>]*>[^<]*CN \/ PC/);
  assert.throws(() => inspectProject(dir, { controller: 'Phone', resource: 'CN' }), /compatible/);
  assert.throws(() => inspectProject(dir, { resource: 'Missing' }), /Choices: CN, EN/);
});

test('identical layers honor controller-specific options and disjoint declarations with the same name', async (t) => {
  const dir = fixture(t, {
    'interface.json': {
      resource: [{ name: 'Base', path: ['pack'] }],
      controller: [{ name: 'PC' }, { name: 'Phone' }, { name: 'Tablet' }],
      task: [
        { name: 'Exclusive', entry: 'Phone', controller: ['Phone'] },
        { name: 'Shared', entry: 'Start' },
        { name: 'Exclusive', entry: 'PC', controller: ['PC', 'Tablet'] },
      ],
      global_option: ['Mobile'],
      option: {
        Mobile: {
          controller: ['Phone'],
          default_case: 'On',
          cases: [{ name: 'On', pipeline_override: { Start: { next: 'Phone' } } }],
        },
      },
    },
    'pack/pipeline/main.json': {
      Start: { next: 'PC' },
      PC: { action: 'Click' },
      Phone: { action: 'Command' },
    },
  });
  const r = await inspectProjectWithAgents(dir);
  assert.deepEqual(
    r.graph.tasks.map((task) => [task.entry, task.profileIds]),
    [
      ['Phone', [1]],
      ['Start', [0, 1, 2]],
      ['PC', [0, 2]],
    ],
  );
  assert.deepEqual(
    r.agentBridge.tasks.map((task) => task.mainFlow.kind),
    ['pureAgent', 'unknown', 'purePipeline'],
  );
  assert.equal(r.agentBridge.mainFlows.share, 1 / 3);
  assert.equal(r.graph.tasks[1].branches, 0);
  assert.deepEqual(r.graph.tasks[1].reachableNames, ['Start', 'PC', 'Phone']);
  assert.equal(r.profile.loadedFiles, 1);
  assert.equal(r.sources.pipelineShare, null);
});

test('Go registrations are linked independently per host even with identical resources and tasks', async (t) => {
  const implementation = (target) => `package demo
type Runner struct{}
func (r *Runner) Run(ctx *maa.Context, arg *maa.CustomActionArg) bool {
 ctx.RunTask("${target}")
 return true
}
func init() { maa.AgentServerRegisterCustomAction("Pick", &Runner{}) }`;
  const dir = fixture(t, {
    'interface.json': {
      controller: [
        { name: 'PC', type: 'Win32' },
        { name: 'Linux', type: 'Linux' },
      ],
      task: [entry('Start')],
    },
    'pipeline/nodes.json': {
      Start: { action: 'Custom', custom_action: 'Pick' },
      OnWindows: { action: 'Click' },
      OnLinux: { action: 'Swipe' },
    },
    'agent/pick_windows.go': implementation('OnWindows'),
    'agent/pick_linux.go': implementation('OnLinux'),
  });
  const all = await inspectProjectWithAgents(dir);
  assert.equal(all.profile.agentHost, null);
  assert.deepEqual(
    all.profile.combinations.map((c) => c.agentHost),
    ['windows', 'linux'],
  );
  assert.equal(all.agentBridge.parse.parsed, 2);
  assert.deepEqual(all.agentBridge.coverage.registrations, { resolved: 1, total: 1, rate: 1 });
  assert.deepEqual(all.agentBridge.tasks[0].callbackTargets, ['OnWindows', 'OnLinux']);
  assert.deepEqual(
    all.agentBridge.tasks[0].relationships.map((x) => x.profileIds),
    [[0], [1]],
  );
  const pc = await inspectProjectWithAgents(dir, { controller: 'PC' });
  assert.equal(pc.profile.agentHost, 'windows');
  assert.deepEqual(pc.agentBridge.tasks[0].callbackTargets, ['OnWindows']);
});

test('unordered Pipeline roots are independent unless a load order is supplied', (t) => {
  const dir = fixture(t, {
    'interface.json': { task: [entry('Start')] },
    'resource/base/pipeline/a.json': { Start: { action: 'Click', next: 'Missing' } },
    'resource/alt/pipeline/b.json': { Start: { action: 'Command' }, Missing: { action: 'Swipe' } },
  });
  const all = inspectProject(dir);
  assert.equal(all.profile.combinations.length, 2);
  assert.equal(all.profile.loadedFiles, 2);
  assert.deepEqual(all.graph.tasks[0].missing, ['Missing']);
  assert.equal(all.kinds.unknown, 1);
  assert.match(all.warnings[0], /分别分析/);
  const explicit = inspectProject(dir, {
    pipelineRoots: ['resource/base/pipeline', 'resource/alt/pipeline'],
  });
  assert.equal(explicit.profile.combinations.length, 1);
  assert.deepEqual(explicit.graph.tasks[0].missing, []);
  assert.equal(explicit.kinds.mixed, 1);
});

test('an inferred base is shared but a controller attachment is never reused as a base', (t) => {
  const dir = fixture(t, {
    'interface.json': {
      controller: [{ name: 'PC' }, { name: 'Phone', attach_resource_path: ['resource/adb'] }],
      task: [entry('Start')],
    },
    'resource/base/pipeline/a.json': { Start: { action: 'Click' } },
    'resource/adb/pipeline/b.json': { Start: { action: 'Command' } },
  });
  const r = inspectProject(dir);
  assert.deepEqual(
    r.profile.combinations.map((c) => c.layers),
    [['resource/base/pipeline'], ['resource/base/pipeline', 'resource/adb/pipeline']],
  );
  assert.equal(r.kinds.mixed, 1);
  assert.equal(inspectProject(dir, { controller: 'PC' }).kinds.builtin, 1);
});

test('empty compatible combinations keep separate counts and never invent a denominator', async (t) => {
  const dir = fixture(t, {
    'interface.json': {
      controller: [{ name: 'A' }, { name: 'B' }],
      resource: [{ name: 'Base', path: ['resource'] }],
      task: [{ ...entry('Missing'), resource: ['Absent'] }],
    },
    'resource/pipeline/a.json': { Start: { action: 'Click' } },
  });
  const r = await inspectProjectWithAgents(dir);
  assert.deepEqual(
    r.profile.combinations.map((c) => c.taskCount),
    [0, 0],
  );
  assert.equal(r.profile.totalTasks, 1);
  assert.equal(r.graph.nodeCount, 1);
  assert.equal(r.agentBridge.total, 0);
  assert.equal(r.agentBridge.mainFlows.share, null);
  assert.doesNotMatch(chart(r) + markdownReport(r) + htmlReport(r), /NaN|undefined/);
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
  const r = inspectProject(dir, {
    agentRoots: ['agent', 'tools/auto'],
    pipelineRoots: ['tools/pack/flow'],
  });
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
  const hostile = 'Bad\n::warning:: @team|<script>';
  const dir = fixture(t, {
    'interface.json': {
      name: '<script>\\\n![x](test)',
      resource: [{ name: hostile, path: ['.'] }],
      controller: [{ name: 'Phone' }, { name: 'PC' }],
      task: [{ name: '@user|\n::error::', entry: 'Go' }],
    },
    'pipeline/nodes.json': { Go: { action: 'Click' } },
  });
  const result = inspectProject(dir, { resource: hostile });
  writeReports(join(dir, 'out'), result);
  assert.doesNotMatch(readFileSync(join(dir, 'out/report.html'), 'utf8'), /<script>/);
  assert.doesNotMatch(chart(result), /<script>/);
  assert.doesNotMatch(markdownReport(result), /<script>|!\[|@user|@team|\n::/);
  assert.doesNotMatch(textReport(result), /\n::/);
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
