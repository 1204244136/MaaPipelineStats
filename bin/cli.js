#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { inspectProjectWithAgents } from '../src/project.js';
import { writeReports } from '../src/output.js';
import { textReport } from '../src/render.js';

const help = [
  'MaaPipelineStats · Node.js 22+',
  'Usage: node bin/cli.js [project] [options]',
  '',
  '  --out <dir>             Write report.html, report.json, report.md, summary.svg and badge.svg',
  '  --json                  Print JSON instead of a human-readable summary',
  '  --interface <path>      Repository-relative interface.json or .jsonc',
  '  --resource <name>       Restrict analysis to this PI resource',
  '  --controller <name>     Restrict analysis to this PI controller',
  '  --agent-root <path>     Replace Agent source discovery (repeatable)',
  '  --pipeline-root <path>  Replace Pipeline directories in load order (repeatable)',
  '  --exclude <path>        Exclude a file or directory prefix (repeatable)',
  '  --help, -h              Display this message',
  '',
  'By default, all compatible resource/controller pairs are analyzed. Each PI task counts once.',
  'A single filter keeps all compatible values on the other side.',
  'Git projects use tracked working-tree files. Other directories use regular files.',
].join('\n');

try {
  const string = { type: 'string' };
  const multi = { type: 'string', multiple: true };
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      json: { type: 'boolean' },
      out: string,
      interface: string,
      resource: string,
      controller: string,
      'agent-root': multi,
      'pipeline-root': multi,
      exclude: multi,
    },
  });
  if (values.help) console.log(help);
  else {
    if (positionals.length > 1) throw new Error('Expected at most one project directory. See --help.');
    const report = await inspectProjectWithAgents(positionals[0], {
      ...values,
      agentRoots: values['agent-root'],
      pipelineRoots: values['pipeline-root'],
    });
    if (values.out) writeReports(values.out, report);
    process.stdout.write(values.json ? JSON.stringify(report, null, 2) + '\n' : textReport(report));
  }
} catch (err) {
  console.error('MaaPipelineStats: ' + err.message);
  process.exitCode = 1;
}
