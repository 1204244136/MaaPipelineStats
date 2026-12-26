import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeAgentBridge } from '../src/agent-bridge.js';
import { parseFiles } from '../src/parser.js';
import { createScriptIndex } from '../src/scripts.js';
const custom = { action: 'Custom', custom_action: 'Worker' };
const click = { action: 'Click' };
const run = (nodes, registrations = [], entry = 'S') =>
  analyzeAgentBridge({ nodes, registrations, entries: [{ name: 'T', entry }] }).tasks[0].mainFlow;
const stub = (effects, extra = {}) => [
  { kind: 'action', name: 'Worker', file: 'a.go', line: 1, resolve: () => ({ effects, ...extra }) },
];
async function python(lines) {
  const index = createScriptIndex();
  const source = [
    'import json',
    '@AgentServer.custom_action("Worker")',
    'class W:',
    '    def run(self, ctx, arg):',
    ...lines.map((s) => '        ' + s),
  ].join('\n');
  const parsed = await parseFiles([{ path: 'agent/w.py', source }], index.visit);
  assert.deepEqual(parsed.partial, []);
  return index.finish();
}
test('ten empty hops and an OCR guard cannot turn external work into Pipeline ownership', async () => {
  const regs = await python(['while ready():', '    ctx.controller.post_click(1,2)']);
  const nodes = { S: { recognition: 'OCR', next: 'N0' }, Work: custom };
  for (let i = 0; i < 10; i++) nodes['N' + i] = { next: i === 9 ? 'Work' : 'N' + (i + 1) };
  const f = run(nodes, regs);
  assert.equal(f.kind, 'pureAgent');
  assert.deepEqual(f.guards, ['S']);
  assert.ok(f.evidence[0].repeated);
  assert.equal(run({ S: custom }, regs).kind, f.kind);
});
test('one or one hundred actions in the called resource preserve the outer loop', async () => {
  const regs = await python(['while ready():', '    ctx.run_task("Part0")']);
  for (const n of [1, 100]) {
    const nodes = { S: custom };
    for (let i = 0; i < n; i++)
      nodes['Part' + i] = { ...click, ...(i < n - 1 ? { next: 'Part' + (i + 1) } : {}) };
    const f = run(nodes, regs);
    assert.equal(f.kind, 'agentLed');
    assert.equal(f.regions[1].operations, n);
    assert.equal(f.calls[0].resume.component, 'Worker');
    assert.equal(f.regions[1].via, 'subflow');
  }
});
test('many OCR calls are resource use, never resource scheduling', async () => {
  const regs = await python([
    'while ready():',
    ...Array(12).fill('    ctx.run_recognition("Read", image)'),
    '    ctx.controller.post_click(3,4)',
  ]);
  const f = run({ S: custom, Read: { recognition: 'OCR', next: 'Dead' }, Dead: click }, regs);
  assert.equal(f.kind, 'agentLed');
  assert.equal(f.pipelineControl, false);
  assert.equal(f.regions.length, 1);
});
test('shared navigation with its own long flow cannot steal caller control', async () => {
  const regs = await python(['ctx.run_task("Nav")']);
  const nodes = {
    S: { ...click, next: 'Helper' },
    Helper: { ...custom, next: 'Finish' },
    Finish: click,
    Nav: { ...click, next: 'More' },
    More: { ...click, next: 'Nav' },
  };
  assert.equal(run(nodes, regs).kind, 'pipelineLed');
  assert.equal(run({ ...nodes, S: custom }, regs).kind, 'agentLed');
});
test('the resource owns a forwarded list, code owns a generated or filtered one', async () => {
  const nodes = { S: { ...custom, custom_action_param: { routes: ['A', 'B'] } }, A: click, B: click };
  const fromConfig = ['cfg=json.loads(arg.custom_action_param)', 'for job in cfg.get("routes", []):'];
  const f = run(nodes, await python([...fromConfig, '    ctx.run_task(job)']));
  assert.equal(f.kind, 'pipelineLed');
  assert.ok(f.regions[0].sequence);
  assert.equal(run(nodes, await python(['for job in ["A","B"]:', '    ctx.run_task(job)'])).kind, 'agentLed');
  assert.equal(
    run(nodes, await python([...fromConfig, '    if allowed(job):', '        ctx.run_task(job)'])).kind,
    'agentLed',
  );
});
test('calls resume only at their own caller and postTask has no return edge', () => {
  const nodes = { S: { ...custom, next: 'B' }, B: { ...custom, next: 'C' }, C: click, Child: click };
  const f = run(
    nodes,
    stub([
      { op: 'task', target: 'Child' },
      { op: 'postTask', target: 'Child' },
    ]),
  );
  assert.deepEqual(
    f.calls.map((x) => x.resume?.then ?? null),
    [['B'], null, ['C'], null],
  );
  assert.equal(f.kind, 'mixed');
});
test('the same resource can be used in two different override contexts', () => {
  const f = run(
    { S: custom, A: click, B: click, C: click },
    stub(['B', 'C'].map((next) => ({ op: 'task', target: 'A', override: { A: { next } } }))),
  );
  assert.equal(f.regions.length, 3);
  assert.notEqual(f.calls[0].childScope, f.calls[1].childScope);
});
test('unbound work stays pending, empty cycles terminate, and unresolved cleanup is separate', () => {
  assert.equal(run({ S: custom }).kind, 'unknown');
  assert.equal(run({ S: { next: 'S' } }).kind, 'unknown');
  const f = run({ S: { ...click, on_error: 'Oops' }, Oops: custom });
  assert.equal(f.kind, 'pipelineLed');
  assert.equal(f.recovery.length, 1);
  assert.equal(
    run({ S: custom }, stub([{ op: 'task', target: 'S', origin: 'param' }], { transparent: true })).kind,
    'unknown',
  );
});
test('an isolated action, mixed business loop and reconverging checks have separate meanings', async () => {
  const regs = await python(['while ready():', '    ctx.controller.post_click(1,2)']);
  assert.equal(run({ S: click }).kind, 'purePipeline');
  assert.ok(run({ S: click }).single);
  assert.equal(
    run({ S: { ...click, next: 'W' }, W: { ...custom, next: 'F' }, F: click }, regs).kind,
    'mixed',
  );
  assert.equal(
    run(
      {
        S: { next: ['X', 'Y'] },
        X: { recognition: 'OCR', next: 'W' },
        Y: { recognition: 'OCR', next: 'W' },
        W: custom,
      },
      regs,
    ).kind,
    'pureAgent',
  );
});
test('a local recognition loop does not schedule the surrounding business flow', () => {
  const f = run(
    {
      S: { recognition: 'Custom', custom_recognition: 'Worker', ...click, next: 'B' },
      B: click,
      R: { recognition: 'OCR' },
    },
    [{ ...stub([{ op: 'recognition', target: 'R', repeated: true }])[0], kind: 'recognition' }],
  );
  assert.equal(f.kind, 'pipelineLed');
});
test('unknowns remain in the denominator and no tasks have no percentage', () => {
  const summary = (entries) =>
    analyzeAgentBridge({
      nodes: { S: click, X: custom },
      entries: entries.map((entry) => ({ name: entry, entry })),
      registrations: [],
    }).mainFlows;
  assert.equal(summary([]).share, null);
  const s = summary(['S', 'X']);
  assert.equal(s.share, 0.5);
  assert.equal(s.upper, 1);
  assert.equal(s.counts.unknown, 1);
});

test('isolated Agent OCR differs from unknown targets and from a built-in recognition', async () => {
  const n = { S: custom, Read: { recognition: 'OCR' } };
  assert.equal(run(n, await python(['ctx.run_recognition("Read",image)'])).kind, 'agentLed');
  assert.equal(run(n, await python(['ctx.run_recognition(dynamic(), image)'])).kind, 'unknown');
  assert.equal(run(n, [], 'Read').kind, 'purePipeline');
});
test('one transparent call into external work keeps both the callback and external role', () => {
  const f = run(
    { S: custom, B: { recognition: 'OCR', next: 'C' }, C: { action: 'Command' } },
    stub([{ op: 'task', origin: 'param', target: 'B' }], { transparent: true }),
  );
  assert.equal(f.kind, 'pureAgent');
  assert.equal(f.calls[0].target, 'B');
  assert.ok(f.guards.includes('B'));
});
test('unresolved route data is not an ordered choice, but conditional business routing can be proven', () => {
  const nodes = { S: { ...click, next: 'B' }, B: custom, C: click, D: click };
  const route = { op: 'next', target: 'B' };
  assert.equal(run(nodes, stub([route])).kind, 'unknown');
  const f = run(nodes, stub([{ ...route, routeCandidates: ['C', 'D'] }]));
  assert.equal(f.kind, 'mixed');
  assert.deepEqual(f.evidence[0].targets, ['C', 'D']);
  assert.equal(f.regions[0].branches, 0);
});

test('JumpBack returns to the selecting resource and is not a terminating guard', () => {
  for (const edge of ['[JumpBack]X', { name: 'X', jump_back: true }]) {
    const f = run({ S: { next: [edge, 'End'] }, X: { recognition: 'OCR', ...click }, End: {} });
    assert.ok(f.pipelineControl);
    assert.deepEqual(f.regions[0].jumpBack, [{ from: 'S', to: 'X', resume: 'S' }]);
  }
});
