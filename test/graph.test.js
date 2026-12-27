import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeGraph, applyOverride, createGraphAggregate } from '../src/graph.js';

const run = (nodes, ...roots) =>
  analyzeGraph(
    nodes,
    roots.map((entry) => ({ name: entry, entry })),
  );

test('profile unions deduplicate evidence and count only branches that occur in one profile', () => {
  const all = createGraphAggregate();
  const task = { taskId: 10, name: 'Shared', entry: 'A' };
  const common = { Check: { recognition: 'OCR' }, Left: { next: ['Check', 'Act'] } };
  const pc = {
    ...common,
    A: { next: 'Left' },
    Act: { action: 'Click' },
    Unused: { action: 'Custom' },
  };
  const phone = {
    ...common,
    A: { next: 'Right' },
    Right: { next: ['Check', 'Act'] },
    Act: { action: 'Command' },
  };
  const first = analyzeGraph(pc, [task], all);
  assert.deepEqual(all.finish(), first);
  analyzeGraph(pc, [task], all);
  assert.deepEqual(all.finish(), first);
  const second = analyzeGraph(phone, [{ taskId: 2, name: 'Shared', entry: 'Check' }, task], all);
  assert.deepEqual(
    second.tasks.map((t) => t.kind),
    ['builtin', 'mixed'],
  );
  const result = all.finish();
  assert.deepEqual(result.tasks[0], second.tasks[0]);
  const combined = result.tasks[1];
  assert.deepEqual(combined.reachableNames.sort(), ['A', 'Act', 'Check', 'Left', 'Right']);
  assert.equal(combined.reachable, 5);
  assert.equal(combined.branches, 2);
  assert.equal(combined.kind, 'mixed');
  assert.equal(combined.builtin, 2);
  assert.equal(combined.custom, 1);
  assert.equal(combined.builtinExample, first.tasks[0].builtinExample);
  assert.equal(combined.customExample, 'Act');
  assert.equal(result.nodeCount, 6);
  assert.equal(result.customNodeCount, 2);
  assert.equal(result.reachableNodeCount, 5);
  assert.equal(result.reachableBuiltinCount, 2);
  assert.equal(result.reachableCustomCount, 1);
  assert.equal(result.reachableBothCount, 1);
});

test('a complete profile cannot fill missing references or absent evidence in another', () => {
  const all = createGraphAggregate();
  const tasks = ['A', 'B', 'C'].map((entry, taskId) => ({ taskId, name: entry, entry }));
  analyzeGraph({ A: { next: 'X' }, B: {}, C: { action: 'Unrecognized' } }, tasks, all);
  analyzeGraph({ A: { next: 'Y' }, X: { action: 'Click' } }, [tasks[0]], all);
  const click = { action: 'Click' };
  analyzeGraph({ A: { next: 'Y' }, B: click, C: click, Y: click }, tasks, all);
  const result = all.finish();
  assert.deepEqual(
    result.tasks.map((t) => t.kind),
    ['unknown', 'unknown', 'unknown'],
  );
  assert.deepEqual(result.tasks[0].missing, ['X', 'Y']);
  assert.deepEqual(result.tasks[0].reachableNames, ['A', 'Y']);
  assert.equal(result.tasks[0].builtinExample, 'Y');
});

test('pure dispatch, external handoff and useful built-in work are distinct', () => {
  const report = run(
    {
      $schema: {},
      NoOp: { recognition: 'DirectHit', action: { type: 'DoNothing' }, next: 'End' },
      End: { action: 'StopTask' },
      Python: { action: 'Command', exec: 'python', args: ['bot.py'] },
      Call: { action: { type: 'Custom', param: { next: 'Unused', action: 'Click' } } },
      Adb: { action: 'Shell' },
      Verify: { recognition: 'TemplateMatch', action: 'Click', next: 'Adb' },
      Unused: { action: 'Click' },
    },
    'NoOp',
    'Python',
    'Call',
    'Verify',
  );
  assert.deepEqual(
    report.tasks.map((task) => task.kind),
    ['unknown', 'delegated', 'delegated', 'mixed'],
  );
  assert.equal(report.nodeCount, 7);
  assert.equal(report.customNodeCount, 3);
  assert.equal(report.reachableNodeCount, 6);
  assert.equal(report.reachableCustomCount, 3);
  assert.equal(report.reachableBuiltinCount, 1);
  assert.equal(report.reachableBothCount, 0);
  assert.deepEqual(report.tasks[3], {
    name: 'Verify',
    entry: 'Verify',
    kind: 'mixed',
    reachableNames: ['Verify', 'Adb'],
    reachable: 2,
    builtin: 1,
    custom: 1,
    branches: 0,
    missing: [],
    builtinExample: 'Verify',
    customExample: 'Adb',
  });
});

test('v1/v2 nested recognitions can provide both kinds of evidence on the same node', () => {
  const report = run(
    {
      Dialog: {
        recognition: {
          type: 'And',
          param: {
            all_of: [
              { recognition: 'Or', any_of: [{ recognition: { type: 'Custom' } }, { recognition: 'OCR' }] },
              { recognition: 'DirectHit' },
            ],
          },
        },
      },
    },
    'Dialog',
  );
  assert.equal(report.tasks[0].kind, 'mixed');
  assert.equal(report.reachableBothCount, 1);
  assert.equal(report.customNodeCount, 1);
});

test('named recognitions omit actions and outgoing edges unless also reached for execution', () => {
  const nodes = {
    A: { recognition: 'And', all_of: ['B'] },
    B: { recognition: 'OCR', action: 'Custom', next: 'C' },
    C: { action: 'Click' },
    D: { recognition: 'Or', any_of: ['B'], next: 'B' },
  };
  const report = run(nodes, 'A', 'D', 'B');
  assert.deepEqual(
    report.tasks.map((t) => [t.kind, t.reachable, t.custom]),
    [
      ['builtin', 2, 0],
      ['mixed', 3, 1],
      ['mixed', 2, 1],
    ],
  );
  assert.equal(report.tasks[0].builtinExample, 'B');
  assert.equal(report.tasks[0].customExample, null);
  assert.equal(report.reachableNodeCount, 4);
  assert.equal(report.reachableBothCount, 1);
  assert.equal(run(nodes, 'A').reachableCustomCount, 0);
});

test('cycles and repeated targets terminate, JumpBack and on_error follow distinct destinations', () => {
  const result = run(
    {
      A: { next: ['[JumpBack]B', { name: 'B', jump_back: true }], on_error: { name: 'C' } },
      B: { recognition: 'NNDetect', next: 'A' },
      C: { action: 'Custom', interrupt: 'A' },
    },
    'A',
  ).tasks[0];
  assert.equal(result.kind, 'mixed');
  assert.equal(result.reachable, 3);
  assert.equal(result.branches, 1);
});

test('anchors follow reachable writers even if a use is visited first, with no cross-task leakage', () => {
  const nodes = {
    A: { next: ['Set', 'Use'] },
    Set: { recognition: 'OCR', anchor: { slot: 'Click' }, next: 'Use' },
    Unrelated: { anchor: { slot: 'Run' }, next: 'Use' },
    Use: { next: ['[JumpBack][Anchor]slot', { name: 'slot', anchor: true }] },
    Click: { action: 'Click', anchor: ['self'], next: '[Anchor]self' },
    Run: { action: 'Command', anchor: 'self', next: '[Anchor]self' },
    Clear: { anchor: { slot: '' }, action: 'Swipe', next: 'Use' },
  };
  const { tasks } = run(nodes, 'A', 'Unrelated', 'Use', 'Clear');
  assert.deepEqual(
    tasks.map((t) => [t.kind, t.reachable, t.branches]),
    [
      ['builtin', 4, 1],
      ['delegated', 3, 0],
      ['unknown', 1, 0],
      ['builtin', 2, 0],
    ],
  );
  assert.deepEqual(tasks[2].missing, ['[Anchor]slot']);
});

test('unresolved references, unknown operations and disabled nodes cannot inflate the built-in category', () => {
  const { tasks } = run(
    {
      A: { recognition: 'And', all_of: ['MissingReco'], action: 'Click', next: ['Gone', 'Gone'] },
      B: { recognition: 'OCR', action: 'FutureAction' },
      C: { next: ['D', 'E'] },
      D: { enabled: false, action: 'Click' },
      E: { action: 'Custom' },
    },
    'A',
    'B',
    'C',
    'MissingEntry',
  );
  assert.deepEqual(tasks[0].missing, ['Gone', 'MissingReco']);
  assert.deepEqual(
    tasks.map((t) => t.kind),
    ['unknown', 'unknown', 'delegated', 'unknown'],
  );
  assert.equal(tasks[2].branches, 0);
  assert.deepEqual(tasks[3].missing, ['MissingEntry']);
});

test('each task gets a private override layer, including v2 parameter-only changes and new nodes', () => {
  const nodes = Object.assign(Object.create(null), {
    A: { recognition: { type: 'And', param: { all_of: ['B'] } }, next: 'D' },
    B: { recognition: 'OCR' },
    D: { action: 'Custom', enabled: false },
  });
  const before = JSON.stringify(nodes);
  const override = Object.assign(Object.create(null), {
    A: { recognition: { param: { all_of: ['E'] } } },
    D: { enabled: true },
    E: { recognition: 'Custom' },
  });
  const report = analyzeGraph(nodes, [
    { name: 'changed', entry: 'A', override },
    { name: 'original', entry: 'A' },
    { name: 'action changed', entry: 'A', override: { A: { action: 'Command' } } },
  ]);
  assert.equal(JSON.stringify(nodes), before);
  assert.deepEqual(
    report.tasks.map((t) => t.kind),
    ['delegated', 'builtin', 'mixed'],
  );
  assert.equal(report.reachableNodeCount, 4);
  assert.equal(report.nodeCount, 4);
  assert.equal(report.reachableCustomCount, 3);
});

test('large cyclic graphs need no JavaScript recursion or path enumeration', () => {
  const nodes = Object.create(null);
  for (let i = 0; i < 12000; i++) nodes[i] = { next: String((i + 1) % 12000) };
  nodes[6000].action = 'Click';
  const report = run(nodes, '0');
  assert.equal(report.tasks[0].kind, 'builtin');
  assert.equal(report.tasks[0].reachable, 12000);
});

test('layer overlays inherit types and resolve mixed v1/v2 And/Or operands without mutating the base', () => {
  const base = {
    recognition: { type: 'And', param: { all_of: ['OCR'] } },
    action: { type: 'Custom', param: { custom_action: 'Old' } },
  };
  const layer = applyOverride(base, { all_of: ['External'], action: { param: { custom_action: 'New' } } });
  const other = applyOverride(
    { recognition: 'And', all_of: ['OCR'] },
    { recognition: { param: { box_index: 0 } } },
  );
  const { tasks } = run(
    {
      base,
      layer,
      other,
      OCR: { recognition: 'OCR' },
      External: { recognition: 'Custom' },
    },
    'base',
    'layer',
    'other',
  );
  assert.deepEqual(
    tasks.map((t) => t.kind),
    ['mixed', 'delegated', 'builtin'],
  );
  assert.equal(tasks[1].custom, 2);
  assert.equal(base.action.param.custom_action, 'Old');
});

test('StopTask cuts off declared but unreachable work', () => {
  const task = run(
    {
      Start: { action: 'Command', next: 'Stop' },
      Stop: { action: 'StopTask', next: 'Padding' },
      Padding: { action: 'Click' },
    },
    'Start',
  ).tasks[0];
  assert.equal(task.kind, 'delegated');
  assert.equal(task.reachable, 2);
});

test('first unconditional hit closes only its own candidate list, including JumpBack and v2', () => {
  const padding = Array.from({ length: 99 }, (_, index) => 'Padding' + index);
  const result = run(
    {
      Entry: {
        next: ['[JumpBack]Python', ...padding, '[Anchor]never', 'Missing'],
        on_error: [{ name: 'Recover' }, 'Click'],
      },
      Python: { action: 'Custom' },
      Recover: { recognition: { type: 'DirectHit', param: {} }, action: 'Shell' },
      Click: { action: 'Click' },
      ...Object.fromEntries(padding.map((name) => [name, { action: 'Click' }])),
    },
    'Entry',
  );
  const task = result.tasks[0];
  assert.equal(task.kind, 'delegated');
  assert.equal(task.builtin, 0);
  assert.equal(task.custom, 2);
  assert.equal(task.reachable, 3);
  assert.equal(task.branches, 1);
  assert.deepEqual(task.missing, []);
  assert.equal(result.reachableBuiltinCount, 0);
});

test('zero hit limit skips execution, including anchors, with private per-task overrides', () => {
  const nodes = {
    Entry: { next: ['Off', 'Blocked', 'Python', 'Click'] },
    Off: { enabled: false, action: 'Click' },
    Blocked: { max_hit: 0, action: 'Click', anchor: 'secret', next: 'Missing' },
    Python: { action: 'Custom' },
    Click: { action: 'Click' },
    Use: { anchor: { slot: 'Blocked' }, next: ['[Anchor]slot', 'Python'] },
  };
  const { tasks } = analyzeGraph(nodes, [
    { name: 'standard', entry: 'Entry' },
    { name: 'overridden', entry: 'Entry', override: { Python: { max_hit: 0 } } },
    { name: 'blocked entry', entry: 'Blocked' },
    { name: 'blocked anchor', entry: 'Use' },
  ]);
  assert.deepEqual(
    tasks.map((t) => [t.kind, t.reachable, t.branches]),
    [
      ['delegated', 2, 0],
      ['builtin', 2, 0],
      ['unknown', 0, 0],
      ['delegated', 2, 0],
    ],
  );
});

test('conditional, bounded, inverted and ROI-dependent candidates keep the fallback', () => {
  for (const first of [
    { recognition: 'OCR' },
    { max_hit: 1 },
    { inverse: true },
    { roi: 'Previous' },
    { roi_offset: [1, 2, 3, 4] },
    { recognition: { type: 'DirectHit', param: { roi: '[Anchor]box' } } },
  ]) {
    const task = run(
      {
        Entry: { next: ['Maybe', 'Fallback'] },
        Maybe: { ...first, action: 'Custom' },
        Fallback: { action: 'Click' },
      },
      'Entry',
    ).tasks[0];
    assert.equal(task.kind, 'mixed', JSON.stringify(first));
    assert.equal(task.branches, 1);
  }
});

test('a known local anchor can cut off later candidates, a potentially unset one cannot', () => {
  const nodes = {
    Local: { anchor: { slot: 'Python' }, next: ['[Anchor]slot', 'Click'] },
    Other: { anchor: { slot: 'Python' }, next: 'Use' },
    Use: { next: ['[Anchor]slot', 'Click'] },
    Python: { action: 'Command' },
    Click: { action: 'Click' },
  };
  const { tasks } = run(nodes, 'Local', 'Other');
  assert.deepEqual(
    tasks.map((t) => [t.kind, t.branches]),
    [
      ['delegated', 0],
      ['mixed', 1],
    ],
  );
});
