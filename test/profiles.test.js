import assert from 'node:assert/strict';
import test from 'node:test';
import { applyDefaults, mergeDefaults, resolveTasks } from '../src/profiles.js';

const profile = (pi, fragments = [{ path: 'interface.json', data: pi }], extra = {}) =>
  resolveTasks({
    pi,
    fragments,
    resource: { name: 'base', ...extra.resource },
    controller: { name: 'PC', type: 'Win32', ...extra.controller },
    nodes: { Start: { action: 'Click' }, Target: { enabled: false, action: 'Click' } },
    warnings: [],
  });

test('resolves scopes and nested default options in protocol order', () => {
  const pi = {
    global_option: ['global'],
    option: {
      global: {
        type: 'switch',
        default_case: 'Yes',
        cases: [{ name: 'Yes', pipeline_override: { Start: { attach: { global: true } } } }],
      },
      resource: {
        type: 'switch',
        default_case: 'Yes',
        cases: [{ name: 'Yes', pipeline_override: { Start: { attach: { scope: 'resource' } } } }],
      },
      controller: {
        type: 'switch',
        default_case: 'Yes',
        cases: [{ name: 'Yes', pipeline_override: { Start: { attach: { scope: 'controller' } } } }],
      },
      child: {
        type: 'switch',
        default_case: 'Yes',
        cases: [{ name: 'Yes', pipeline_override: { Start: { attach: { child: true } } } }],
      },
      taskOption: {
        type: 'switch',
        default_case: 'Yes',
        cases: [
          { name: 'Yes', option: ['child'], pipeline_override: { Start: { attach: { scope: 'task' } } } },
        ],
      },
    },
    resource: [{ name: 'base', option: ['resource'] }],
    controller: [{ name: 'PC', option: ['controller'] }],
    task: [{ name: 'Run', entry: 'Start', option: ['taskOption'] }],
  };
  const result = profile(pi);
  assert.equal(result.entries.length, 1);
  assert.deepEqual(result.entries[0].override.Start.attach, {
    global: true,
    scope: 'task',
    child: true,
  });
});

test('does not guess missing defaults, but retains an explicit task override', () => {
  const pi = {
    option: {
      unknown: { type: 'switch', cases: [{ name: 'Yes', pipeline_override: { Target: { enabled: true } } }] },
    },
    task: [
      { name: 'Run', entry: 'Start', option: ['unknown'], pipeline_override: { Start: { rate_limit: 0 } } },
    ],
  };
  const warnings = [];
  const result = resolveTasks({
    pi,
    fragments: [{ path: 'interface.json', data: pi }],
    resource: { name: 'base' },
    controller: { name: 'PC' },
    nodes: {},
    warnings,
  });
  assert.equal(result.entries[0].override.Start.rate_limit, 0);
  assert.equal(result.entries[0].override.Target, undefined);
  assert.match(result.entries[0].profileIssues[0], /default_case/);
  assert.match(warnings[0], /无法确定/);
});

test('filters inactive task and option declarations, and reports duplicate names', () => {
  const pi = {
    option: {
      android: {
        type: 'switch',
        controller: ['Android'],
        default_case: 'Yes',
        cases: [{ name: 'Yes', pipeline_override: { Start: { action: 'Custom' } } }],
      },
    },
    resource: [{ name: 'base' }],
    controller: [{ name: 'PC' }],
    task: [
      { name: 'PC', entry: 'Start', controller: ['PC'], option: ['android'] },
      { name: 'Android', entry: 'Start', controller: ['Android'] },
    ],
  };
  assert.equal(profile(pi).entries.length, 1);
  assert.throws(
    () => profile({ ...pi, task: [...pi.task, { name: 'PC', entry: 'Start' }] }),
    /Duplicate task/,
  );
});

test('resolves imported fragments with later options and appends tasks', () => {
  const pi = {
    option: {
      old: {
        type: 'switch',
        default_case: 'Yes',
        cases: [{ name: 'Yes', pipeline_override: { Start: { attach: { x: 1 } } } }],
      },
    },
    task: [{ name: 'Main', entry: 'Start', option: ['old'] }],
    import: ['tasks/more.json'],
  };
  const more = {
    option: {
      old: {
        type: 'switch',
        default_case: 'Yes',
        cases: [{ name: 'Yes', pipeline_override: { Start: { attach: { x: 2 } } } }],
      },
    },
    task: [{ name: 'Imported', entry: 'Start' }],
  };
  const result = profile(pi, [
    { path: 'interface.json', data: pi },
    { path: 'tasks/more.json', data: more },
  ]);
  assert.deepEqual(
    result.entries.map((x) => x.name),
    ['Main', 'Imported'],
  );
  assert.equal(result.entries[0].override.Start.attach.x, 2);
});

test('applies Pipeline defaults without overwriting explicit node values', () => {
  let defaults = mergeDefaults(
    {},
    { Default: { pre_delay: 200 }, OCR: { recognition: 'OCR', threshold: 0.3 } },
  );
  defaults = mergeDefaults(defaults, { Default: { post_delay: 500 }, OCR: { threshold: 0.5 } });
  const node = applyDefaults({ recognition: 'OCR', threshold: 0.9 }, defaults);
  assert.equal(node.pre_delay, 200);
  assert.equal(node.post_delay, 500);
  assert.equal(node.threshold, 0.9);
});

test('only identical fields can survive an unspecified switch, including in imported definitions', () => {
  const pi = {
    task: [{ entry: 'Start', option: ['Opt'] }],
    option: {
      Opt: {
        type: 'switch',
        cases: ['A', 'B'].map((name) => ({
          name,
          pipeline_override: { Target: { enabled: true, next: [name] } },
        })),
      },
    },
  };
  const result = profile(pi).entries[0];
  assert.equal(result.override.Target.enabled, true);
  assert.equal(result.override.Target.next, undefined);
  assert.ok(result.profileIssues.length);
});
