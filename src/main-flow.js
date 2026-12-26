// Ownership is inferred per caller. A callee never inherits another caller's continuation.
export const labels = {
  purePipeline: '纯 Pipeline',
  pipelineLed: 'Pipeline 主导',
  mixed: '混合实现',
  agentLed: 'Agent 主导',
  pureAgent: '纯 Agent',
  unknown: '待确认',
};
export const definitions = {
  purePipeline: '可见的业务步骤全部由资源实现。',
  pipelineLed: '资源安排业务步骤，代码提供局部识别、计算、转发或动作。',
  mixed: '资源组织业务阶段，代码也决定业务路线或控制独立阶段。',
  agentLed: '代码负责调度，使用资源中的子流程、识别或动作。',
  pureAgent: '只见代码执行业务。入口检查、空跳转、通知和结束不算业务步骤。',
  unknown: '缺少有效操作，或有可能影响主流程判断的缺口。',
};
const task = (e) => ['task', 'postTask'].includes(e.op);
const resolved = (e) => ['resolved', 'routed'].includes(e.status);
const distinct = (a) => [...new Set(a)];
const normal = (s) => [...s.edges].filter(([, v]) => v.channel === 'next').map(([x]) => x);
// Iterative Kosaraju avoids recursion on long generated chains. Reverse traversal
// also computes the set of states that can reach a business operation.
function structure(states, operations) {
  const parents = new Map(),
    order = [],
    seen = new Set(),
    cycles = new Set();
  for (const s of states)
    for (const to of normal(s)) {
      if (!parents.has(to)) parents.set(to, []);
      parents.get(to).push(s);
    }
  for (const start of states) {
    const stack = [[start, false]];
    while (stack.length) {
      const [s, done] = stack.pop();
      if (done) {
        order.push(s);
        continue;
      }
      if (seen.has(s)) continue;
      seen.add(s);
      stack.push([s, true]);
      for (const to of normal(s)) if (!seen.has(to)) stack.push([to, false]);
    }
  }
  seen.clear();
  for (const start of order.reverse()) {
    if (seen.has(start)) continue;
    const group = [start];
    seen.add(start);
    for (const s of group)
      for (const from of parents.get(s) ?? [])
        if (!seen.has(from)) {
          seen.add(from);
          group.push(from);
        }
    if (group.length > 1 || normal(start).includes(start)) for (const s of group) cycles.add(s);
  }
  const live = new Set(operations);
  for (const s of live) for (const from of parents.get(s) ?? []) live.add(from);
  return { cycles, live };
}
function inspectBinding(binding) {
  const all = binding.effects.map((x) => x.e),
    calls = all.filter((e) => task(e) && resolved(e));
  const actions = all.filter(
    (e) =>
      ['controller', 'directAction', 'action'].includes(e.op) && ['direct', 'resolved'].includes(e.status),
  );
  const codeCalls = calls.filter(
    (e) => e.origin !== 'param' || e.decision || e.repeated || e.status === 'routed',
  );
  const switches = all.filter((e) => e.changesRoute || e.gates?.length > 1 || e.routeCandidates?.length > 1);
  const unresolved = all.filter((e) => e.status === 'unresolved');
  const routing = all.some((e) => ['anchor', 'next'].includes(e.op)) || switches.length > 0;
  const repeated = codeCalls.some((e) => e.repeated) || actions.some((e) => e.repeated);
  const sites = new Set([...codeCalls, ...actions].map((e) => [e.file, e.line, e.op, e.target].join('|')));
  const dispatch =
    codeCalls.length > 0 ||
    sites.size > 1 ||
    repeated ||
    actions.some((e) => e.decision) ||
    (binding.kind === 'action' && all.some((e) => e.op === 'recognition' && resolved(e) && e.repeated));
  const param = calls.filter((e) => !codeCalls.includes(e));
  const blocked =
    !binding.bound ||
    unresolved.some(
      (e) => (task(e) && !param.length) || (['next', 'anchor'].includes(e.op) && !e.routeCandidates?.length),
    );
  const role = routing
    ? 'route'
    : dispatch
      ? 'dispatch'
      : param.length
        ? 'forward'
        : binding.transparent
          ? 'utility'
          : 'local';
  return {
    all,
    calls,
    actions,
    codeCalls,
    param,
    dispatch,
    repeated,
    routing,
    blocked,
    role,
    switches,
    unresolved,
  };
}
// Immediate dominators on the reversed live graph, with a synthetic exit.
// A guard whose productive alternatives reconverge before any work cannot
// claim that work. Closed cycles are handled separately by SCC membership.
function joins(live) {
  const exit = {},
    prev = new Map([[exit, []]]),
    next = new Map();
  for (const s of live) {
    const targets = normal(s).filter((x) => live.has(x));
    if (!targets.length) targets.push(exit);
    next.set(s, targets);
    for (const x of targets) {
      if (!prev.has(x)) prev.set(x, []);
      prev.get(x).push(s);
    }
  }
  const order = [],
    seen = new Set(),
    stack = [[exit, false]];
  while (stack.length) {
    const [s, done] = stack.pop();
    if (done) {
      order.push(s);
      continue;
    }
    if (seen.has(s)) continue;
    seen.add(s);
    stack.push([s, true]);
    for (const n of prev.get(s) ?? []) stack.push([n, false]);
  }
  order.reverse();
  const rank = new Map(order.map((s, i) => [s, i])),
    parent = new Map([[exit, exit]]);
  function common(a, b) {
    while (a !== b) {
      if (rank.get(a) > rank.get(b)) a = parent.get(a);
      else b = parent.get(b);
    }
    return a;
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const s of order) {
      if (s === exit) continue;
      const known = next.get(s).filter((t) => parent.has(t));
      if (!known.length) continue;
      const p = known.reduce(common);
      if (parent.get(s) !== p) {
        parent.set(s, p);
        changed = true;
      }
    }
  }
  return parent;
}
function region(start) {
  const states = new Set([start]),
    operations = new Set(),
    recognitions = [],
    actions = [],
    external = [],
    rulers = [],
    bindings = [],
    gaps = new Set(),
    recovery = [],
    frames = [],
    refs = new Set();
  for (const s of states) {
    const d = s.desc;
    if (!d || !d.enabled) {
      gaps.add('节点不可用 ' + s.id);
      continue;
    }
    if (d.actionUnknown || d.reco.unknown || s.missingAnchor) gaps.add('操作或锚点未知 ' + s.id);
    for (const to of normal(s)) states.add(to);
    recovery.push(...(s.recovery ?? []));
    if (d.actionBuiltin) actions.push(s);
    if (d.reco.builtin || d.reco.refs.length || d.reco.custom) recognitions.push(s);
    if (d.actionCustom && s.actionType !== 'custom') external.push(s);
    if (d.actionBuiltin || d.actionCustom) operations.add(s);
    for (const ref of s.refs) refs.add(ref);
    for (const b of s.bindings.values()) {
      const facts = inspectBinding(b);
      bindings.push({ s, b, ...facts });
      if (
        facts.blocked &&
        !(
          b.transparent &&
          facts.unresolved.every((e) => e.conditional && e.origin === 'param') &&
          normal(s).every(
            (x) =>
              x.desc &&
              !x.desc.actionBuiltin &&
              !x.desc.actionCustom &&
              !x.desc.reco.builtin &&
              !x.desc.reco.custom &&
              !normal(x).length,
          ) &&
          s !== start
        )
      )
        gaps.add('未确定组件或调用目标 ' + (b.name ?? s.id));
      if (!b.transparent) external.push(s);
      if (facts.dispatch || facts.routing) rulers.push({ s, b, ...facts });
      for (const [i, { e, links }] of b.effects.entries()) {
        if (!task(e) || !resolved(e)) continue;
        const delegated = facts.codeCalls.includes(e);
        for (const child of links) {
          // Returning from a synchronous child resumes this Agent invocation,
          // never a global edge from a shared target to all of its callers.
          frames.push({
            child,
            delegated,
            from: s.id,
            scope: s.scope,
            component: b.name,
            site: i,
            file: e.file,
            line: e.line,
            op: e.op,
            target: child.id,
            childScope: child.scope,
            resume:
              e.op === 'postTask'
                ? null
                : { component: b.name, afterSite: i, then: normal(s).map((x) => x.id) },
            conditional: e.conditional,
            repeated: !!e.repeated,
          });
        }
      }
    }
  }
  for (const ref of refs) {
    if (!ref?.desc) {
      gaps.add('组合识别缺失');
      continue;
    }
    for (const r of ref.refs) refs.add(r);
    for (const b of ref.bindings.values()) {
      if (!b.bound) gaps.add('组合识别未定位 ' + b.name);
      if (!b.transparent) external.push(ref);
    }
  }
  const { cycles, live } = structure(states, operations);
  // A recognition-only prefix with just one productive destination is a guard.
  // Terminating alternatives have no influence on the work after the guard.
  const guards = [],
    branches = [],
    steps = [],
    loops = [],
    jumpBack = [],
    post = joins(live);
  const beforeWork = new Set();
  if (!operations.has(start)) beforeWork.add(start);
  for (const s of beforeWork) for (const n of normal(s)) if (!operations.has(n)) beforeWork.add(n);
  for (const s of states) {
    const next = normal(s).filter((x) => live.has(x) && s.edges.get(x).declarative);
    const join = post.get(s);
    for (const target of s.returns ?? [])
      if (live.has(target)) jumpBack.push({ from: s.id, to: target.id, resume: s.id });
    const gate =
      beforeWork.has(s) &&
      !cycles.has(s) &&
      (next.length === 1 ||
        (join?.id && next.every((x) => x === join || (!operations.has(x) && post.get(x) === join))));
    if (gate && s.desc && (s.desc.reco.builtin || s.desc.reco.custom || s.desc.reco.refs.length))
      guards.push(s.id);
    if (!gate && next.length > 1 && distinct(next.map((x) => x.id)).length > 1)
      branches.push({ from: s.id, to: distinct(next.map((x) => x.id)), join: join?.id });
    if (operations.has(s) && next.length) steps.push({ from: s.id, to: distinct(next.map((x) => x.id)) });
    if (cycles.has(s) && operations.has(s) && next.length) loops.push(s.id);
  }
  const forwards = bindings.filter((x) => x.param.length);
  const ordered = forwards.some((x) => x.b.transparent && x.param.length > 1);
  const flow = !!(steps.length || branches.length || loops.length || ordered || jumpBack.length);
  const evidence = bindings
    .filter((x) => x.role !== 'utility')
    .map(({ s, b, role, repeated, switches, all }) => {
      const e =
        switches[0] ??
        all.find((x) => task(x) || x.op === 'next' || x.op === 'controller') ??
        all[0] ??
        b.registration;
      return {
        node: s.id,
        component: b.name,
        role,
        repeated,
        file: e?.file,
        line: e?.line,
        targets: distinct(
          all.flatMap((x) => x.routeCandidates ?? x.accepted ?? (resolved(x) ? [x.target] : (x.gates ?? []))),
        ).slice(0, 8),
      };
    });
  return {
    states,
    operations,
    recognitions,
    actions,
    external,
    rulers,
    bindings,
    gaps,
    recovery,
    frames,
    guards,
    branches,
    steps,
    loops,
    forwards,
    jumpBack,
    ordered,
    flow,
    evidence,
  };
}
export function mainFlow(start, { issues, diagnostics, builtin, external }) {
  const recorded = new Set();
  const regions = [],
    calls = [],
    seen = new Map(),
    queue = start ? [{ start, depth: 0, delegated: false, auxiliary: false }] : [],
    gaps = new Set(),
    samples = [],
    controllers = [],
    guards = [],
    recovery = [];
  let pipeline = false,
    agent = false,
    resourceWork = false,
    other = false,
    scheduled = false,
    localSteps = 0,
    critical = false,
    workload = 0;
  for (const item of queue) {
    const { start: s, depth, delegated, auxiliary } = item;
    const level = delegated ? 2 : auxiliary ? 1 : 0;
    if ((seen.get(s) ?? 3) <= level) continue;
    seen.set(s, level);
    if (depth > 24 || seen.size > 512 || workload > 80000) {
      gaps.add('子流程展开达到上限');
      critical = true;
      break;
    }
    const r = region(s);
    workload += r.states.size;
    const ids = distinct([...r.operations].map((x) => x.id));

    const isolated = ids.length === 1 && !r.flow;
    const realActions = r.actions.length > 0;
    const forwarded = new Set(r.bindings.filter((x) => x.b.transparent && x.param.length).map((x) => x.s));
    const actual =
      realActions ||
      r.recognitions.some(
        (x) =>
          !r.guards.includes(x.id) &&
          !x.desc.actionCustom &&
          (x.desc.reco.builtin || x.desc.reco.refs.length),
      );
    const controls = r.rulers.filter(
      (x) =>
        x.routing ||
        x.repeated ||
        x.codeCalls.some((e) => e.decision) ||
        x.codeCalls.length > 1 ||
        x.actions.length > 1 ||
        isolated ||
        x.all.some((e) => e.decision && e.op === 'action'),
    );
    const code = r.rulers.length > 0;
    const bridged = r.bindings.some((x) =>
      x.all.some((e) => resolved(e) && (!task(e) || x.codeCalls.includes(e))),
    );
    const assigned = delegated ? 'subflow' : auxiliary ? 'stage' : depth ? 'parameter' : 'root';
    const record = {
      entry: s.id,
      scope: s.scope,
      depth,
      via: assigned,
      operations: ids.length,
      actions: distinct(r.actions.map((x) => x.id)).length,
      branches: distinct(r.branches.map((x) => x.from)).length,
      loops: distinct(r.loops).length,
      guards: distinct(r.guards).length,
      recovery: r.recovery.length,
      sequence: r.ordered,
      jumpBack: [...new Map(r.jumpBack.map((x) => [JSON.stringify(x), x])).values()],
      examples: [...new Map([...r.branches, ...r.steps].map((x) => [x.from, x])).values()].slice(0, 3),
      loopExamples: distinct(r.loops).slice(0, 2),
      source: s.file,
    };
    regions.push(record);
    record.controllers = distinct(controls.map((x) => x.b.name));
    record.control = r.flow
      ? controls.length
        ? 'mixed'
        : 'pipeline'
      : code
        ? 'agent'
        : ids.length
          ? 'single'
          : 'unknown';
    record.evidence = r.evidence.filter((x) => record.controllers.includes(x.component)).slice(0, 2);
    record.gaps = [...r.gaps];
    if (auxiliary && !delegated && ids.length <= 1 && !r.flow) {
      if (r.gaps.size && !controls.length) {
        critical = true;
        for (const g of r.gaps) gaps.add(g);
      }
      if (controls.length && !r.gaps.size) controllers.push(...record.evidence);
    }
    if (!delegated && !auxiliary) {
      localSteps += distinct([...r.operations].filter((x) => !forwarded.has(x)).map((x) => x.id)).length;
      guards.push(...r.guards);
      recovery.push(...r.recovery);
      pipeline ||= r.flow;
      resourceWork ||= actual || bridged;
      other ||= !!r.external.length;

      scheduled ||= code;
      if (
        isolated &&
        r.bindings.some(
          (x) =>
            x.unresolved.some((e) => ['recognition', 'action', 'override'].includes(e.op)) &&
            !x.all.some(resolved),
        )
      ) {
        critical = true;
        gaps.add('单步组件的资源调用未解析');
      }
      agent ||= controls.length > 0;
      for (const g of r.gaps) gaps.add(g);
      critical ||= !!r.gaps.size;
      if (
        r.bindings.some(
          (x) => x.b.incomplete && !x.calls.length && !x.routing && !x.actions.length && isolated,
        )
      ) {
        gaps.add('唯一执行组件分析不完整');
        critical = true;
      }
      controllers.push(...r.evidence.filter((x) => record.controllers.includes(x.component)));
      samples.push(
        ...r.evidence
          .filter((x) => !record.controllers.includes(x.component))
          .map((x) => (x.role === 'dispatch' ? { ...x, role: 'local' } : x)),
      );
    }
    for (const { child, ...frame } of r.frames) {
      const signature = JSON.stringify([
        frame.from,
        frame.scope,
        frame.component,
        frame.site,
        frame.childScope,
        frame.target,
        frame.file,
        frame.line,
      ]);
      if (!recorded.has(signature)) {
        recorded.add(signature);
        calls.push({ ...frame, region: s.id, regionScope: s.scope });
      }
      const next = {
        start: child,
        depth: depth + 1,
        delegated: delegated || frame.delegated,
        auxiliary: auxiliary || r.flow,
      };
      if (!seen.has(child) || seen.get(child) > (next.delegated ? 2 : next.auxiliary ? 1 : 0))
        queue.push(next);
    }
  }
  // A parameter-selected stage gets its own attribution. Promote independently
  // scheduled work, but never a nested helper's incidental control by itself.
  const stages = regions.filter((x) => x.via === 'stage');
  if (
    stages.some(
      (x) => x.controllers.length && x.operations <= 1 && x.gaps.length === 0 && x.branches === 0 && !x.loops,
    )
  )
    agent = true;
  if (!start || !regions.length || [...diagnostics].some((x) => x.includes('40000'))) {
    critical = true;
    gaps.add('主路径缺失或遍历中断');
  }
  const hasWork = !!(localSteps || resourceWork || other || (pipeline && calls.length));
  if (!resourceWork && !other && !pipeline && calls.length) {
    critical = true;
    gaps.add('转发链没有可确认的业务操作');
  }
  let kind = 'unknown';
  if (hasWork && !critical) {
    if (pipeline && agent) kind = 'mixed';
    else if (pipeline) kind = other || external || scheduled || calls.length ? 'pipelineLed' : 'purePipeline';
    else if (
      scheduled ||
      (other && !resourceWork) ||
      (other && calls.length === 0 && localSteps === 1 && regions[0]?.actions === 0)
    )
      kind = resourceWork ? 'agentLed' : 'pureAgent';
    else if (resourceWork) kind = other || external || calls.length ? 'pipelineLed' : 'purePipeline';
  }
  if (!hasWork) gaps.add('没有找到有效业务步骤');
  if (issues.length && kind === 'purePipeline') {
    kind = 'unknown';
    gaps.add('选项或配置不完整');
  }
  const single =
    localSteps <= 1 &&
    !pipeline &&
    !scheduled &&
    hasWork &&
    kind !== 'unknown' &&
    !regions.some((x) => x.branches || x.loops) &&
    !samples.some((x) => x.targets.length > 1);
  const evidence = [
    ...new Map(
      [...controllers, ...samples].map((x) => [JSON.stringify([x.component, x.role, x.repeated]), x]),
    ).values(),
  ]
    .sort(
      (a, b) =>
        ['route', 'dispatch', 'forward', 'local'].indexOf(a.role) -
        ['route', 'dispatch', 'forward', 'local'].indexOf(b.role),
    )
    .slice(0, 12);
  const reason = {
    purePipeline: '只发现资源中的内置操作。',
    pipelineLed: '资源安排步骤，代码承担局部操作或转发。',
    mixed: '资源安排业务步骤，代码也参与选路或调度。',
    agentLed: '代码负责调度，调用了资源中的子任务、识别或动作。',
    pureAgent: '业务执行只见外部代码。入口检查、转发和通知不计为业务步骤。',
    unknown: [...gaps].slice(0, 2).join('；') || '证据不足。',
  }[kind];
  const key = evidence[0],
    first = regions.find((x) => x.examples.length && x.via !== 'subflow')?.examples[0];
  const explanation =
    reason +
    (first ? ' 资源 ' + first.from + ' → ' + first.to.slice(0, 2).join('、') + '。' : '') +
    (key
      ? ' ' +
        key.component +
        {
          route: ' 改写路线',
          dispatch: key.repeated ? ' 循环调用' : ' 调用业务操作',
          forward: ' 按参数转发',
          local: kind === 'pureAgent' ? ' 执行外部业务' : ' 提供局部能力',
        }[key.role] +
        '。'
      : '');
  return {
    kind,
    single,
    explanation,
    pipelineControl: pipeline,
    agentControl: agent,
    usesBuiltin: !!builtin,
    confidence:
      kind === 'unknown'
        ? 'unknown'
        : issues.length || diagnostics.size || regions.some((x) => x.gaps.length)
          ? 'partial'
          : 'supported',
    usesSubtask: calls.length > 0,
    guards: distinct(guards).slice(0, 8),
    recovery: recovery.slice(0, 8),
    gaps: [...gaps],
    regions,
    calls,
    evidence,
  };
}
export function summarizeFlows(tasks) {
  const counts = Object.fromEntries(Object.keys(labels).map((k) => [k, 0]));
  for (const t of tasks) counts[t.mainFlow.kind]++;
  const total = tasks.length,
    pipeline = counts.purePipeline + counts.pipelineLed,
    agent = counts.pureAgent + counts.agentLed;
  const sum = (k) => tasks.filter((t) => t.mainFlow[k]).length;
  return {
    counts,
    total,
    pipeline,
    agent,
    share: total ? pipeline / total : null,
    upper: total ? (pipeline + counts.unknown) / total : null,
    agentShare: total ? agent / total : null,
    single: sum('single'),
    partial: tasks.filter((t) => t.mainFlow.confidence === 'partial').length,
    pipelineControl: sum('pipelineControl'),
    usesBuiltin: sum('usesBuiltin'),
    usesSubtask: sum('usesSubtask'),
  };
}
