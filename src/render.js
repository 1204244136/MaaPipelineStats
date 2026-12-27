import { callbackText } from './entry.js';
import { labels } from './main-flow.js';
import { languageIcons, pipelineIcon } from './language-icons.js';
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
export const combinationName = (c) =>
  [c.resource, c.inferredRoot, c.controller].filter(Boolean).join(' / ') || '默认目录';
export function profile(r) {
  const { filters, combinations } = r.profile;
  if (!combinations || !filters) return combinationName(r.profile);
  const n = combinations.length;
  if (filters.resource && filters.controller) return combinationName(filters);
  if (filters.resource) return `资源 ${filters.resource} · 全部兼容控制器（${n} 组）`;
  if (filters.controller) return `控制器 ${filters.controller} · 全部兼容资源（${n} 组）`;
  if (combinations[0]?.inferredRoot) return `全部推断目录 · ${n} 组`;
  if (n === 1 && !combinations[0].resource && !combinations[0].controller) return '默认目录';
  return `全部兼容组合 · ${n} 组`;
}

export const scopeNote =
  '各组合分别分析，共用任务只计一次。纯 Pipeline 和 Pipeline 主导合并为 Pipeline 主导，Agent 侧同理。其他主流程分歧列为待确认。';
const scopeIds = (ids) => '组合 ' + ids.map((id) => id + 1).join('、');
export function evidenceScope(task, record) {
  return record.profileIds?.length < task.profileIds?.length ? ' · ' + scopeIds(record.profileIds) : '';
}
export function taskScope(r, t, short = false) {
  if (!t.profileIds) return '';
  const n = r.profile.combinations.length;
  if (t.profileIds.length === n) return '全部组合';
  return short ? `适用 ${t.profileIds.length}/${n} 组` : scopeIds(t.profileIds);
}

function scopeLines(r) {
  const combos = r.profile.combinations ?? [];
  const lines = ['分析范围　' + md(profile(r)), ''];
  if (combos.length > 1)
    lines.push(
      '<details><summary>查看组合及任务数</summary>',
      '',
      ...combos.map((c, i) => `${i + 1}. ${md(combinationName(c))} · ${c.taskCount} 个任务`),
      '',
      scopeNote,
      '',
      '</details>',
      '',
    );
  else if (combos.length && profile(r) !== combinationName(combos[0]))
    lines[0] += '（' + md(combinationName(combos[0])) + '）';
  return lines;
}
const coverage = (r) => r.assessed + '/' + r.graph.tasks.length;

const classes = {
  pipeline: ['Pipeline 独立', '#007d71'],
  joint: ['共同编排', '#4869b6'],
  agent: ['Agent 编排', '#b85624'],
  single: ['单步', '#8462a1'],
  unknown: ['待确认', '#8a9bac'],
};
const entryLabels = {
  pipeline: 'Pipeline',
  agent: 'Agent',
  joint: '双方',
  single: '单步',
  unknown: '待确认',
};
const callbackLabels = { confirmed: '已定位回调', unresolved: '回调待确认', none: '未见回调' };
export function variantText(v) {
  return [
    scopeIds(v.profileIds),
    labels[v.kind],
    '全路径 ' + classes[v.classification][0],
    '入口 ' + entryLabels[v.firstDecision],
    callbackLabels[v.callback],
    '内置占比 ' + percent(v.builtinShare),
  ].join(' · ');
}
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
const overview = (b, { includePartial = true } = {}) =>
  b
    ? [
        '主要由 Pipeline 实现 ' +
          percent(b.mainFlows.share) +
          '（' +
          b.mainFlows.pipeline +
          '/' +
          b.total +
          '）' +
          (b.mainFlows.counts.unknown ? ' · 将待确认全部计入时上限 ' + percent(b.mainFlows.upper) : '') +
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
          (includePartial ? `  ·  信息不全 ${b.partial} 个任务` : ''),
      ]
    : [];
function bridgeReport(b, r) {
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
      ' 个。' +
      (b.mainFlows.counts.unknown ? '上限只考虑待确认项。' : ''),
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
    ...b.tasks.map((t) => {
      const scope = taskScope(r, t, true);
      return (
        '| ' +
        [
          md(t.name) + (scope ? '<br><small>' + md(scope) + '</small>' : ''),
          labels[t.mainFlow.kind] + (t.variants?.length > 1 ? '（组合有差异）' : ''),
          callbackText(t),
          t.additionalCount,
          [t.builtin, t.custom, t.direct].join(' / '),
          percent(t.builtinShare),
          t.diagnostics.length + t.profileIssues.length,
        ].join(' | ') +
        ' |'
      );
    }),
    '',
    '新增节点按任务比较展开前后的可达节点集合。各组合的能力去重后计算内置占比，未决项可能影响结果。',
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
    const scope = taskScope(r, t);
    lines.push('#### ' + md(t.name) + ' · ' + md(t.entry) + (scope ? ' · ' + md(scope) : ''), '');
    if (t.variants?.length > 1) for (const v of t.variants) lines.push('- ' + md(variantText(v)));
    lines.push('- 主流程　' + md(t.mainFlow.explanation));
    for (const x of t.mainFlow.calls.slice(0, 3))
      lines.push(
        '- ' +
          md(x.from) +
          ' → ' +
          md(x.component) +
          ' → ' +
          md(x.target) +
          (x.resume ? ' → 返回 ' + md(x.component) : '（异步投递）') +
          md(evidenceScope(t, x)),
      );
    lines.push('- 入口　' + md(t.firstDecision.explanation), '- 全路径　' + classes[t.classification][0]);
    if (t.classification === 'unknown' && !t.partial && !(t.variants?.length > 1))
      lines.push('- 尚无足够的有效操作或编排证据。');
    if (t.pipelineEvidence.length)
      lines.push(
        '- Pipeline 跳转样例　' +
          t.pipelineEvidence
            .slice(0, 2)
            .map((e) => md(e.from) + ' → ' + e.to.slice(0, 4).map(md).join('、') + md(evidenceScope(t, e)))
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
          e.line +
          md(evidenceScope(t, r)),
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
            (r.registration ? ' · ' + md(r.registration.file) + ' L' + r.registration.line : '') +
            md(evidenceScope(t, r)),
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
export function textReport(r, options) {
  const { graph: g, sources: s } = r;
  return (
    [
      clean(r.project) + '  ·  ' + clean(profile(r)),
      ...(r.profile.combinations?.length > 1 ? ['按 PI 任务去重，共 ' + g.tasks.length + ' 项。'] : []),
      ...overview(r.agentBridge, options),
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
    ...scopeLines(r),
    ...bridgeReport(r.agentBridge, r),
    '**资源图任务平均内置占比 ' +
      percent(r.builtinShare) +
      '**　可判定 ' +
      coverage(r) +
      '　|　**Pipeline 源码占比 ' +
      percent(s.pipelineShare) +
      '**',
    '',
    '共选入 ' +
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
    lines.push(
      '- **' +
        md(task.name) +
        '** → ' +
        md(task.entry) +
        '（' +
        md(task.file) +
        '）' +
        (task.profileIds ? ' · ' + md(taskScope(r, task)) : ''),
    );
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
    '仅反映静态可达关系。只展开各组合中可静态解析的默认选项和 Agent 调用，不能据此推断运行耗时、开发工作量或项目质量。',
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

const flowColors = {
  purePipeline: '#00675e',
  pipelineLed: '#208462',
  mixed: '#4869b6',
  agentLed: '#b85619',
  pureAgent: '#963e49',
  unknown: '#64768a',
};
// Keep the legend in bar order. Share the spare width between the labels so
// the badges line up with the ends of the bar even for multi-digit counts.
function distribution(r) {
  const b = r.agentBridge;
  const parts = b ? b.mainFlows.counts : r.kinds;
  const total = r.graph.tasks.length;
  const entries = Object.keys(b ? labels : categories).map((key) => {
    const [label, color] = b ? [labels[key], flowColors[key]] : categories[key];
    const count = parts[key];
    const labelWidth = Array.from(label, (c) => (c.charCodeAt(0) > 127 ? 13 : 7)).reduce((s, n) => s + n, 0);
    return { label, color, count, labelWidth, countWidth: 16 + 8 * Math.max(2, String(count).length) };
  });
  const gap = 8;
  const spare = (row) => 696 - row.reduce((sum, e) => sum + e.labelWidth + e.countWidth + gap, -gap);
  const columns = spare(entries) < 10 * entries.length ? Math.ceil(entries.length / 2) : entries.length;
  let x = 32;
  const bars = entries.map(({ count, color }) => {
    const width = total ? (count / total) * 696 : 0;
    const bar = `<rect x="${x}" y="236" width="${width}" height="12" fill="${color}"/>`;
    x += width;
    return bar;
  });
  let y = 262;
  for (let i = 0; i < entries.length; i += columns) {
    const row = entries.slice(i, i + columns);
    const extra = spare(row) / row.length;
    x = 32;
    for (const { label, color, count, labelWidth, countWidth } of row) {
      const split = Math.round(x + labelWidth + extra) - Math.round(x);
      const w = split + countWidth;
      bars.push(`<g transform="translate(${Math.round(x)} ${y})">
<rect width="${w}" height="24" rx="4" fill="#35495b"/><path fill="${color}" d="M${split} 0h${countWidth - 4}q4 0 4 4v16q0 4-4 4H${split}Z"/>
<text class="tag" x="${split / 2}" y="16.5">${label}</text><text class="tag count" x="${split + countWidth / 2}" y="16.5">${count}</text></g>`);
      x += labelWidth + extra + countWidth + gap;
    }
    y += 32;
  }
  return { svg: bars.join('\n'), bottom: y - gap };
}

// Text advances and colors from the flat Shields badges in MaaFramework's
// README. Use the same 20-unit layout for languages absent from that list.
const badgeStyles = {
  Pipeline: [43, '#876f69'],
  'C++': [25, '#00599c'],
  C: [7, '#455a73'],
  'C#': [17, '#239120'],
  Go: [15, '#007d9c', '#00add8'],
  Python: [39, '#3776ab'],
  JavaScript: [57, '#f7df1e', '#000'],
  TypeScript: [59, '#8a2be2', '#3178c6'],
  Rust: [25, '#000000'],
  Java: [25, '#ac391c'],
  Kotlin: [31, '#7f52ff'],
  Lua: [19, '#000080'],
  Swift: [27, '#c24024'],
  Dart: [25, '#0175c2'],
};
const badgeScale = 23 / 20;
const badgeShade =
  '<defs><linearGradient id="badge-shade" x2="0" y2="100%"><stop offset="0" stop-color="#bbb" stop-opacity=".1"/><stop offset="1" stop-opacity=".1"/></linearGradient></defs>';

function technologyBadge(name) {
  const [length, color, ink = '#fff'] = badgeStyles[name] ?? [7 * name.length, '#455a73'];
  const icon = name === 'Pipeline' ? pipelineIcon : languageIcons[name];
  const width = length + (icon ? 28 : 10);
  const center = width - 5 - length / 2;
  const light = name === 'JavaScript';
  const label = xml(name);
  return {
    width: Math.ceil(width * badgeScale),
    render: (
      x,
      y,
    ) => `<g transform="translate(${x} ${y})"><g transform="scale(${badgeScale})" class="technology">
<rect width="${width}" height="20" rx="3" fill="${color}"/><rect width="${width}" height="20" rx="3" fill="url(#badge-shade)"/>
${icon ? `<path transform="translate(5 3) scale(.58333333)" fill="${ink}" d="${icon}"/>` : ''}
<text x="${center}" y="15" textLength="${length}" style="fill:${light ? '#ccc' : '#010101'};fill-opacity:.3" aria-hidden="true">${label}</text>
<text x="${center}" y="14" textLength="${length}" style="fill:${light ? '#333' : '#fff'}">${label}</text></g></g>`,
  };
}

const pipelineBadge = technologyBadge('Pipeline').render(186, 80);

function languageBadges(sources, hasBridge) {
  const languages = Object.entries(sources.languages)
    .filter(([, bytes]) => bytes > 0)
    .sort(([a, x], [b, y]) => y - x || a.localeCompare(b, 'en'))
    .map(([name]) => name);
  const description = languages.length ? 'Agent 源码语言　' + languages.join('、') : '未检测到 Agent 源码';
  // Without bridge analysis the right heading describes Pipeline bytes, so
  // use the caption below the percentage for the Agent languages instead.
  let x = hasBridge ? 550 : 498;
  const top = hasBridge ? 80 : 158;
  let extra = 0;
  const items = [];
  if (!languages.length) {
    items.push(`<text x="${hasBridge ? x : 410}" y="${top + 16}" class="small">${description}</text>`);
  } else if (!hasBridge) {
    items.push('<text x="410" y="174" class="small">Agent 源码</text>');
  }
  for (const name of languages) {
    const badge = technologyBadge(name);
    if (x + badge.width > 728) {
      x = 410;
      extra += 29;
    }
    items.push(badge.render(x, top + extra));
    x += badge.width + 6;
  }
  return { svg: items.join('\n'), description, extra };
}

export function chart(r) {
  const total = r.graph.tasks.length;
  const b = r.agentBridge;
  const legend = distribution(r);
  const languages = languageBadges(r.sources, Boolean(b));
  const height = legend.bottom + languages.extra + 24;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="${height}" viewBox="0 0 760 ${height}" role="img" aria-labelledby="title desc">\n` +
    '<title id="title">' +
    xml(r.project) +
    ' · MaaPipelineStats</title><desc id="desc">' +
    xml(textReport(r, { includePartial: false }) + languages.description) +
    '</desc>\n' +
    '<style>text{font-family:Inter,"Segoe UI","Microsoft YaHei","Noto Sans CJK SC",sans-serif;fill:#142d41}.label{font-size:15px;font-weight:600}.small{font-size:13px;fill:#52687b}.value{font-size:43px;font-weight:700;letter-spacing:-1px}.tag{fill:white;font-size:13px;font-weight:500;text-anchor:middle}.count{font-weight:700}.technology text{font:400 11px Verdana,Geneva,"DejaVu Sans",sans-serif;text-anchor:middle;text-rendering:geometricPrecision}</style>\n' +
    badgeShade +
    `<rect x=".5" y=".5" width="759" height="${height - 1}" rx="16" fill="#fff" stroke="#d3dfe7"/>\n` +
    '<text x="32" y="41" font-size="21" font-weight="700">' +
    xml(shorten(r.project, 28)) +
    '</text>\n' +
    '<text x="728" y="40" text-anchor="end" font-size="17" font-weight="600" style="fill:#52687b">MaaPipelineStats</text>\n' +
    `<path d="M32 62H728M380 83V${184 + languages.extra}" stroke="#e1e8ed"/>` +
    `<g transform="translate(0 ${Math.round(languages.extra / 2)})">` +
    '<text x="32" y="97" class="label">' +
    (b ? '主要由 Pipeline 实现' : '任务平均内置占比') +
    '</text>' +
    (b ? pipelineBadge : '') +
    '<text x="32" y="146" class="value" style="fill:#087e72">' +
    percent(b ? b.mainFlows.share : r.builtinShare) +
    '</text>\n' +
    '<text x="32" y="174" class="small">' +
    (b ? `${b.mainFlows.pipeline}/${total} 个任务` : '可判定 ' + coverage(r) + ' 个任务') +
    '</text></g>' +
    '<text x="410" y="97" class="label">' +
    (b ? '主要由 Agent 实现' : 'Pipeline 源码占比') +
    '</text>' +
    languages.svg +
    `<text x="410" y="${146 + (b ? languages.extra : 0)}" class="value">` +
    (b ? percent(b.mainFlows.agentShare) : percent(r.sources.pipelineShare)) +
    '</text>\n' +
    `<g transform="translate(0 ${languages.extra})">` +
    (b ? `<text x="410" y="174" class="small">${b.mainFlows.agent}/${total} 个任务</text>` : '') +
    '<text x="32" y="220" class="label">' +
    (b ? '主流程分布' : '资源图分布') +
    '</text><text x="728" y="220" class="small" text-anchor="end">' +
    (b
      ? '内置操作平均占比 ' + percent(b.builtinShare) + ' · Pipeline 源码占比 ' + percent(r.sources.pipelineShare)
      : '任务 ' + total) +
    '</text>' +
    '<rect x="32" y="236" width="696" height="12" fill="#e1e8ed"/>\n' +
    legend.svg +
    '\n</g></svg>\n'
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
