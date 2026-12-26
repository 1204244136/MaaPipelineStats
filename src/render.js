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

export function textReport(r) {
  const { graph: g, sources: s } = r;
  return (
    [
      clean(r.project) + '  ·  ' + clean(profile(r)),
      '任务平均内置占比  ' + percent(r.builtinShare) + '  ·  可判定 ' + coverage(r),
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
    '**任务平均内置占比 ' +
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
    '### 任务明细',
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
    '仅反映静态可达关系。未展开选项、运行时改图和外部实现，不能据此推断运行耗时、开发工作量或项目质量。',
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
  const title = xml(shorten(r.project, 28));
  let cursor = 32;
  const blocks = Object.entries(categories)
    .map(([key, [label, color]], i) => {
      const width = total ? (r.kinds[key] / total) * 696 : 0;
      const x = 32 + 176 * i;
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
        label +
        '　' +
        r.kinds[key] +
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
    '<text x="32" y="97" class="label">任务平均内置占比</text><text x="32" y="146" class="value" style="fill:#087e72">' +
    percent(r.builtinShare) +
    '</text>\n' +
    '<text x="32" y="174" class="small">可判定 ' +
    coverage(r) +
    ' 个任务 · 逐任务等权</text>' +
    '<text x="410" y="97" class="label">Pipeline 源码占比</text><text x="410" y="146" class="value">' +
    percent(r.sources.pipelineShare) +
    '</text>\n' +
    '<text x="410" y="174" class="small">' +
    qty(r.sources.pipelineFiles.length) +
    ' 份 Pipeline · ' +
    qty(r.sources.agentFiles.length) +
    ' 份 Agent 源文件</text>' +
    '<text x="32" y="220" class="label">任务构成</text><text x="728" y="220" class="small" text-anchor="end">静态可达 ' +
    qty(r.graph.reachableNodeCount) +
    ' / ' +
    qty(r.graph.nodeCount) +
    ' 个节点</text>' +
    '<rect x="32" y="236" width="696" height="12" fill="#e1e8ed"/>\n' +
    blocks +
    '\n<text x="32" y="314" class="small">MaaPipelineStats</text><text x="728" y="314" class="small" text-anchor="end">静态分析 · 未展开运行时逻辑</text>\n</svg>\n'
  );
}

export function badge(r) {
  const value = percent(r.builtinShare) + ' · ' + coverage(r);
  const width = 20 + value.length * 7;
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    (width + 113) +
    '" height="22" role="img" aria-label="任务平均内置占比与可判定任务数 ' +
    value +
    '">' +
    '<title>任务平均内置占比与可判定任务数 ' +
    value +
    '</title>' +
    '<rect width="115" height="22" fill="#243e50"/><rect x="113" width="' +
    width +
    '" height="22" fill="' +
    (r.assessed ? '#087e72' : '#64748b') +
    '"/>' +
    '<g fill="white" font-family="Verdana,sans-serif" font-size="11" text-anchor="middle"><text x="56.5" y="15">Pipeline built-ins</text>' +
    '<text x="' +
    (113 + width / 2) +
    '" y="15">' +
    value +
    '</text></g></svg>\n'
  );
}
