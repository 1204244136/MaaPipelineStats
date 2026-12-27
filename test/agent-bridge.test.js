import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeAgentBridge, createBridgeAggregate } from '../src/agent-bridge.js';
import { analyzeGraph } from '../src/graph.js';

const reg = (kind, name, effects, extra = {}) => ({
  kind,
  name,
  file: 'agent/main.go',
  line: 12,
  resolve: () => ({ effects, ...extra }),
});

test('links Custom action back into Pipeline and follows helper task and explicit next calls', () => {
  const nodes = {
    Start: {
      action: 'Custom',
      custom_action: 'Dispatch',
      custom_action_param: { mode: 'daily' },
      next: ['End'],
    },
    End: { action: 'Click' },
    Daily: { action: 'Click' },
    Next: { action: 'Swipe' },
  };
  const registrations = [
    reg('action', 'Dispatch', [
      { op: 'next', target: 'Daily', next: ['Next'] },
      { op: 'task', target: 'Daily' },
    ]),
  ];
  const result = analyzeAgentBridge({
    nodes,
    entries: [{ name: 'Run', entry: 'Start' }],
    registrations,
    baseGraph: { tasks: [{ reachable: 2, reachableNames: ['Start', 'End'] }] },
  });
  assert.deepEqual(new Set(result.tasks[0].reachableNames), new Set(['Start', 'End', 'Daily', 'Next']));
  assert.equal(result.relationshipCount, 1);
  assert.equal(result.tasks[0].baseReachable, 2);
  assert.equal(result.tasks[0].additionalCount, 2);
});

test('extracts v2 custom recognition params and handles recursive/cyclic calls once', () => {
  const nodes = {
    Start: {
      recognition: {
        type: 'And',
        param: {
          all_of: [
            {
              recognition: {
                type: 'Custom',
                param: { custom_recognition: 'Probe', custom_recognition_param: { node: 'Picked' } },
              },
            },
          ],
        },
      },
    },
    Picked: { action: 'Click', next: ['Start'] },
  };
  let seen;
  const registrations = [
    {
      kind: 'recognition',
      name: 'Probe',
      file: 'agent/a.cpp',
      line: 4,
      resolve: (p) => {
        seen = p;
        return { effects: [{ op: 'task', target: p.node }] };
      },
    },
  ];
  const result = analyzeAgentBridge({
    nodes,
    entries: [{ name: 'R', entry: 'Start' }],
    registrations,
    baseGraph: { tasks: [{ reachable: 1 }] },
  });
  assert.deepEqual(seen, { node: 'Picked' });
  assert.equal(result.tasks[0].reachableNames.length, 2);
  assert.equal(result.relationshipCount, 1);
  assert.equal(result.tasks[0].diagnostics.length, 0);
});

test('reports dynamic and unresolved calls without inventing target nodes', () => {
  const nodes = { Start: { action: 'Custom', custom_action: 'Open' } };
  const registrations = [
    reg(
      'action',
      'Open',
      [
        { op: 'task', target: null, dynamic: true, reason: 'computed target' },
        { op: 'task', target: 'Missing' },
      ],
      { incomplete: true },
    ),
  ];
  const result = analyzeAgentBridge({
    nodes,
    entries: [{ name: 'R', entry: 'Start' }],
    registrations,
    baseGraph: { tasks: [{}] },
  });
  assert.deepEqual(result.tasks[0].reachableNames, ['Start']);
  assert.ok(result.tasks[0].diagnostics.some((x) => x.includes('动态调用')));
  assert.ok(result.tasks[0].diagnostics.some((x) => x.includes('Missing')));
  assert.ok(result.tasks[0].diagnostics.some((x) => x.includes('分析不完整')));
});

const analyze = (nodes, effects = [], extra = {}) =>
  analyzeAgentBridge({
    nodes,
    entries: [{ name: 'Run', entry: 'Start' }],
    registrations: [reg('action', 'Worker', effects, extra)],
    baseGraph: { tasks: [{ reachable: 1, reachableNames: ['Start'] }] },
  }).tasks[0];
const start = { action: 'Custom', custom_action: 'Worker' };
test('single-operation modes do not activate other operations or edges', () => {
  const nodes = {
    Start: start,
    Hit: { recognition: 'OCR', action: 'Custom', custom_action: 'Unknown', next: 'Dead' },
    Tap: { recognition: 'Custom', custom_recognition: 'Unbound', action: 'Click', next: 'Dead' },
    Dead: { action: 'Swipe' },
  };
  const t = analyze(
    nodes,
    [
      { op: 'recognition', target: 'Hit' },
      { op: 'action', target: 'Tap' },
    ],
    { control: true },
  );
  assert.equal(t.classification, 'agent');
  assert.equal(t.builtin, 2);
  assert.equal(t.additionalCount, 2);
  assert.deepEqual(t.diagnostics, []);
  assert.deepEqual(t.callbackModes, { recognition: 1, action: 1 });
});
test('unreached patches, direct API and temporary notices are not named callbacks', () => {
  const t = analyze({ Start: start, X: { action: 'Click' }, Y: { action: 'Swipe' } }, [
    { op: 'override', override: { X: { next: ['Y'] } } },
    { op: 'directRecognition', target: 'OCR' },
    { op: 'notify', target: 'Log' },
  ]);
  assert.equal(t.additionalCount, 0);
  assert.equal(t.callback, 'none');
  assert.equal(t.direct, 1);
  assert.equal(t.classification, 'agent');
});
test('per-call node overrides stay local, preserve ordered stop rules and can create routing nodes', () => {
  const nodes = {
    Start: start,
    A: { action: 'Click', next: ['B'] },
    B: { action: 'Swipe' },
    Off: { enabled: false },
    Dead: { action: 'Click' },
  };
  const pre = analyze(nodes, [{ op: 'task', target: 'A', override: { A: { next: [] } } }]);
  assert.equal(pre.classification, 'single');
  assert.deepEqual(pre.additionalNames, ['A']);
  const t = analyze(
    nodes,
    [
      { op: 'task', target: 'A', override: { A: { next: [] } } },
      { op: 'task', target: 'Temp', origin: 'param', override: { Temp: { next: ['Off', 'A', 'Dead'] } } },
    ],
    { control: true },
  );
  assert.equal(t.classification, 'joint');
  assert.deepEqual(t.additionalNames, ['A', 'B']);
  assert.deepEqual(t.relationships[0].effects[1].accepted, ['A']);
  assert.deepEqual(t.callbackTargets, ['A']);
});
test('padding and missing definitions cannot produce a pipeline score', () => {
  assert.equal(
    analyze({ Start: { next: 'Pad' }, Pad: { next: 'Click' }, Click: { action: 'Click' } }).classification,
    'single',
  );
  assert.equal(analyze({ Start: { action: 'Click', next: 'Unknown' } }).classification, 'unknown');
  assert.equal(
    analyze({ Start: { action: 'Click', next: 'Wait' }, Wait: { recognition: 'OCR' } }).classification,
    'pipeline',
  );
  assert.equal(analyze({ Start: start }, [{ op: 'task', target: null }]).callback, 'unresolved');
  assert.equal(analyze({ Start: {} }).classification, 'unknown');
});
test('counts registration and dynamic site coverage once across tasks and leaves empty denominators blank', () => {
  const nodes = { Start: start, Child: { action: 'Click' } };
  const entries = ['X', 'Y'].map((name) => ({ name, entry: 'Start' }));
  const r = analyzeAgentBridge({
    nodes,
    entries,
    registrations: [
      reg('action', 'Worker', [
        { op: 'task', target: 'Child', dynamic: true },
        { op: 'task', target: null, dynamic: true },
      ]),
    ],
  });
  assert.deepEqual(r.coverage.dynamicSites, { resolved: 0, total: 1, rate: 0 });
  assert.equal(r.coverage.registrations.total, 1);
  assert.equal(r.callbacks.confirmed, 2);
  assert.equal(r.kinds.unknown, 2);
  assert.equal(r.participationShare, 0);
  assert.equal(analyzeAgentBridge({ nodes: {}, entries: [], registrations: [] }).independentShare, null);
});

test('named notification and empty action modes do not count as business callbacks', () => {
  const r = analyze(
    {
      Start: start,
      N: { focus: { message: 'hi' } },
      Check: { recognition: 'OCR', next: 'Live' },
      Live: { action: 'Click' },
    },
    [
      { op: 'task', target: 'N' },
      { op: 'action', target: 'Check' },
    ],
  );
  assert.equal(r.callback, 'none');
  assert.equal(r.builtin, 0);
  assert.deepEqual(
    r.relationships[0].effects.map((e) => e.status),
    ['notification', 'empty'],
  );
});
test('ambiguous registration, same-name action and recognition and task-local anchors stay distinct', () => {
  const nodes = {
    Start: { ...start, anchor: { dest: 'Good' }, next: '[Anchor]dest' },
    Good: { action: 'Swipe' },
    Other: { action: 'Click' },
  };
  const entries = [
    { name: 'one', entry: 'Start' },
    { name: 'two', entry: 'Start', override: { Start: { anchor: { dest: 'Other' } } } },
  ];
  const single = analyzeAgentBridge({
    nodes,
    entries,
    registrations: [
      reg('action', 'Worker', []),
      reg('recognition', 'Worker', [{ op: 'task', target: 'Other' }]),
    ],
  });
  assert.deepEqual(
    single.tasks.map((t) => t.reachableNames),
    [
      ['Start', 'Good'],
      ['Start', 'Other'],
    ],
  );
  const ambiguous = analyzeAgentBridge({
    nodes,
    entries,
    registrations: [reg('action', 'Worker', []), reg('action', 'Worker', [{ op: 'task', target: 'Other' }])],
  });
  assert.equal(ambiguous.callbacks.unresolved, 2);
  assert.equal(ambiguous.coverage.registrations.resolved, 0);
});

test('forwarded parameter sequences must not reenter the original unpatched scope', () => {
  const t = analyze(
    {
      Start: start,
      One: { action: 'Click' },
      Two: { action: 'Swipe', next: ['Dead'] },
      Dead: { action: 'Click' },
    },
    [
      { op: 'task', target: 'One', origin: 'param' },
      { op: 'task', target: 'Two', origin: 'param', override: { Two: { next: [] } } },
    ],
    { transparent: true },
  );
  assert.deepEqual(t.additionalNames, ['One', 'Two']);
  assert.equal(t.classification, 'pipeline');
});
test('changing a future edge does not execute the patched node by itself', () => {
  const t = analyze({ Start: start, Distant: { action: 'Click' }, Child: { action: 'Swipe' } }, [
    { op: 'next', target: 'Distant', next: ['Child'] },
  ]);
  assert.equal(t.callback, 'none');
  assert.equal(t.additionalCount, 0);
  assert.equal(t.classification, 'agent');
});
test('dynamic site unresolved in one context is not fully covered in another', () => {
  const nodes = { Start: { ...start, custom_action_param: { route: 'Done' } }, Done: { action: 'Click' } };
  const entries = [
    { name: 'a', entry: 'Start' },
    { name: 'b', entry: 'Start', override: { Start: { custom_action_param: {} } } },
  ];
  const registrations = [
    {
      kind: 'action',
      name: 'Worker',
      file: 'impl.py',
      line: 1,
      resolve(p) {
        return { effects: [{ op: 'task', target: p.route, dynamic: true, line: 9 }] };
      },
    },
  ];
  const result = analyzeAgentBridge({ nodes, entries, registrations });
  assert.deepEqual(result.coverage.dynamicSites, { resolved: 0, total: 1, rate: 0 });
  assert.deepEqual(
    result.tasks.map((t) => t.callback),
    ['confirmed', 'unresolved'],
  );
});

test('conditional topology changes keep the preexisting path while unconditional ones replace it', () => {
  const nodes = {
    Start: { ...start, next: 'Original' },
    Original: { action: 'Click' },
    Replacement: { action: 'Swipe' },
  };
  for (const conditional of [false, true]) {
    const t = analyze(nodes, [{ op: 'next', target: 'Start', next: ['Replacement'], conditional }]);
    assert.equal(t.reachableNames.includes('Original'), conditional);
    assert.ok(t.reachableNames.includes('Replacement'));
    assert.equal(t.callback, 'none');
  }
});
test('an empty project has no apparent coverage and all selected tasks stay in the denominator', () => {
  const entries = ['Start', 'Unknown', 'One'].map((entry) => ({ entry, name: entry }));
  const r = analyzeAgentBridge({
    nodes: { Start: { action: 'Click', next: 'One' }, One: { action: 'Swipe' } },
    entries,
    registrations: [],
  });
  assert.equal(r.independentShare, 1 / 3);
  assert.equal(r.participationShare, 1 / 3);
  assert.equal(r.coverage.tasks.total, 3);
  assert.equal(r.kinds.single, 1);
  assert.equal(r.kinds.unknown, 1);
  assert.equal(r.coverage.dynamicSites.rate, null);
});

test('first decision is local, while callback and whole-path evidence remain transitive', () => {
  const nodes = {
    Start: { next: ['Gate', 'Exit'] },
    Gate: { recognition: 'OCR', next: 'Shared' },
    Exit: { action: 'StopTask' },
    Shared: start,
    Child: { action: 'Click', next: 'Done' },
    Done: { action: 'Swipe' },
  };
  const result = analyzeAgentBridge({
    nodes,
    entries: ['Start', 'Shared', 'Done', 'Exit'].map((entry) => ({ entry, name: entry })),
    registrations: [reg('action', 'Worker', [{ op: 'task', target: 'Child' }], { control: true })],
  });
  assert.deepEqual(result.firstDecisions, { pipeline: 1, agent: 1, joint: 0, single: 1, unknown: 1 });
  assert.equal(result.tasks[0].classification, 'joint');
  assert.equal(result.tasks[0].firstDecision.node, 'Gate');
  assert.equal(result.tasks[1].firstDecision.owner, 'agent');
  assert.equal(result.tasks[0].callback, 'confirmed');
  assert.deepEqual(result.operationMix, { builtinOnly: 1, mixed: 2, externalOnly: 0, unknown: 1 });
});
test('an injected parameter choice is joint, an unresolved entry stays unknown', () => {
  const nodes = { Start: start, A: { recognition: 'OCR' }, B: { action: 'Click' } };
  const t = analyze(
    nodes,
    [{ op: 'task', origin: 'param', target: 'Holder', override: { Holder: { next: ['A', 'B'] } } }],
    { control: true },
  );
  assert.equal(t.firstDecision.owner, 'joint');
  assert.deepEqual(t.firstDecision.next, ['A', 'B']);
  assert.equal(
    analyze(nodes, [{ op: 'task', target: null, dynamic: true, possibleTargets: ['A', 'Missing'] }])
      .firstDecision.owner,
    'unknown',
  );
  assert.deepEqual(
    analyze(nodes, [{ op: 'task', target: null, dynamic: true, possibleTargets: ['A', 'Missing'] }])
      .callbackTargets,
    [],
  );
  assert.equal(analyze({ Start: start }, [{ op: 'notify', target: 'Notice' }]).firstDecision.owner, 'single');
});
test('transparent parameter forwarding follows one target, and cycles terminate', () => {
  const nodes = { Start: start, A: { action: 'Click', next: 'B' }, B: { action: 'Swipe' } };
  const forward = (target) =>
    analyze(nodes, [{ op: 'task', origin: 'param', target }], { transparent: true });
  assert.equal(forward('A').firstDecision.node, 'A');
  assert.equal(forward('Start').firstDecision.owner, 'unknown');
  assert.equal(analyze(nodes, [{ op: 'task', target: 'A' }]).firstDecision.owner, 'agent');
});

test('route resolution and dynamic calls have separate denominators', () => {
  const r = analyzeAgentBridge({
    nodes: { Start: start, End: { action: 'Click' } },
    entries: [{ name: 'R', entry: 'Start' }],
    registrations: [
      reg('action', 'Worker', [
        { op: 'next', target: 'Start', dynamic: true, line: 1 },
        { op: 'task', target: 'End', dynamic: true, line: 2 },
      ]),
    ],
  });
  assert.deepEqual(r.coverage.mutationSites, { total: 1, resolved: 0, rate: 0 });
  assert.deepEqual(r.coverage.dynamicSites, { total: 1, resolved: 1, rate: 1 });
});

const shared = { taskId: 2, name: 'Shared', entry: 'Start' };
function acrossProfiles(profiles) {
  const aggregate = createBridgeAggregate();
  for (const [profileId, { nodes, registrations = [], entries = [shared], profileIds }] of profiles.entries())
    analyzeAgentBridge({
      nodes,
      entries,
      registrations,
      aggregate,
      profileIds: profileIds ?? [profileId],
      baseGraph: analyzeGraph(nodes, entries),
    });
  return aggregate.finish();
}

test('aggregate votes once per declaration, orders PI tasks and separates mutually exclusive flows', () => {
  const a = { Start: { action: 'Click', next: 'A' }, A: { action: 'Swipe' } };
  const b = { Start: { action: 'Command' } };
  const r = acrossProfiles([
    { nodes: a, profileIds: [3, 0] },
    { nodes: b, entries: [{ ...shared, taskId: 1, name: 'Only' }, shared] },
    { nodes: a },
  ]);
  assert.deepEqual(
    r.tasks.map((t) => t.name),
    ['Only', 'Shared'],
  );
  assert.equal(r.total, 2);
  assert.equal(r.mainFlows.agentShare, 0.5);
  assert.equal(r.mainFlows.counts.unknown, 1);
  assert.equal(r.builtinShare, 1 / 3);
  const t = r.tasks[1];
  assert.deepEqual(t.profileIds, [0, 1, 2, 3]);
  assert.deepEqual(
    t.variants.map((v) => [v.profileIds, v.kind]),
    [
      [[0, 2, 3], 'purePipeline'],
      [[1], 'pureAgent'],
    ],
  );
  assert.equal(t.classification, 'unknown');
  assert.equal(t.firstDecision.owner, 'unknown');
  assert.equal(t.mainFlow.single, false);
  assert.equal(t.partial, false);
  assert.match(t.mainFlow.explanation, /不同配置/);
  assert.equal(t.mainFlow.regions.length, 2);
  assert.deepEqual(t.pipelineEvidence, [{ from: 'Start', to: ['A'], profileIds: [0, 2, 3] }]);
  assert.equal(t.pipelineDecisions, 1);
});

test('a shared leader survives pure and led variants, but not a mixed or unresolved variant', () => {
  const click = { action: 'Click' };
  const pipeline = { nodes: { Start: { ...click, next: 'End' }, End: click } };
  const assisted = { nodes: { ...pipeline.nodes, End: { action: 'Command' } } };
  const agent = {
    nodes: { Start: start },
    registrations: [reg('action', 'Worker', [{ op: 'controller', repeated: true }], { control: true })],
  };
  const delegated = {
    nodes: { Start: start, End: click },
    registrations: [reg('action', 'Worker', [{ op: 'task', target: 'End' }], { control: true })],
  };
  const mixed = {
    nodes: { Start: { ...click, next: 'Work' }, Work: { ...start, next: 'End' }, End: click },
    registrations: agent.registrations,
  };
  const kind = (...profiles) => acrossProfiles(profiles).tasks[0].mainFlow.kind;
  assert.equal(kind(pipeline, assisted), 'pipelineLed');
  assert.equal(kind(delegated, agent), 'agentLed');
  assert.equal(kind(mixed, mixed), 'mixed');
  assert.equal(kind(pipeline, mixed), 'unknown');
  assert.equal(kind(pipeline, { nodes: {} }), 'unknown');
});

test('aggregate unions capabilities and callback evidence, and requires coverage in every context', () => {
  const nodes = { Start: start, Child: { action: 'Click' } };
  const worker = (target, next) =>
    reg('action', 'Worker', [
      { op: 'controller' },
      { op: 'task', target, dynamic: true, line: 20 },
      { op: 'next', target: 'Start', next, line: 30 },
    ]);
  const resolved = { nodes, registrations: [worker('Child', ['Child'])] };
  const r = acrossProfiles([resolved, resolved, { nodes, registrations: [worker(null)] }, { nodes }]);
  assert.equal(r.registrations, 1);
  assert.equal(r.callbacks.confirmed, 1);
  assert.equal(r.partial, 1);
  for (const key of ['registrations', 'dynamicSites', 'mutationSites'])
    assert.deepEqual(r.coverage[key], { resolved: 0, total: 1, rate: 0 });
  const t = r.tasks[0];
  assert.deepEqual([t.builtin, t.custom, t.direct], [1, 1, 1]);
  assert.equal(t.builtinShare, 1 / 3);
  assert.deepEqual(t.callbackModes, { task: 1 });
  assert.deepEqual(t.callbackTargets, ['Child']);
  assert.equal(t.relationships.length, 3);
  assert.deepEqual(t.relationships[0].profileIds, [0, 1]);
  assert.deepEqual(t.mainFlow.calls[0].profileIds, [0, 1]);
  assert.deepEqual(t.additionalNames, ['Child']);
  assert.equal(
    acrossProfiles([resolved, { nodes: { Start: { next: 'Child' }, Child: nodes.Child } }]).tasks[0]
      .additionalCount,
    0,
  );
});
