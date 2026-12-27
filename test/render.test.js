import assert from 'node:assert/strict';
import test from 'node:test';
import { inspectProjectWithAgents } from '../src/project.js';
import { chart, markdownReport, percent, textReport } from '../src/render.js';
import { htmlReport } from '../src/html-report.js';
import { measureSources } from '../src/sources.js';

const demo = await inspectProjectWithAgents('examples/demo');
const height = (svg) => Number(svg.match(/<svg [^>]*height="(\d+)"/)[1]);

test('show only the Pipeline task count under the percentage, keeping upper bounds in reports', async () => {
  assert.match(chart(demo), />1\/4 个任务<\/text>/);
  const confirmed = await inspectProjectWithAgents('examples/demo', { controller: 'Win32' });
  const flows = confirmed.agentBridge.mainFlows;
  assert.equal(flows.counts.unknown, 0);
  assert.equal(flows.upper, flows.share);
  assert.ok(chart(confirmed).includes(`>${flows.pipeline}/${flows.total} 个任务</text>`));
  for (const render of [chart, textReport, markdownReport, htmlReport]) {
    assert.match(render(demo), /上限/);
    assert.doesNotMatch(render(confirmed), /上限/);
  }
});

test('show only the Agent task count under the percentage and keep the mixed badge', () => {
  const { mainFlows } = demo.agentBridge;
  for (const mixed of [0, 1]) {
    const counts = { ...mainFlows.counts, mixed, pureAgent: 2 - mixed };
    const agentBridge = {
      ...demo.agentBridge,
      mainFlows: { ...mainFlows, counts, agent: 2 - mixed },
    };
    const svg = chart({ ...demo, agentBridge });
    assert.ok(svg.includes(`>${2 - mixed}/4 个任务</text>`));
    assert.match(svg, new RegExp(`>混合实现</text><text [^>]+>${mixed}</text>`));
  }
});

test('keep partial task counts in detailed reports only, including when the count is nonzero', () => {
  for (const partial of [0, 1]) {
    const report = { ...demo, agentBridge: { ...demo.agentBridge, partial } };
    const svg = chart(report);
    assert.doesNotMatch(svg, /部分信息缺失|信息不全/);
    assert.ok(svg.includes(`Pipeline 源码占比 ${percent(demo.sources.pipelineShare)}</text>`));
    for (const render of [textReport, markdownReport, htmlReport]) {
      assert.ok(render(report).includes(`信息不全 ${partial} 个任务`));
    }
  }
});

test('summary header shows the project on the left and the tool on the right', () => {
  const svg = chart(demo);
  assert.match(svg, /<text x="32" [^>]*>MaaPipelineDemo<\/text>/);
  assert.match(
    svg,
    /<text x="728" [^>]*text-anchor="end" font-size="17" font-weight="600"[^>]*>MaaPipelineStats<\/text>/,
  );
  assert.doesNotMatch(svg, /<circle cx="33" cy="34"|M33 34H48/);
  assert.doesNotMatch(svg, /<text [^>]*>[^<]*全部兼容组合/);
  const longName = chart({ ...demo, project: 'A & B ' + '项目'.repeat(12) });
  assert.ok(longName.includes('A &amp; B ' + '项目'.repeat(12) + ' · MaaPipelineStats</title>'));
  assert.match(longName, /<text x="32" [^>]*>A &amp; B [^<]+…<\/text>/);
});

test('summary badges show the full flow labels and the corresponding counts offline', () => {
  const svg = chart(demo);
  const labels = [...svg.matchAll(/<text class="tag" [^>]+>([^<]+)<\/text><text [^>]+>(\d+)<\/text>/g)];
  assert.deepEqual(
    labels.map((match) => match.slice(1)),
    [
      ['纯 Pipeline', '1'],
      ['Pipeline 主导', '0'],
      ['混合实现', '0'],
      ['Agent 主导', '0'],
      ['纯 Agent', '2'],
      ['待确认', '1'],
    ],
  );
  assert.doesNotMatch(svg, /P = Pipeline|A = Agent|<image|href=|url\((?!#badge-shade\))/);
  assert.match(svg, /fill="#876f69"/);
  assert.match(svg, /fill="#fff" d="M15\.014 3\.713a18\.383/);
  assert.match(svg, />主要由 Pipeline 实现<\/text><g transform="translate\(186 80\)">.*>Pipeline<\/text>/s);
  assert.match(svg, />主要由 Agent 实现<\/text><g transform="translate\(550 80\)">.*>Python<\/text>/s);
  assert.doesNotMatch(svg, />Agent 源码<\/text>|MaaPipelineStats · 静态分析/);
  assert.equal(height(svg), 310);
});

test('Pipeline and Agent language badges share the flat README typography and spacing', () => {
  const sources = measureSources([
    { path: 'agent/main.cpp', bytes: 30 },
    { path: 'agent/main.go', bytes: 20 },
    { path: 'agent/main.py', bytes: 10 },
  ]);
  const svg = chart({ ...demo, sources });
  assert.match(svg, /\.technology text\{font:400 11px Verdana/);
  assert.equal(svg.match(/id="badge-shade"/g).length, 1);
  const badges = [...svg.matchAll(/class="technology">(.*?)<\/g>/gs)].map((m) => m[1]);
  assert.equal(badges.length, 4);
  for (const [i, [label, width]] of [
    ['Pipeline', 71],
    ['C++', 53],
    ['Go', 43],
    ['Python', 67],
  ].entries()) {
    assert.ok(badges[i].includes(`width="${width}" height="20" rx="3"`));
    assert.ok(badges[i].includes(`y="14" textLength="${width - 28}" style="fill:#fff">${label}</text>`));
    assert.match(badges[i], /translate\(5 3\) scale\(\.58333333\)/);
    assert.doesNotMatch(badges[i], /class="tag count"/);
  }
});

test('language badges follow source bytes, even without any Agent-led tasks', () => {
  const project = { ...demo, agentBridge: undefined };
  const sources = measureSources([
    { path: 'agent/a.go', bytes: 10 },
    { path: 'agent/b.cpp', bytes: 30 },
    { path: 'agent/c.go', bytes: 15 },
    { path: 'agent/empty.py', bytes: 0 },
    { path: 'agent/tests/example.js', bytes: 100 },
  ]);
  const svg = chart({ ...project, sources });
  assert.doesNotMatch(svg, />Pipeline<\/text>/);
  assert.match(svg, />Agent 源码<\/text>/);
  assert.match(svg, /Agent 源码语言　C\+\+、Go<\/desc>/);
  assert.match(svg, />C\+\+<\/text>.*>Go<\/text>/s);
  assert.doesNotMatch(svg, /Python|JavaScript/);
  assert.match(chart({ ...project, sources: measureSources([]) }), />未检测到 Agent 源码<\/text>/);
});

test('the SVG grows to fit multiple rows of language badges and long counts', () => {
  const files = 'cpp c cs go py js ts rs java kt lua swift dart'.split(' ');
  const sources = measureSources(files.map((ext) => ({ path: 'agent/main.' + ext, bytes: 1 })));
  const svg = chart({ ...demo, sources });
  assert.ok(height(svg) > height(chart(demo)));
  for (const name of Object.keys(sources.languages)) assert.ok(svg.includes(`>${name}</text>`));
  assert.doesNotMatch(svg, /undefined|NaN/);
  const { mainFlows } = demo.agentBridge;
  const counts = Object.fromEntries(Object.keys(mainFlows.counts).map((k) => [k, 1000]));
  const agentBridge = { ...demo.agentBridge, mainFlows: { ...mainFlows, counts } };
  const graph = { ...demo.graph, tasks: Array(6000) };
  assert.ok(height(chart({ ...demo, graph, agentBridge })) > height(chart(demo)));
});
