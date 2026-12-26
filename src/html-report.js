import { labels, definitions, callbackText } from './entry.js';
import { percent } from './render.js';

const esc = (x) =>
  String(x ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, ' ');
const location = (e) => esc(e.file) + ' L' + esc(e.line);
const operations = {
  task: '子任务',
  postTask: '投递任务',
  action: '动作',
  recognition: '识别',
  notify: '通知',
  next: '修改下一步',
  override: '覆盖配置',
  anchor: '设置锚点',
  controller: '控制器',
  directAction: '直接动作',
  directRecognition: '直接识别',
};
const status = {
  resolved: '已找到',
  unresolved: '未解析',
  routed: '临时入口',
  empty: '空操作',
  disabled: '已禁用',
  notification: '通知',
  direct: '直接执行',
  temporary: '临时节点',
  mutation: '修改配置',
};
const pathLabels = {
  pipeline: '只见 Pipeline 控制',
  agent: '只见 Agent 控制',
  joint: '两边都有控制',
  single: '只见单步',
  unknown: '待确认',
};
const ratio = (x, y) => (y ? percent(x / y) : '—');
function evidence(r) {
  return (
    '<li><b>' +
    esc(r.pipelineNode) +
    ' → ' +
    esc(r.name || '未命名组件') +
    '</b> · ' +
    (r.registration ? location(r.registration) : '未定位注册') +
    (r.transparent ? ' · 转发或辅助' : '') +
    (r.incomplete ? ' · 分析不完整' : '') +
    '<br>' +
    r.sources.map(esc).join(' / ') +
    r.effects
      .map(
        (e) =>
          '<div>' +
          operations[e.op] +
          ' → ' +
          esc(e.target ?? '目标未知') +
          ' · ' +
          status[e.status] +
          (e.conditional ? ' · 条件路径' : '') +
          (e.dynamic ? ' · 动态' : '') +
          (e.origin === 'param' ? ' · 来自参数' : '') +
          ' · ' +
          location(e) +
          (e.next?.length ? ' → ' + e.next.map((x) => esc(x?.name ?? x)).join('、') : '') +
          (e.targetFile ? ' → ' + esc(e.targetFile) : '') +
          (e.accepted
            ? '<br>当前可达 ' +
              e.accepted.length +
              '/' +
              e.candidates.length +
              '　' +
              e.accepted.map(esc).join('、')
            : '') +
          (e.possibleTargets?.length
            ? '<br>仅候选，未计入回调　' + e.possibleTargets.map(esc).join('、')
            : '') +
          '</div>',
      )
      .join('') +
    '</li>'
  );
}
function row(t) {
  const f = t.firstDecision,
    issues = [...t.profileIssues, ...t.diagnostics];
  const calls = t.relationships;
  const importance = (r) =>
    Number(r.pipelineNode === f.node) * 4 +
    Number(r.effects.some((e) => e.status === 'resolved' || e.status === 'routed')) * 2 +
    Number(r.control);
  const ordered = [...calls].sort((a, b) => importance(b) - importance(a));
  return (
    '<details class="task" data-mix="' +
    t.operationMix +
    '" data-owner="' +
    f.owner +
    '" data-callback="' +
    t.callback +
    '" data-partial="' +
    t.partial +
    '"><summary><strong>' +
    esc(t.name) +
    '</strong><span class="owner ' +
    f.owner +
    '">' +
    labels[f.owner] +
    '</span><span>' +
    callbackText(t) +
    '</span><span class="num">' +
    percent(t.builtinShare) +
    '</span><span class="num">' +
    (issues.length || '—') +
    '</span></summary><section><b>' +
    esc(f.explanation) +
    '</b><p>入口 ' +
    esc(t.entry) +
    '　·　全路径' +
    pathLabels[t.classification] +
    '　·　比仅查资源多找到 ' +
    t.additionalCount +
    ' 个节点</p>' +
    '<p>内置 ' +
    t.builtin +
    '　外部 ' +
    t.custom +
    '　直接执行 ' +
    t.direct +
    '　·　内置占比 ' +
    (t.builtinShare === null
      ? '—'
      : t.builtin + '/' + (t.builtin + t.custom + t.direct) + ' = ' + percent(t.builtinShare)) +
    '</p>' +
    (f.next.length ? '<p>入口候选　' + f.next.map(esc).join('、') + '</p>' : '') +
    (t.pipelineEvidence.length
      ? '<p>资源跳转举例　' +
        t.pipelineEvidence
          .slice(0, 2)
          .map((x) => esc(x.from) + ' → ' + x.to.slice(0, 3).map(esc).join('、'))
          .join(' ／ ') +
        '</p>'
      : '') +
    (issues.length
      ? '<details><summary>还有 ' +
        issues.length +
        ' 项未确认</summary><ul>' +
        issues.map((x) => '<li>' + esc(x) + '</li>').join('') +
        '</ul></details>'
      : '') +
    (t.callbackTargets.length
      ? '<details><summary>查看 ' +
        t.callbackTargets.length +
        ' 个回调目标</summary>' +
        t.callbackTargets.map(esc).join('、') +
        '</details>'
      : '') +
    (t.relationships.length
      ? '<h3>组件与调用位置</h3><ul>' + ordered.slice(0, 3).map(evidence).join('') + '</ul>'
      : '') +
    (t.relationships.length > 3
      ? '<details><summary>全部 ' +
        t.relationships.length +
        ' 个组件绑定</summary><ul>' +
        t.relationships.map(evidence).join('') +
        '</ul></details>'
      : '') +
    '</section></details>'
  );
}
const css = `
*{box-sizing:border-box}body{margin:0;background:#f5f7f9;color:#182e3a;font:15px/1.65 system-ui,'Microsoft YaHei',sans-serif}main{max-width:1180px;margin:auto;padding:36px 30px 56px}header,nav,.between{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}header{border-bottom:1px solid #d5dee4;padding-bottom:16px;color:#506672}header b{letter-spacing:.04em;color:#056a5f}h1{font-size:32px;margin:24px 0 0;line-height:1.35}h2{font-size:20px;margin:0}h3{font-size:15px;margin-bottom:4px}p{margin:6px 0;color:#485d69}small{font-size:13px;color:#526772}button,input,select{font:inherit;color:inherit;border:1px solid #ccd7df;border-radius:7px;background:white;padding:6px 10px;max-width:100%}button,select,summary{cursor:pointer}summary:hover,button:hover{background:#f1f6f8}:focus-visible{outline:3px solid #2985b3;outline-offset:2px}.cards{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin:20px 0 14px}.pipeline{--ink:#007267}.agent{--ink:#a54c17}.joint{--ink:#405db0}.single{--ink:#805496}.unknown{--ink:#5b6974}.card{position:relative;border-top:3px solid var(--ink);text-align:left;padding:14px 16px;color:var(--ink);font-weight:600}.card[aria-pressed=true]{box-shadow:0 0 0 2px var(--ink)}.card strong{display:block;font:700 34px/1.55 system-ui;font-variant-numeric:tabular-nums}.card small{font-weight:400}.tip{display:none;position:absolute;top:100%;left:0;z-index:3;width:275px;background:#172f3e;color:white;font:14px/1.6 system-ui;padding:14px;border-radius:8px;box-shadow:0 5px 20px #152c3922;overflow-wrap:anywhere}.card:nth-last-child(-n+2) .tip{left:auto;right:0}.card:not(.dismiss):focus-visible .tip{display:block}@media(hover:hover){.card:not(.dismiss):hover .tip{display:block}}.panel{background:white;border:1px solid #dbe3e9;border-radius:10px;padding:16px 20px;margin:16px 0 26px}.panel strong{color:#006e63}.panel details{margin-top:8px}nav{justify-content:flex-start;margin:12px 0}input{flex:1;min-width:160px}.table{background:white;border:1px solid #dbe3e9;border-radius:9px}.head,.task>summary{display:grid;grid-template-columns:1.25fr 1fr 1.55fr .6fr .4fr 16px;align-items:center;gap:12px;padding:14px 18px}.head{background:#edf2f6;color:#486071;font-size:13px;padding-block:10px}.task{border-top:1px solid #e5ebef}.task>summary:after{content:'＋';color:#607784}.task[open]>summary:after{content:'−'}.task[open]>summary{background:#f0f7f6}.num{text-align:right;font-variant-numeric:tabular-nums}.owner{color:var(--ink);font-weight:600}section{padding:18px 24px 22px;background:#fbfcfd;font-size:14px}section details{margin-top:10px}section summary,.panel summary{color:#006b60;font-weight:600}li{margin:6px 0}ul{padding-left:22px;margin:6px 0}li div{color:#455d6b}main,li,summary>*{overflow-wrap:anywhere;min-width:0}footer{margin-top:20px}#empty{padding:20px;text-align:center}
@media(max-width:860px){.cards{grid-template-columns:repeat(3,1fr)}.card:nth-child(4) .tip{left:0;right:auto}.card:nth-child(3) .tip{left:auto;right:0}.head{display:none}.task>summary{grid-template-columns:1fr 1fr 18px;gap:5px 12px}.task>summary:after{grid-area:1/3}.task>summary strong{grid-column:1/3}.num{text-align:left}.num:nth-child(4):before{content:'内置占比 '}.num:nth-child(5):before{content:'未决项 '}.task>summary span:nth-child(4){grid-column:1}.task>summary span:nth-child(3){grid-column:2}}
@media(max-width:580px){main{padding:18px 14px}h1{font-size:24px}.cards{grid-template-columns:1fr 1fr;gap:8px}.card{padding:10px;font-size:14px}.card strong{font-size:27px}.card:nth-child(odd) .tip{left:0;right:auto}.card:nth-child(even) .tip{left:auto;right:0}.tip{max-width:80vw}.panel,section,.task>summary{padding:12px}input{flex-basis:100%}body{font-size:14px}nav{gap:7px}}
`;
const script = `
const $=id=>document.getElementById(id), rows=Array.from(document.querySelectorAll('.task')), cards=Array.from(document.querySelectorAll('.card'));
function filter(){
 const q=$('q').value.trim().toLowerCase(),owner=$('owner').value,state=$('state').value;
 let count=0;
 for(const row of rows){const data=row.dataset;
 row.hidden=!!((owner&&data.owner!==owner)||(state.startsWith('mix-')?data.mix!==state.slice(4):state==='partial'?data.partial!=='true':state&&data.callback!==state)||(q&&!row.textContent.toLowerCase().includes(q)));
 if(!row.hidden)count++;
 }
 for(const c of cards)c.setAttribute('aria-pressed',String(c.dataset.key===owner));
 $('count').textContent=count+' / '+rows.length+' 个任务';$('empty').hidden=count>0;
}
for(const c of cards){
 c.onpointerleave=c.onblur=()=>c.classList.remove('dismiss');
 c.onkeydown=e=>{if(e.key==='Escape')c.classList.add('dismiss')};
}
for(const c of cards)c.onclick=()=>{c.classList.add('dismiss');$('owner').value=$('owner').value===c.dataset.key?'':c.dataset.key;filter()};
$('q').oninput=$('state').onchange=$('owner').onchange=filter;
$('reset').onclick=()=>{$('q').value=$('owner').value=$('state').value='';filter()};filter();
`;
export function htmlReport(r) {
  const b = r.agentBridge;
  const title = esc(r.project) + ' · MaaPipelineStats';
  const doc =
    '<!doctype html>' +
    '<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    title +
    '</title><style>' +
    css +
    '</style><main><header><b>MaaPipelineStats</b><span>' +
    esc([r.profile.resource, r.profile.controller].filter(Boolean).join(' / ') || '默认目录') +
    '　·　静态分析</span></header>';
  if (!b)
    return (
      doc +
      '<h1>' +
      title +
      '</h1><p>仅资源图 · ' +
      r.graph.tasks.length +
      ' 个任务。详见 report.md。</p></main></html>\n'
    );
  const cards = Object.entries(labels)
    .map(([k, label]) => {
      const tasks = b.tasks.filter((t) => t.firstDecision.owner === k),
        n = tasks.length;
      return (
        '<button class="card ' +
        k +
        '" data-key="' +
        k +
        '" aria-describedby="tip-' +
        k +
        '">' +
        label +
        '<strong>' +
        n +
        '</strong><small>' +
        ratio(n, b.total) +
        '　·　' +
        n +
        '/' +
        b.total +
        '</small><span role="tooltip" class="tip" id="tip-' +
        k +
        '">' +
        definitions[k] +
        ' 共 ' +
        n +
        '/' +
        b.total +
        ' 个任务，' +
        tasks.filter((t) => t.partial).length +
        ' 个信息不全。' +
        tasks
          .slice(0, 2)
          .map((t) => esc(t.name))
          .join('、') +
        '</span></button>'
      );
    })
    .join('');
  const frac = (c) => (c.total ? c.resolved + '/' + c.total : '无适用样本');
  return (
    doc +
    '<h1>' +
    esc(r.project) +
    ' · 任务开始后，谁选下一步？</h1><p>共 ' +
    b.total +
    ' 个任务。只看入口的第一处有效决定，后面调用的公共组件不会改变这一步。点击分类可筛选任务。</p><div class="cards">' +
    cards +
    '</div>' +
    '<div class="panel"><div class="between"><span>Agent 调回 Pipeline 的任务　<strong>' +
    b.callbacks.confirmed +
    ' / ' +
    b.total +
    '</strong></span><span>识别和动作中，内置能力平均占 <strong>' +
    percent(b.builtinShare) +
    '</strong></span></div>' +
    '<p>只见内置操作 ' +
    b.operationMix.builtinOnly +
    ' 个，内置和外部都有 ' +
    b.operationMix.mixed +
    ' 个，只见外部操作 ' +
    b.operationMix.externalOnly +
    ' 个，证据不足 ' +
    b.operationMix.unknown +
    ' 个。</p><p>Agent 启动子任务 ' +
    b.callbackModes.task +
    ' 个，调用单独识别 ' +
    b.callbackModes.recognition +
    ' 个，调用单独动作 ' +
    b.callbackModes.action +
    ' 个，可重叠。未见回调 ' +
    b.callbacks.none +
    ' 个，未能确认 ' +
    b.callbacks.unresolved +
    ' 个。</p><small>注册匹配 ' +
    frac(b.coverage.registrations) +
    '　·　动态调用点解析 ' +
    frac(b.coverage.dynamicSites) +
    '　·　改图参数解析 ' +
    frac(b.coverage.mutationSites) +
    '　·　语法树局部出错 ' +
    b.parse.partial.length +
    ' 份　·　信息不全 ' +
    b.partial +
    ' 个任务</small>' +
    '<details><summary>怎么计算？哪些地方还不确定？</summary><p>' +
    Object.entries(labels)
      .map(([k, label]) => label + '　' + definitions[k])
      .join('<br>') +
    '</p><p>动态调用点只统计已发现的非字面量任务、识别和动作调用。改图参数单独按调用位置计算，不能证明修改后的路线实际执行。每个任务分别统计内置识别与动作、外部组件与命令、代码直接操作。外部包括组件、命令和直接调用。只发现内置操作但有未决项的任务列为证据不足。先算内置数占三者总和的比例，再对有操作的 ' +
    b.assessed +
    ' 个任务等权平均。通知、空操作和透明转发不计入。回调要求找到资源中的业务目标。</p><p>沿全部可达路径，只有 Pipeline 控制且没有未决项的有 ' +
    b.kinds.pipeline +
    ' 个，两边都控制的有 ' +
    b.kinds.joint +
    ' 个。公共组件可能同时影响很多任务。Pipeline 源码占 ' +
    percent(r.sources.pipelineShare) +
    '，按字节计算。</p>' +
    r.warnings.map((w) => '<p>' + esc(w) + '</p>').join('') +
    '</details></div>' +
    '<div class="between"><h2>逐个任务看证据</h2><span id="count" aria-live="polite"></span></div><nav><input type="search" id="q" aria-label="搜索任务、节点或组件" placeholder="搜索任务、节点或组件"><select id="owner" aria-label="入口选路"><option value="">全部入口</option>' +
    Object.entries(labels)
      .map(([k, v]) => '<option value="' + k + '">' + v + '</option>')
      .join('') +
    '</select><select id="state" aria-label="回调与未决项"><option value="">全部情况</option><option value="confirmed">找到回调</option><option value="none">未见回调</option><option value="unresolved">未能确认回调</option><option value="partial">还有未决项</option><option value="mix-builtinOnly">只见内置操作</option><option value="mix-mixed">内置和外部都有</option><option value="mix-externalOnly">只见外部操作</option><option value="mix-unknown">操作证据不足</option></select><button id="reset">清空筛选</button></nav>' +
    '<div class="table"><div class="head"><span>任务</span><span>入口选路</span><span>Agent 调回了什么</span><span class="num">内置占比</span><span class="num">未决项</span></div>' +
    b.tasks.map(row).join('') +
    '<p hidden id="empty">没有符合条件的任务</p></div><footer><small>只分析默认配置和可静态追踪的代码。无法由此推断实际执行次数、耗时或项目质量。完整数据见 report.json。</small></footer></main><script>' +
    script +
    '</script></html>\n'
  );
}
