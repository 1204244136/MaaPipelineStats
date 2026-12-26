import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('CLI emits JSON on stdout and fails clearly on an invalid profile', () => {
  const json = execFileSync(process.execPath, ['bin/cli.js', 'examples/demo', '--json']);
  const report = JSON.parse(json);
  assert.equal(report.builtinShare, 0.5);
  assert.equal(report.agentBridge.callbacks.confirmed, 1);
  assert.deepEqual(report.agentBridge.tasks[1].callbackTargets, ['CheckExport']);
  assert.equal(report.agentBridge.tasks[1].additionalCount, 2);
  assert.deepEqual(report.kinds, { builtin: 1, mixed: 1, delegated: 1, unknown: 1 });
  const fail = spawnSync(process.execPath, ['bin/cli.js', 'examples/demo', '--controller', 'missing']);
  assert.equal(fail.status, 1);
  assert.match(fail.stderr.toString(), /Unknown controller/);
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
  for (const file of ['report.html', 'summary.svg', 'report.md', 'report.json', 'badge.svg']) {
    assert.ok(readFileSync(join(dir, 'reports', file)).length > 100);
  }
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
