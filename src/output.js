import { lstatSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, parse, resolve, sep } from 'node:path';
import { htmlReport } from './html-report.js';
import { badge, chart, markdownReport } from './render.js';

export function writeReports(dir, report) {
  const target = resolve(dir);
  let base = parse(target).root;
  for (const segment of target.slice(base.length).split(sep).filter(Boolean)) {
    base = join(base, segment);
    const stat = lstatSync(base, { throwIfNoEntry: false });
    if (stat && !stat.isDirectory()) throw new Error('Output path includes a symlink or file: ' + base);
  }
  const items = {
    'report.json': JSON.stringify(report, null, 2) + '\n',
    'report.md': markdownReport(report),
    'report.html': htmlReport(report),
    'summary.svg': chart(report),
    'badge.svg': badge(report),
  };
  mkdirSync(target, { recursive: true });
  for (const name of Object.keys(items)) {
    const stat = lstatSync(join(target, name), { throwIfNoEntry: false });
    if (stat && (!stat.isFile() || stat.nlink !== 1))
      throw new Error('Refusing to overwrite linked output: ' + name);
  }
  for (const [name, data] of Object.entries(items)) writeFileSync(join(target, name), data);
}
