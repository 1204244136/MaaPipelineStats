import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('CLI emits JSON on stdout and fails clearly on an invalid profile', () => {
  const json = execFileSync(process.execPath, ['bin/cli.js', 'examples/demo', '--json']);
  const report = JSON.parse(json);
  assert.deepEqual(
    report.profile.combinations.map((c) => c.taskCount),
    [3, 2, 3],
  );
  assert.deepEqual(
    report.graph.tasks.map((t) => t.profileIds),
    [[0, 1, 2], [0, 1, 2], [2], [0]],
  );
  assert.equal(report.agentBridge.total, 4);
  assert.equal(report.builtinShare, 0.5);
  assert.equal(report.agentBridge.callbacks.confirmed, 1);
  assert.deepEqual(report.agentBridge.tasks[1].callbackTargets, ['CheckExport']);
  assert.equal(report.agentBridge.tasks[1].additionalCount, 2);
  assert.deepEqual(report.kinds, { builtin: 1, mixed: 1, delegated: 1, unknown: 1 });
  const fail = spawnSync(process.execPath, ['bin/cli.js', 'examples/demo', '--controller', 'missing']);
  assert.equal(fail.status, 1);
  assert.match(fail.stderr.toString(), /Unknown controller/);
});

test('CLI filters only named dimensions and enumerates compatible pairs on the other side', () => {
  const cli = (...args) =>
    JSON.parse(execFileSync(process.execPath, ['bin/cli.js', 'examples/demo', '--json', ...args]));
  const desktop = cli('--controller', 'Win32');
  assert.deepEqual(
    desktop.profile.combinations.map((c) => c.resource),
    ['Base', 'Desktop'],
  );
  assert.equal(desktop.agentBridge.total, 3);
  const base = cli('--resource', 'Base');
  assert.deepEqual(
    base.profile.combinations.map((c) => c.controller),
    ['ADB', 'Win32'],
  );
  assert.equal(base.agentBridge.total, 3);
  const pair = cli('--resource', 'Base', '--controller', 'Win32');
  assert.equal(pair.profile.combinations.length, 1);
  assert.equal(pair.agentBridge.total, 2);
  const fail = spawnSync(process.execPath, [
    'bin/cli.js',
    'examples/demo',
    '--resource',
    'Desktop',
    '--controller',
    'ADB',
  ]);
  assert.equal(fail.status, 1);
  assert.match(fail.stderr.toString(), /No compatible/);
});

test('Action writes output variables, a job summary and five report files', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'maa-action-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const env = {
    ...process.env,
    GITHUB_WORKSPACE: dir,
    GITHUB_OUTPUT: join(dir, 'out'),
    GITHUB_STEP_SUMMARY: join(dir, 'md'),
    INPUT_PROJECT: 'demo',
    'INPUT_REPORT-DIR': 'reports',
  };
  cpSync('examples/demo', join(dir, 'demo'), { recursive: true });
  // Run only the shipped bundle, far from the repository's node_modules.
  const bundle = join(dir, 'index.cjs');
  cpSync('dist', dir, { recursive: true });
  execFileSync(process.execPath, [bundle], { env, cwd: dir });
  assert.match(readFileSync(env.GITHUB_OUTPUT, 'utf8'), /builtin-percent=50\.00\n/);
  assert.match(readFileSync(env.GITHUB_OUTPUT, 'utf8'), /callback-count=1\n/);
  assert.match(readFileSync(env.GITHUB_OUTPUT, 'utf8'), /^task-count=4$/m);
  assert.deepEqual(
    JSON.parse(readFileSync(join(dir, 'reports', 'report.json'))).agentBridge.tasks[1].callbackTargets,
    ['CheckExport'],
  );
  assert.match(readFileSync(env.GITHUB_OUTPUT, 'utf8'), /entry-pipeline-count=2\n/);
  assert.match(readFileSync(env.GITHUB_OUTPUT, 'utf8'), /pipeline-led-percent=25\.00\n/);
  assert.match(readFileSync(env.GITHUB_OUTPUT, 'utf8'), /pipeline-led-upper-percent=50\.00\n/);
  assert.match(readFileSync(env.GITHUB_OUTPUT, 'utf8'), /main-unknown-count=1\n/);
  assert.match(readFileSync(join(dir, 'reports', 'report.html'), 'utf8'), /role="tooltip"/);
  assert.match(readFileSync(env.GITHUB_STEP_SUMMARY, 'utf8'), /MaaPipelineDemo/);
  assert.match(readFileSync(env.GITHUB_STEP_SUMMARY, 'utf8'), /全部兼容组合 · 3 组/);
  assert.match(readFileSync(join(dir, 'reports', 'summary.svg'), 'utf8'), /全部兼容组合 · 3 组/);
  for (const file of ['report.html', 'summary.svg', 'report.md', 'report.json', 'badge.svg']) {
    assert.ok(readFileSync(join(dir, 'reports', file)).length > 100);
  }
  const filtered = { ...env, INPUT_CONTROLLER: 'Win32', GITHUB_OUTPUT: join(dir, 'filtered') };
  execFileSync(process.execPath, [bundle], { env: filtered, cwd: dir });
  assert.match(readFileSync(filtered.GITHUB_OUTPUT, 'utf8'), /^task-count=3$/m);
  assert.equal(JSON.parse(readFileSync(join(dir, 'reports', 'report.json'))).profile.combinations.length, 2);
  assert.equal(
    spawnSync(process.execPath, [bundle], { env: { ...env, 'INPUT_REPORT-DIR': '../escape' } }).status,
    1,
  );
});

test('report HTML escapes project text in tasks, explanations and tooltips', async () => {
  const { htmlReport } = await import('../src/html-report.js');
  const r = JSON.parse(execFileSync(process.execPath, ['bin/cli.js', 'examples/demo', '--json']));
  const value = '</script><img src=x onerror=alert(1)>';
  r.project = r.agentBridge.tasks[0].name = r.agentBridge.tasks[0].firstDecision.explanation = value;
  r.agentBridge.tasks[0].mainFlow.explanation = value;
  const html = htmlReport(r);
  assert.equal(html.match(/<script>/g).length, 1);
  assert.ok(!html.includes(value));
  assert.ok(html.includes('&lt;/script&gt;&lt;img'));
});
