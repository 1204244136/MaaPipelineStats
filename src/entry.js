// Stop at the first productive decision. A callback's descendants can explain
// participation, but cannot claim the caller's first decision.
export const labels = {
  pipeline: 'Pipeline 选下一步',
  agent: 'Agent 选下一步',
  joint: '双方都选',
  single: '只见单步',
  unknown: '暂无法判断',
};
export const definitions = {
  pipeline: '入口有有效跳转或参数指定的步骤，当前决策点未见代码调度。后续仍可能使用 Agent。',
  agent: '入口代码调度子任务、控制多个操作或改写路线。后续仍可能使用 Pipeline。',
  joint: '在同一个入口决策点，同时找到资源选路和代码调度。',
  single: '只看到一次操作边界，未见后续选路。外部实现本身可能很复杂。',
  unknown: '入口缺少有效操作，或缺失的实现、目标等使第一处决定无法判断。',
};
export function entryDecision(entry, edges, links, productive, work, relations, lookup) {
  const byNode = new Map();
  for (const r of relations) {
    if (!byNode.has(r.pipelineNode)) byNode.set(r.pipelineNode, []);
    byNode.get(r.pipelineNode).push(r);
  }
  const visited = new Set();
  let node = entry;
  while (node && !visited.has(node)) {
    visited.add(node);
    const here = byNode.get(node) ?? [];
    const decision = edges.get(node);
    const via = here.find((r) => r.transparent && r.sequence?.length > 1);
    const choice = here.find((r) => r.candidateChoice);
    const next = decision?.to ?? via?.sequence ?? choice?.candidateChoice ?? [];
    const controls = here.filter(
      (r) =>
        r.control ||
        r.effects.some(
          (e) =>
            e.changesRoute ||
            (!r.transparent &&
              ['task', 'postTask'].includes(e.op) &&
              e.origin === 'code' &&
              ['resolved', 'routed'].includes(e.status)),
        ),
    );
    const component = controls.map((r) => r.name).join('、');
    const result = (owner, explanation) => ({
      owner,
      node,
      next,
      components: controls.map((r) => r.name),
      explanation,
    });
    if (here.some((r) => !r.bound) || !lookup(node)?.enabled)
      return result('unknown', '入口节点不可用或组件实现尚未定位。');
    const d = lookup(node);
    if (
      d.actionUnknown ||
      d.reco.unknown ||
      (!next.length && !controls.length && d.groups.flat().some((e) => e.anchor || !lookup(e.name)))
    )
      return result('unknown', '入口存在无法识别的操作或缺失的目标。');
    if (next.length && controls.length)
      return result('joint', node + ' 配置了后续步骤，' + component + ' 也在此处控制执行。');
    if (controls.length) return result('agent', component + ' 在 ' + node + ' 中调度操作或改写路线。');
    if (here.some((r) => r.incomplete || r.effects.some((e) => e.status === 'unresolved')))
      return result('unknown', node + ' 的代码调用尚未解析完整。');
    if (next.length)
      return result(
        'pipeline',
        node +
          (via && !decision ? ' 按参数转发至 ' : ' 按配置转向 ') +
          next.slice(0, 2).join('、') +
          (next.length > 2 ? ' 等。' : '。'),
      );
    const forwarded = here.flatMap((r) =>
      r.transparent
        ? r.effects
            .filter(
              (e) => e.status === 'resolved' && ['task', 'postTask'].includes(e.op) && e.origin === 'param',
            )
            .map((e) => e.target)
        : [],
    );
    if (forwarded.length === 1) {
      node = forwarded[0];
      continue;
    }
    if (work.has(node)) return result('single', node + ' 只见一次识别或动作，未见多步选路。');
    const successors = [...(links.get(node) ?? [])].filter((x) => productive.has(x));
    if (successors.length !== 1) break;
    node = successors[0];
  }
  return {
    owner: 'unknown',
    node: node ?? entry,
    next: [],
    components: [],
    explanation: '入口没有可确认的有效步骤。',
  };
}
export function callbackText(t) {
  if (t.callback === 'confirmed') {
    const modes = [
      ['task', '子任务'],
      ['recognition', '识别'],
      ['action', '动作'],
    ]
      .filter(([k]) => t.callbackModes[k])
      .map(([, s]) => s);
    const route = t.relationships.flatMap((r) => r.effects).find((e) => e.status === 'routed');
    return (
      modes.join('、') +
      ' · ' +
      t.callbackTargets.length +
      ' 个目标' +
      (route ? '（临时入口可达 ' + route.accepted.length + '/' + route.candidates.length + '）' : '')
    );
  }
  if (t.callback === 'unresolved') return '未能确认';
  const effects = t.relationships.flatMap((r) => r.effects);
  if (effects.some((e) => e.status === 'direct')) return '直接操作，未见回调';
  if (effects.length && effects.every((e) => e.status === 'notification')) return '只见通知';
  if (effects.some((e) => e.status === 'mutation')) return '改配置，未见回调';
  return t.relationships.length ? '未见业务回调' : '未见 Custom 回调';
}
