import { appendFileSync, realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { inspectProjectWithAgents } from './project.js';
import { writeReports } from './output.js';
import { markdownReport, textReport } from './render.js';

const input = (key) => process.env['INPUT_' + key.toUpperCase()]?.trim() || undefined;
const lines = (key) =>
  input(key)
    ?.split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
const ratio = (value) => (value == null ? '' : (value * 100).toFixed(2));

function inWorkspace(workspace, value) {
  const path = relative(workspace, value);
  if (path === '..' || path.startsWith('..' + sep) || isAbsolute(path))
    throw new Error('Path leaves the workspace');
  return value;
}
async function main() {
  try {
    const workspace = realpathSync(process.env.GITHUB_WORKSPACE || '.');
    const root = inWorkspace(workspace, realpathSync(resolve(workspace, input('project') || '.')));
    const out = inWorkspace(workspace, resolve(workspace, input('report-dir') || 'maa-stats'));
    const report = await inspectProjectWithAgents(root, {
      interface: input('interface'),
      resource: input('resource'),
      controller: input('controller'),
      agentRoots: lines('agent-roots'),
      pipelineRoots: lines('pipeline-roots'),
      exclude: lines('exclude'),
    });
    writeReports(out, report);
    // Keep repository-provided text away from workflow command prefixes.
    for (const line of textReport(report).trimEnd().split('\n')) console.log('  | ' + line);
    if (process.env.GITHUB_STEP_SUMMARY) {
      const md = markdownReport(report);
      appendFileSync(
        process.env.GITHUB_STEP_SUMMARY,
        Buffer.byteLength(md) < 1_000_000
          ? md
          : md.split('### 任务明细')[0] + '\n完整结果请查看 report.md。\n',
      );
    }
    if (process.env.GITHUB_OUTPUT) {
      const m = report.agentBridge.mainFlows;
      const outputs = {
        'pipeline-led-percent': ratio(m.share),
        'pipeline-led-upper-percent': ratio(m.upper),
        'agent-led-percent': ratio(m.agentShare),
        'main-mixed-count': m.counts.mixed,
        'main-unknown-count': m.counts.unknown,
        'main-single-count': m.single,
        ...Object.fromEntries(
          Object.entries(report.agentBridge.firstDecisions).map(([key, n]) => ['entry-' + key + '-count', n]),
        ),
        'independent-percent': ratio(report.agentBridge.independentShare),
        'participation-percent': ratio(report.agentBridge.participationShare),
        'expanded-builtin-percent': ratio(report.agentBridge.builtinShare),
        'callback-count': report.agentBridge.callbacks.confirmed,
        'unknown-count': report.agentBridge.kinds.unknown,
        'partial-count': report.agentBridge.partial,
        'registration-percent': ratio(report.agentBridge.coverage.registrations.rate),
        'dynamic-percent': ratio(report.agentBridge.coverage.dynamicSites.rate),
        'builtin-percent': ratio(report.builtinShare),
        'pipeline-percent': ratio(report.sources.pipelineShare),
        'task-count': report.graph.tasks.length,
        'assessed-count': report.assessed,
        'delegated-count': report.kinds.delegated,
      };
      for (const [name, value] of Object.entries(outputs))
        appendFileSync(process.env.GITHUB_OUTPUT, name + '=' + value + '\n');
    }
  } catch (err) {
    console.error('MaaPipelineStats: ' + err.message.replace(/[\r\n]/g, ' '));
    process.exitCode = 1;
  }
}
main();
