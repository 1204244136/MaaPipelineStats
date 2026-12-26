import { callbackText } from './entry.js';
import { labels } from './main-flow.js';
const categories = {
  builtin: ['仅内置', '#087e72'],
  mixed: ['混合', '#4774c6'],
  delegated: ['仅外部', '#bd611e'],
  unknown: ['待确认', '#94a3b8'],
};

export const percent = (value) => (value == null ? '—' : (value * 100).toFixed(1) + '%');
const clean = (value) =>
  String(value).replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ' ');
const xml = (value) => clean(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const md = (value) => xml(value).replace(/[\\|*_~@!\x60[\]()#]/g, (c) => '&#' + c.charCodeAt(0) + ';');
const qty = (n) => n.toLocaleString('en-US');
const profile = (r) => [r.profile.resource, r.profile.controller].filter(Boolean).join(' / ') || '默认目录';
const coverage = (r) => r.assessed + '/' + r.graph.tasks.length;

const classes = {
  pipeline: ['Pipeline 独立', '#007d71'],
  joint: ['共同编排', '#4869b6'],
  agent: ['Agent 编排', '#b85624'],
  single: ['单步', '#8462a1'],
  unknown: ['待确认', '#8a9bac'],
};
const operationLabels = {
  task: '子任务',
  postTask: '投递任务',
  recognition: '识别',
  action: '动作',
  next: '修改后继',
  override: '覆盖',
  anchor: '锚点',
  directAction: '直接动作',
  directRecognition: '直接识别',
  controller: '控制器',
  notify: '通知',
};
const fractions = (x) => (x.total ? x.resolved + '/' + x.total : '—');
const overview = (b) =>
  b
    ? [
        '主要由 Pipeline 实现 ' +
          percent(b.mainFlows.share) +
          '（' +
          b.mainFlows.pipeline +
          '/' +
          b.total +
          '） · 将待确认全部计入时上限 ' +
          percent(b.mainFlows.upper) +
          ' · 主要由 Agent 实现 ' +
          percent(b.mainFlows.agentShare),
        Object.entries(labels)
          .map(([k, label]) => label + ' ' + b.mainFlows.counts[k])
          .join('  ·  '),
        'Agent 调回 Pipeline 的任务 ' +
          b.callbacks.confirmed +
          '/' +
          b.total +
          '  ·  未见 ' +
          b.callbacks.none +
          '  ·  未能确认 ' +
          b.callbacks.unresolved,
        '只见内置操作 ' +
          b.operationMix.builtinOnly +
          '  ·  内置和外部都有 ' +
          b.operationMix.mixed +
          '  ·  只见外部操作 ' +
          b.operationMix.externalOnly +
          '  ·  证据不足 ' +
          b.operationMix.unknown,
        '识别和动作中使用内置能力的比例 ' +
          percent(b.builtinShare) +
          '（按 ' +
          b.assessed +
          ' 个任务等权平均）',
        '注册匹配 ' +
          fractions(b.coverage.registrations) +
          '  ·  动态调用点解析 ' +
          fractions(b.coverage.dynamicSites) +
          '  ·  改图参数解析 ' +
          fractions(b.coverage.mutationSites) +
          '  ·  信息不全 ' +
          b.partial +
          ' 个任务',
      ]
    : [];
function bridgeReport(b) {
  if (!b) return [];
  const lines = [
    '### 自动化任务是怎么实现的？',
    '',
    '**' + overview(b)[0] + '**',
    '',
    '| ' + Object.values(labels).join(' | ') + ' |',
    '| ---: | ---: | ---: | ---: | ---: | ---: |',
    '| ' +
      Object.keys(labels)
        .map((k) => b.mainFlows.counts[k])
        .join(' | ') +
      ' |',
    '',
    '共 ' +
      b.total +
      ' 个任务。纯 Pipeline 和 Pipeline 主导计入分子。混合实现和待确认保留在分母中。仅见单步 ' +
      b.mainFlows.single +
      ' 个。上限只考虑待确认项。',
    '',
    ...overview(b)
      .slice(2)
      .flatMap((v) => [v, '']),
    'Agent 启动子任务的有 ' +
      b.callbackModes.task +
      ' 个，调用单独识别的有 ' +
      b.callbackModes.recognition +
      ' 个，调用单独动作的有 ' +
      b.callbackModes.action +
      ' 个。可重叠。通知和改配置不计入回调。',
    '',
    '内置比例按每个任务的内置识别和动作数除以内置、外部组件或命令、代码直接操作三类的总数，再对有操作的任务取平均。只统计能找到的操作。',
    '',
    '### 任务明细与回调',
    '',
    '| 任务 | 主流程 | Agent 调回了什么 | 新增节点 | 内置 / 外部 / 直接 | 内置占比 | 未决项 |',
    '| --- | --- | --- | ---: | ---: | ---: | ---: |',
    ...b.tasks.map(
      (t) =>
        '| ' +
        [
          md(t.name),
          labels[t.mainFlow.kind],
          callbackText(t),
          t.additionalCount,
          [t.builtin, t.custom, t.direct].join(' / '),
          percent(t.builtinShare),
          t.diagnostics.length + t.profileIssues.length,
        ].join(' | ') +
        ' |',
    ),
    '',
    '新增节点只统计相对于同一默认配置多找到的资源节点。内置占比按已发现的能力计算，未决项可能影响结果。',
    '',
    '<details><summary>全路径统计和逐任务证据</summary>',
    '',
    '沿所有可达路径，只见 Pipeline 控制且无未决项的有 ' +
      b.kinds.pipeline +
      '/' +
      b.total +
      '（' +
      percent(b.independentShare) +
      '），包含双方控制的共 ' +
      (b.kinds.pipeline + b.kinds.joint) +
      '/' +
      b.total +
      '（' +
      percent(b.participationShare) +
      '）。公共组件可能影响多项任务。',
    '',
    '',
  ];
  for (const t of b.tasks) {
    lines.push('#### ' + md(t.name) + ' · ' + md(t.entry), '');
    lines.push('- 主流程　' + md(t.mainFlow.explanation));
    for (const x of t.mainFlow.calls.slice(0, 3))
      lines.push(
        '- ' +
          md(x.from) +
          ' → ' +
          md(x.component) +
          ' → ' +
          md(x.target) +
          (x.resume ? ' → 返回 ' + md(x.component) : '（异步投递）'),
      );
    lines.push('- 入口　' + md(t.firstDecision.explanation), '- 全路径　' + classes[t.classification][0]);
    if (t.classification === 'unknown' && !t.partial) lines.push('- 尚无足够的有效操作或编排证据。');
    if (t.pipelineEvidence.length)
      lines.push(
        '- Pipeline 跳转样例　' +
          t.pipelineEvidence
            .slice(0, 2)
            .map((e) => md(e.from) + ' → ' + e.to.slice(0, 4).map(md).join('、'))
            .join('　/　'),
      );
    if (t.agentEvidence.length)
      lines.push('- Agent 控制证据　' + t.agentEvidence.slice(0, 6).map(md).join('、'));
    const links = t.relationships.flatMap((r) => r.effects.map((e) => ({ r, e })));
    const visible = links
      .filter(({ e }) => ['resolved', 'routed', 'notification'].includes(e.status))
      .sort((x, y) => Number(x.e.status === 'notification') - Number(y.e.status === 'notification'));
    for (const { r, e } of visible.slice(0, 8)) {
      const suffix = e.candidates
        ? '（候选 ' + e.candidates.length + '，当前可达 ' + e.accepted.length + '）'
        : e.conditional
          ? '（条件路径）'
          : '';
      lines.push(
        '- ' +
          md(r.pipelineNode) +
          ' → ' +
          md(r.name) +
          ' → ' +
          (e.status === 'notification' ? '通知' : (operationLabels[e.op] ?? md(e.op))) +
          ' ' +
          md(e.target) +
          suffix +
          ' · ' +
          md(e.file) +
          ' L' +
          e.line,
      );
    }
    if (
      !visible.length &&
      !t.relationships.length &&
      t.classification !== 'unknown' &&
      !t.pipelineEvidence.length
    )
      lines.push('- 入口 ' + md(t.entry) + '，只定位到一个操作步骤。');
    if (!visible.length && t.relationships.length) {
      for (const r of t.relationships.slice(0, 3))
        lines.push(
          '- ' +
            md(r.pipelineNode) +
            ' → ' +
            md(r.name ?? '未命名') +
            (r.registration ? ' · ' + md(r.registration.file) + ' L' + r.registration.line : ''),
        );
    }
    for (const item of [...t.profileIssues, ...t.diagnostics].slice(0, 5)) lines.push('- 未决　' + md(item));
    if (visible.length > 8 || t.diagnostics.length + t.profileIssues.length > 5)
      lines.push('- 完整证据见 report.json 的 agentBridge.tasks。');
    lines.push('');
  }
  lines.push('</details>', '', '### 仅按资源与默认选项统计', '');
  return lines;
}
export function textReport(r) {
  const { graph: g, sources: s } = r;
  return (
    [
      clean(r.project) + '  ·  ' + clean(profile(r)),
      ...overview(r.agentBridge),
      '资源图任务平均内置占比  ' + percent(r.builtinShare) + '  ·  可判定 ' + coverage(r),
      Object.entries(categories)
        .map(([k, [label]]) => label + ' ' + r.kinds[k])
        .join('  ·  '),
      '可达节点  ' +
        qty(g.reachableNodeCount) +
        '/' +
        qty(g.nodeCount) +
        '  ·  内置 ' +
        qty(g.reachableBuiltinCount) +
        '  ·  外部 ' +
        qty(g.reachableCustomCount) +
        '  ·  两者兼有 ' +
        qty(g.reachableBothCount),
      'Pipeline 源码占比  ' +
        percent(s.pipelineShare) +
        '  ·  Pipeline ' +
        qty(s.pipelineBytes) +
        ' B  ·  Agent ' +
        qty(s.agentBytes) +
        ' B',
      ...r.warnings.map((w) => '提示  ' + clean(w)),
    ].join('\n') + '\n'
  );
}

export function markdownReport(r) {
  const { sources: s, graph: g } = r;
  const lines = [
    '## ' + md(r.project) + ' · MaaPipelineStats',
    '',
    ...bridgeReport(r.agentBridge),
    '**资源图任务平均内置占比 ' +
      percent(r.builtinShare) +
      '**　可判定 ' +
      coverage(r) +
      '　|　**Pipeline 源码占比 ' +
      percent(s.pipelineShare) +
      '**',
    '',
    '当前组合为 ' +
      md(profile(r)) +
      '，共选入 ' +
      g.tasks.length +
      ' / ' +
      r.profile.totalTasks +
      ' 个任务。' +
      '静态分析读取了 ' +
      r.profile.loadedFiles +
      ' 份 Pipeline。源码体积统计覆盖所有纳入目录。',
    '',
    '| 仅内置 | 混合 | 仅外部 | 待确认 |',
    '| ---: | ---: | ---: | ---: |',
    '| ' +
      Object.keys(categories)
        .map((k) => r.kinds[k])
        .join(' | ') +
      ' |',
    '',
    '每个可判定任务按内置节点数 ÷（内置节点数 + 外部节点数）计算，再对任务取等权平均。纯跳转不计，同一节点可各计一次。待确认任务不进入平均值。',
    '',
    '跨任务按名称去重后，' +
      qty(g.nodeCount) +
      ' 个节点中有 ' +
      qty(g.reachableNodeCount) +
      ' 个静态可达。内置 ' +
      qty(g.reachableBuiltinCount) +
      ' 个，外部 ' +
      qty(g.reachableCustomCount) +
      ' 个，其中 ' +
      qty(g.reachableBothCount) +
      ' 个兼有两者。',
    '',
    ...r.warnings.map((w) => '> ' + md(w) + '\n'),
    '### 资源图明细',
    '',
    '| 任务 | 判定 | 内置占比 | 内置 | 外部 | 分支节点 | 可达 |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: |',
    ...g.tasks.map(
      (t) =>
        '| ' +
        [
          md(t.name),
          categories[t.kind][0],
          percent(t.builtinShare),
          t.builtin,
          t.custom,
          t.branches,
          t.reachable,
        ].join(' | ') +
        ' |',
    ),
    '',
    '### 源码构成',
    '',
    '| 类别 | 字节数 |',
    '| --- | ---: |',
    '| Pipeline | ' + qty(s.pipelineBytes) + ' |',
    ...Object.entries(s.languages)
      .sort((a, b) => b[1] - a[1])
      .map(([name, n]) => '| ' + md(name) + ' | ' + qty(n) + ' |'),
    '',
    '共 ' +
      s.pipelineFiles.length +
      ' 份 Pipeline 和 ' +
      s.agentFiles.length +
      ' 份 Agent 源文件。包含生成文件、注释与空白。',
    '',
    '<details><summary>查看入口、证据样例和未解析引用</summary>',
    '',
  ];
  for (const task of g.tasks) {
    lines.push('- **' + md(task.name) + '** → ' + md(task.entry) + '（' + md(task.file) + '）');
    for (const [key, label] of [
      ['builtin', '内置'],
      ['custom', '外部'],
    ]) {
      if (task[key + 'Example'])
        lines.push(
          '  - ' + label + '　' + md(task[key + 'Example']) + '　' + task[key + 'Files'].map(md).join(' → '),
        );
    }
    if (task.missing.length) lines.push('  - 未解析　' + task.missing.map(md).join('、'));
    else if (task.kind === 'unknown') lines.push('  - 缺少有效操作或含未知的协议类型。');
  }
  lines.push(
    '',
    '</details>',
    '',
    '仅反映静态可达关系。仅展开可静态解析的默认配置和 Agent 调用，不能据此推断运行耗时、开发工作量或项目质量。',
    '',
  );
  return lines.join('\n');
}

// Measure the label conservatively in half-width units, including CJK glyphs.
function shorten(value, units) {
  let str = '';
  for (const char of clean(value)) {
    units -= char.codePointAt(0) > 127 ? 2 : 1;
    if (units < 0) return str + '…';
    str += char;
  }
  return str;
}

export function chart(r) {
  const total = r.graph.tasks.length;
  const b = r.agentBridge;
  const title = xml(shorten(r.project, 28));
  let cursor = 32;
  const parts = b ? b.mainFlows.counts : r.kinds;
  const groupLabels = {
    purePipeline: '纯 P',
    pipelineLed: 'P 主导',
    mixed: '混合',
    agentLed: 'A 主导',
    pureAgent: '纯 A',
    unknown: '待确认',
  };
  const colors = ['#007267', '#389c79', '#4869b6', '#bd611e', '#973e44', '#8496a5'];
  const palette = Object.fromEntries(Object.keys(labels).map((k, i) => [k, [labels[k], colors[i]]]));
  const blocks = Object.entries(b ? palette : categories)
    .map(([key, [label, color]], i) => {
      const width = total ? (parts[key] / total) * 696 : 0;
      const x = 32 + (b ? 117 : 176) * i;
      const block =
        '<rect x="' + cursor + '" y="236" width="' + width + '" height="12" fill="' + color + '"/>';
      cursor += width;
      return (
        block +
        '<circle cx="' +
        (x + 5) +
        '" cy="273" r="5" fill="' +
        color +
        '"/>' +
        '<text x="' +
        (x + 19) +
        '" y="278" class="label">' +
        (b ? groupLabels[key] : label) +
        '　' +
        parts[key] +
        '</text>'
      );
    })
    .join('\n');
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="335" viewBox="0 0 760 335" role="img" aria-labelledby="title desc">\n' +
    '<title id="title">' +
    title +
    ' · MaaPipelineStats</title><desc id="desc">' +
    xml(textReport(r)) +
    '</desc>\n' +
    '<style>text{font-family:Inter,"Segoe UI","Microsoft YaHei","Noto Sans CJK SC",sans-serif;fill:#142d41}.label{font-size:15px;font-weight:600}.small{font-size:13px;fill:#52687b}.value{font-size:43px;font-weight:700;letter-spacing:-1px}</style>\n' +
    '<rect x=".5" y=".5" width="759" height="334" rx="16" fill="#fff" stroke="#d3dfe7"/>\n' +
    '<path d="M33 34H48L56 26M48 34L56 42" fill="none" stroke="#087e72" stroke-width="3"/>' +
    '<g fill="#087e72"><circle cx="33" cy="34" r="4"/><circle cx="56" cy="26" r="4"/><circle cx="56" cy="42" r="4"/></g>' +
    '<text x="73" y="41" font-size="21" font-weight="700">' +
    title +
    '</text>\n' +
    '<text x="728" y="39" text-anchor="end" class="small">' +
    xml(shorten(profile(r), 38)) +
    '</text>\n' +
    '<path d="M32 62H728M380 83V184" stroke="#e1e8ed"/>' +
    '<text x="32" y="97" class="label">' +
    (b ? '主要由 Pipeline 实现' : '任务平均内置占比') +
    '</text><text x="32" y="146" class="value" style="fill:#087e72">' +
    percent(b ? b.mainFlows.share : r.builtinShare) +
    '</text>\n' +
    '<text x="32" y="174" class="small">' +
    (b
      ? b.mainFlows.pipeline + '/' + total + ' 个任务 · 含待确认上限 ' + percent(b.mainFlows.upper)
      : '可判定 ' + coverage(r) + ' 个任务') +
    '</text>' +
    '<text x="410" y="97" class="label">' +
    (b ? '主要由 Agent 实现' : 'Pipeline 源码占比') +
    '</text><text x="410" y="146" class="value">' +
    (b ? percent(b.mainFlows.agentShare) : percent(r.sources.pipelineShare)) +
    '</text>\n' +
    '<text x="410" y="174" class="small">' +
    (b ? b.mainFlows.agent + '/' + total + ' 个任务 · 混合实现 ' + parts.mixed + ' 个' : '按源码字节数统计') +
    '</text>' +
    '<text x="32" y="220" class="label">' +
    (b ? '主流程分布' : '资源图分布') +
    '</text><text x="728" y="220" class="small" text-anchor="end">' +
    (b
      ? '内置操作平均占比 ' +
        percent(b.builtinShare) +
        ' · 源码占比 ' +
        percent(r.sources.pipelineShare) +
        ' · 部分信息缺失 ' +
        b.partial +
        ' 个任务'
      : '任务 ' + total) +
    '</text>' +
    '<rect x="32" y="236" width="696" height="12" fill="#e1e8ed"/>\n' +
    blocks +
    '\n<text x="32" y="314" class="small">MaaPipelineStats</text><text x="728" y="314" class="small" text-anchor="end">P = Pipeline · A = Agent · 静态分析</text>\n</svg>\n'
  );
}

export function badge(r) {
  const value = r.agentBridge
    ? percent(r.agentBridge.mainFlows.share) +
      ' · ' +
      r.agentBridge.mainFlows.pipeline +
      '/' +
      r.agentBridge.total
    : percent(r.builtinShare) + ' · ' + coverage(r);
  const width = 20 + value.length * 7;
  const description = r.agentBridge ? '主要由 Pipeline 实现的任务占比 ' : '资源图内置占比和可判定任务数 ';
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    (width + 113) +
    '" height="22" role="img" aria-label="' +
    description +
    value +
    '">' +
    '<title>' +
    description +
    value +
    '</title>' +
    '<rect width="115" height="22" fill="#243e50"/><rect x="113" width="' +
    width +
    '" height="22" fill="' +
    ((r.agentBridge ? r.agentBridge.coverage.tasks.resolved : r.assessed) ? '#087e72' : '#64748b') +
    '"/>' +
    '<g fill="white" font-family="Verdana,sans-serif" font-size="11" text-anchor="middle"><text x="56.5" y="15">' +
    (r.agentBridge ? 'Pipeline-led' : 'Built-in') +
    '</text>' +
    '<text x="' +
    (113 + width / 2) +
    '" y="15">' +
    value +
    '</text></g></svg>\n'
  );
}
