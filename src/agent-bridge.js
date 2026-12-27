import { applyOverride, describe, typeOf, candidates } from './graph.js';
// Project custom components may call the Pipeline API back through their Agent
// context. Resolvers are produced by language front ends and only summarize
// syntax; this module connects those summaries to statically known Pipeline nodes.
import { mainFlow, summarizeFlows } from './main-flow.js';
import { entryDecision } from './entry.js';
import { createTaskAggregate } from './bridge-aggregate.js';
const object = (value) => value != null && typeof value === 'object' && !Array.isArray(value);
const list = (value) => (value == null ? [] : Array.isArray(value) ? value : [value]);
const opType = typeOf;
const paramsOf = (value) => (object(value) && object(value.param) ? value.param : object(value) ? value : {});

function customFields(node) {
  const result = [];
  const action = node.action;
  if (opType(action) === 'custom') {
    const p = paramsOf(action);
    const name = p.custom_action ?? node.custom_action;
    result.push({
      kind: 'action',
      name,
      params: p.custom_action_param ?? p.param ?? node.custom_action_param ?? {},
    });
  }
  const pending = [node];
  while (pending.length) {
    const part = pending.pop();
    if (typeof part === 'string' || !object(part)) continue;
    if (opType(part.recognition) === 'custom') {
      const p = paramsOf(part.recognition);
      const name = p.custom_recognition ?? part.custom_recognition;
      result.push({
        kind: 'recognition',
        name,
        params: p.custom_recognition_param ?? p.param ?? part.custom_recognition_param ?? {},
      });
    }
    const recognition = part.recognition;
    const type = opType(recognition);
    if (['and', 'or'].includes(type)) {
      const p = paramsOf(recognition);
      for (const child of list((object(recognition) ? p : part)[type === 'and' ? 'all_of' : 'any_of']))
        pending.push(child);
    }
  }
  return result;
}

const calls = new Set(['task', 'postTask', 'recognition', 'action']);
const ratio = (n, d) => (d ? n / d : null);
const measure = (resolved, total) => ({ resolved, total, rate: ratio(resolved, total) });
const valid = (v) => typeof v === 'string' && v.length > 0;
const own = (obj, k) => (Object.hasOwn(obj, k) ? obj[k] : undefined);
const countResolved = (m) => measure([...m.values()].filter(Boolean).length, m.size);
const record = (m, k, ok) => m.set(k, ok && (m.get(k) ?? true));
function payload(p) {
  if (typeof p === 'string') {
    try {
      return JSON.parse(p);
    } catch {
      return p;
    }
  }
  return p;
}
const graphKeys = new Set([
  'action',
  'recognition',
  'enable',
  'enabled',
  'max_hit',
  'next',
  'interrupt',
  'on_error',
  'anchor',
  'inverse',
  'roi',
  'roi_offset',
  'all_of',
  'any_of',
  'custom_action',
  'custom_recognition',
  'custom_action_param',
  'custom_recognition_param',
  'attach',
]);
function trace(entry, base, env) {
  const { nodes, definitions, registrations, registrationCoverage, dynamicSites, cache, names } = env;
  const defaults = entry.override ?? entry.pipeline_override ?? {};
  const resolved = new Map();
  const raw = (id) => {
    if (!own(defaults, id)) return own(nodes, id);
    if (!resolved.has(id)) resolved.set(id, applyOverride(own(nodes, id), defaults[id]));
    return resolved.get(id);
  };
  const diagnostics = new Set(),
    visits = new Set(),
    reached = new Set(),
    builtin = new Set(),
    external = new Set(),
    direct = new Set();
  const anchors = new Map(),
    waiters = new Map(),
    relations = new Map(),
    callbacks = new Set(),
    flow = new Map(),
    work = new Set();
  const scopes = new Map(),
    queue = [],
    seen = new Set(),
    reasons = new Set();
  const issues = entry.profileIssues ?? [];
  const baseline = new Set(base?.reachableNames ?? []);
  const addIssue = (message) => diagnostics.add(message);
  function scoped(previous, patch) {
    if (!object(patch)) return previous;
    const changes = new Map(previous?.changes);
    for (const [id, delta] of Object.entries(patch)) {
      if (!object(delta) || id.startsWith('$')) continue;
      const fields = Object.fromEntries(
        Object.entries(delta).filter(([k, v]) => graphKeys.has(k) && v !== undefined),
      );
      if (!Object.keys(fields).length && raw(id)) continue;
      const before = changes.get(id) ?? raw(id);
      const after = applyOverride(before, fields);
      if (JSON.stringify(after) === JSON.stringify(raw(id))) changes.delete(id);
      else changes.set(id, after);
    }
    const key = JSON.stringify([...changes].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
    if (scopes.has(key)) return scopes.get(key);
    if (scopes.size >= 64) {
      addIssue('覆盖组合超出 64 个，已停止扩展该分支');
      return null;
    }
    const scope = { id: scopes.size, changes, descriptions: new Map() };
    scopes.set(key, scope);
    return scope;
  }
  const initial = scoped(null, {});
  const get = (s, id) => s.changes.get(id) ?? raw(id);
  const info = (s, id) => {
    if (!s.descriptions.has(id)) {
      const node = get(s, id);
      s.descriptions.set(id, node ? describe(id, node) : null);
    }
    return s.descriptions.get(id);
  };
  // A node reached with a different override or API mode has a different continuation.
  const states = new Map();
  function enqueue(s, id, mode = 'task') {
    if (!s) return;
    if (!valid(id)) {
      addIssue('无效节点名');
      return;
    }
    const key = JSON.stringify([s.id, mode, id]);
    if (seen.has(key)) return states.get(key);
    if (seen.size >= 40000) {
      addIssue('超过 40000 个遍历状态');
      return;
    }
    seen.add(key);
    const state = { id, mode, scope: s.id, edges: new Map(), bindings: new Map(), refs: [] };
    states.set(key, state);
    queue.push([s, id, mode, state]);
    return state;
  }
  function connect(s, from, to, declarative, follow = true, parent, channel, jumpBack = false) {
    if (!valid(to)) {
      addIssue('无效跳转目标 ' + from);
      return;
    }
    if (follow) {
      const child = enqueue(s, to);
      if (parent && child && info(s, to)?.enabled !== false) {
        if (jumpBack && channel === 'next' && declarative) (parent.returns ??= new Set()).add(child);
        const existing = parent.edges.get(child);
        if (!existing || channel === 'next') parent.edges.set(child, { channel, declarative });
        if (channel !== 'next') (parent.recovery ??= []).push({ from, to, via: channel });
      }
    }
    if (!declarative || !raw(from) || !raw(to) || !info(s, to)?.enabled) return;
    if (!flow.has(from)) flow.set(from, new Set());
    flow.get(from).add(to);
  }
  function assign(key, value) {
    if (!valid(key) || !valid(value)) return;
    if (!anchors.has(key)) anchors.set(key, new Set());
    const values = anchors.get(key);
    if (values.has(value)) return;
    values.add(value);
    for (const [s, from, d, parent, channel, jumpBack] of waiters.get(key) ?? [])
      connect(s, from, value, d, true, parent, channel, jumpBack);
  }
  function outgoing(s, id, parent) {
    if (!s) return;
    const desc = info(s, id);
    if (!desc) return;
    const original = raw(id);
    const declared =
      !!original &&
      ['next', 'on_error', 'interrupt'].every(
        (k) => JSON.stringify(original[k]) === JSON.stringify(get(s, id)[k]),
      );
    for (const [key, to] of desc.assignments) assign(key, to);
    const channels = ['next', 'on_error', 'interrupt'].filter((k) => get(s, id)[k] != null);
    for (const [index, group] of desc.groups.entries())
      for (const edge of candidates({ ...desc, groups: [group] }, (k) => info(s, k))) {
        const channel = channels[index];
        if (!edge.anchor) {
          connect(s, id, edge.name, declared, true, parent, channel, edge.jumpBack);
          continue;
        }
        if (!waiters.has(edge.name)) waiters.set(edge.name, []);
        waiters.get(edge.name).push([s, id, declared, parent, channel, edge.jumpBack]);
        for (const to of anchors.get(edge.name) ?? [])
          connect(s, id, to, declared, true, parent, channel, edge.jumpBack);
      }
  }
  function resolveCustom(s, id, custom, parent) {
    const { kind } = custom;
    const name = valid(custom.name) ? custom.name : null;
    const key = kind + '\0' + name;
    const matches = name ? (registrations.get(key) ?? []) : [];
    const reg = matches.length === 1 ? matches[0] : null;
    const bound = !!reg && reg.bound !== false;
    record(registrationCoverage, key, bound);
    const relKey = JSON.stringify([id, kind, name]);
    if (!relations.has(relKey))
      relations.set(relKey, {
        pipelineNode: id,
        kind,
        name: name ?? null,
        sources: [...(definitions.get(id) ?? []), ...(entry.overrideSources?.[id] ?? [])],
        registration: reg ? { file: reg.file, line: reg.line } : null,
        bound,
        effects: [],
        control: false,
        transparent: true,
      });
    const rel = relations.get(relKey);
    const keyAt = JSON.stringify([s.id, relKey]);
    const binding = {
      name,
      kind,
      bound,
      registration: rel.registration,
      effects: [],
      file: rel.sources.at(-1),
    };
    parent.bindings.set(keyAt, binding);
    if (!bound) {
      rel.transparent = false;
      external.add(id + '\0' + kind);
      addIssue(
        (matches.length > 1 ? 'Custom 注册不唯一 ' : reg ? '未定位实现 ' : '未找到 Custom 注册 ') +
          (name ?? id),
      );
      return [s];
    }
    const node = get(s, id);
    const cacheKey = JSON.stringify([key, id, custom.params, node.attach, entry.entry]);
    let result = cache.get(cacheKey);
    if (!result) {
      try {
        result = reg.resolve(payload(custom.params), {
          node: id,
          entry: entry.entry,
          attach: node.attach,
          names,
        });
      } catch {
        result = { effects: [], incomplete: true };
      }
      cache.set(cacheKey, result);
    }
    Object.assign(binding, {
      control: !!result.control,
      transparent: !!result.transparent,
      incomplete: !!result.incomplete,
    });
    rel.control ||= !!result.control;
    rel.transparent &&= !!result.transparent;
    if (!rel.transparent) external.add(id + '\0' + kind);
    if (result.control) reasons.add(name);
    if (result.incomplete) {
      rel.incomplete = true;
      addIssue('Agent 调用分析不完整 ' + name);
    }
    let contexts = [s];
    const sequence = new Set();
    for (const effect of result.effects ?? []) {
      let { op, target, override, next } = effect;
      if (typeof override === 'string') override = payload(override);
      const file = effect.file ?? reg.file,
        line = effect.line ?? reg.line;
      const pos = file + ':' + line;
      const e = {
        op,
        target: valid(target) ? target : null,
        file,
        line,
        origin: effect.origin ?? 'code',
        conditional: !!effect.conditional,
        dynamic: !!effect.dynamic,
      };
      const links = [];
      if (effect.repeated) e.repeated = true;
      if (effect.decision) e.decision = true;
      if (effect.routeCandidates) e.routeCandidates = effect.routeCandidates.filter((n) => raw(n));
      if (effect.possibleTargets) e.possibleTargets = effect.possibleTargets.filter((x) => raw(x));
      if (
        op === 'notify' &&
        target &&
        raw(target) &&
        (info(s, target)?.actionBuiltin || info(s, target)?.actionCustom) &&
        override?.[target]?.action === undefined
      )
        op = e.op = 'action';
      if (op === 'notify') e.status = 'notification';
      else if (op === 'controller' || op === 'directAction' || op === 'directRecognition') {
        e.status = 'direct';
        direct.add(pos + '\0' + op);
      } else if (op === 'anchor') {
        e.status = valid(target) && valid(next?.[0]) ? 'mutation' : 'unresolved';
        if (e.status === 'mutation') {
          e.next = next;
          e.changesRoute = true;
          assign(target, next[0]);
          reasons.add(name);
        }
      } else if (op === 'override' || op === 'next') {
        if (op === 'next' && valid(target) && Array.isArray(next)) {
          e.next = next;
          override = { [target]: { next } };
        }
        e.status = object(override) ? 'mutation' : 'unresolved';
        if (object(override)) {
          e.affected = Object.keys(override);
          const gates = Object.entries(override).filter(
            ([k, v]) =>
              raw(k) &&
              (typeof v?.enabled === 'boolean' || typeof v?.enable === 'boolean' || v?.max_hit === 0),
          );
          if (gates.length) e.gates = gates.map(([k]) => k);
          if (
            Object.values(override).some(
              (v) => v?.next !== undefined || v?.on_error !== undefined || v?.interrupt !== undefined,
            )
          ) {
            e.changesRoute = true;
            reasons.add(name);
          }
          const changed = contexts.map((x) => scoped(x, override)).filter(Boolean);
          contexts = [...new Set(effect.conditional ? [...contexts, ...changed] : changed)];
        }
      } else if (calls.has(op)) {
        e.status = 'unresolved';
        const runMode = op === 'postTask' ? 'task' : op;
        if (valid(target)) {
          for (const context of contexts) {
            const child = scoped(context, override);
            if (!child) continue;
            const desc = info(child, target);
            if (!desc) continue;
            if (runMode === 'task' && !desc.enabled) {
              e.status = 'disabled';
              continue;
            }
            const injected = own(override ?? {}, target);
            const temporary = !raw(target);
            const routed = runMode === 'task' && injected?.next !== undefined;
            if (routed) {
              e.candidates = list(injected.next)
                .map((x) => (typeof x === 'string' ? x : x?.name))
                .filter(valid);
              e.accepted = candidates(desc, (x) => info(child, x))
                .filter((x) => !x.anchor && raw(x.name))
                .map((x) => x.name);
              if (e.accepted.length) {
                for (const to of e.accepted) callbacks.add(to);
                if (e.origin === 'param' && e.accepted.length > 1) rel.candidateChoice = e.accepted;
              }
            }
            const emptyOperation =
              runMode === 'recognition'
                ? !desc.reco.builtin && !desc.reco.custom && !desc.reco.unknown && !desc.reco.refs.length
                : runMode === 'action'
                  ? !desc.actionBuiltin && !desc.actionCustom && !desc.actionUnknown
                  : !desc.groups.some((g) => g.length) &&
                    !desc.reco.refs.length &&
                    !desc.reco.builtin &&
                    !desc.reco.custom &&
                    !desc.reco.unknown &&
                    !desc.actionBuiltin &&
                    !desc.actionCustom &&
                    !desc.actionUnknown;
            if (!temporary && emptyOperation) {
              e.status = get(child, target).focus ? 'notification' : 'empty';
            } else if (!temporary) {
              callbacks.add(target);
              if (e.origin === 'param' && runMode === 'task') sequence.add(target);
              e.status = 'resolved';
            } else e.status = e.accepted?.length ? 'routed' : 'temporary';
            const destination = enqueue(child, target, runMode);
            if (destination) links.push(destination);
          }
        }
        if (e.dynamic && e.status !== 'notification')
          record(dynamicSites, JSON.stringify([file, line, op]), e.status !== 'unresolved');
      } else e.status = 'unresolved';
      if (e.status === 'resolved' || e.status === 'routed') {
        const targetId = e.status === 'routed' ? e.accepted?.[0] : e.target;
        e.targetFile = definitions.get(targetId)?.at(-1) ?? entry.overrideSources?.[targetId]?.at(-1) ?? null;
      }
      if (e.status === 'unresolved')
        addIssue((target ? '未解析 ' + target : '动态调用未解析') + ' · ' + pos + ' ' + op);
      binding.effects.push({ e, links });
      const signature = JSON.stringify([relKey, e]);
      if (!visits.has(signature)) {
        rel.effects.push(e);
        visits.add(signature);
      }
    }
    if (sequence.size > 1) {
      rel.sequence = [...sequence];
      if (result.transparent) {
        const ordered = [...sequence];
        for (let i = 1; i < ordered.length; i++) connect(s, ordered[i - 1], ordered[i], true, false);
      }
    }
    return contexts;
  }
  const startState = enqueue(initial, entry.entry);
  for (let i = 0; i < queue.length; i++) {
    const [s, id, mode, state] = queue[i],
      node = get(s, id),
      d = info(s, id);
    if (!node) {
      addIssue('未找到节点 ' + id);
      continue;
    }
    if (mode === 'task' && !d.enabled) continue;
    state.desc = d;
    state.actionType = typeOf(node.action);
    state.file = entry.overrideSources?.[id]?.at(-1) ?? definitions.get(id)?.at(-1);
    const declared = raw(id);
    if (declared) reached.add(id);
    const reco = mode !== 'action',
      action = mode !== 'recognition';
    if (reco) {
      if (d.reco.unknown) addIssue('未知识别类型 ' + id);
      for (const ref of d.reco.refs) state.refs.push(enqueue(s, ref, 'recognition'));
    }
    if (action && d.actionUnknown) addIssue('未知动作类型 ' + id);
    if (
      mode === 'task' &&
      declared &&
      (d.reco.builtin || d.reco.custom || d.reco.refs.length || d.actionBuiltin || d.actionCustom)
    )
      work.add(id);
    for (const [kind, yes] of [
      ['recognition', reco && d.reco.builtin],
      ['action', action && d.actionBuiltin],
    ]) {
      if (!yes) continue;
      if (declared && typeOf(node[kind]) === typeOf(declared[kind])) builtin.add(id + '\0' + kind);
      else direct.add(id + '\0' + kind);
    }
    if (action && d.actionCustom && typeOf(node.action) !== 'custom') external.add(id + '\0action');
    let scopesAfter = [s];
    for (const c of customFields(node).reverse()) {
      if (c.kind === 'action' ? !action : !reco) continue;
      scopesAfter = [...new Set(scopesAfter.flatMap((x) => resolveCustom(x, id, c, state)))];
    }
    if (mode === 'task') for (const x of scopesAfter) outgoing(x, id, state);
  }
  for (const key of waiters.keys())
    if (!anchors.has(key)) {
      for (const [, , , state, channel] of waiters.get(key))
        if (channel === 'next') state.missingAnchor = true;
      addIssue('未解析锚点 ' + key);
    }
  // Propagate productive destinations backwards through pure jumps. Empty chains
  // and disconnected, code-scheduled individual actions do not establish flow.
  const parents = new Map(),
    productive = new Set(work),
    todo = [...work];
  for (const [a, edges] of flow)
    for (const b of edges) {
      if (!parents.has(b)) parents.set(b, []);
      parents.get(b).push(a);
    }
  for (let i = 0; i < todo.length; i++)
    for (const parent of parents.get(todo[i]) ?? []) {
      if (!productive.has(parent)) {
        todo.push(parent);
        productive.add(parent);
      }
    }
  const pipelineEvidence = [];
  for (const [id, edges] of flow) {
    const targets = [...edges].filter((x) => productive.has(x));
    if (targets.length > 1 || (work.has(id) && targets.length))
      pipelineEvidence.push({ from: id, to: targets });
  }
  const choices = [...relations.values()]
    .filter((r) => r.candidateChoice)
    .map((r) => ({ from: r.pipelineNode, to: r.candidateChoice, via: 'parameter' }));
  pipelineEvidence.push(...choices);
  const agentEvidence = [...reasons],
    p = pipelineEvidence.length > 0,
    a = agentEvidence.length > 0;
  const partial = !!(diagnostics.size || issues.length);
  const b = builtin.size,
    c = external.size + direct.size;
  const classification =
    p && a ? 'joint' : partial ? 'unknown' : p ? 'pipeline' : a ? 'agent' : b + c ? 'single' : 'unknown';
  const decisions = new Map(pipelineEvidence.map((e) => [e.from, e]));
  const firstDecision = entryDecision(
    entry.entry,
    decisions,
    flow,
    productive,
    work,
    relations.values(),
    (id) => info(initial, id),
  );
  const additionalNames = [...reached].filter((x) => !baseline.has(x));
  const task = {
    name: entry.name,
    entry: entry.entry,
    classification,
    firstDecision,
    mainFlow: mainFlow(startState, { issues, diagnostics, builtin: b, external: c }),
    callback: callbacks.size ? 'confirmed' : partial ? 'unresolved' : 'none',
    callbackModes: {},
    callbackTargets: [...callbacks],
    pipelineEvidence: pipelineEvidence.slice(0, 4),
    pipelineDecisions: pipelineEvidence.length,
    agentEvidence,
    builtin: b,
    custom: external.size,
    direct: direct.size,
    builtinShare: ratio(b, b + c),
    partial,
    reachableNames: [...reached],
    additionalNames,
    additionalCount: additionalNames.length,
    baseReachable: base?.reachable ?? null,
    relationships: [...relations.values()],
    diagnostics: [...diagnostics],
    profileIssues: issues,
  };
  env.aggregate?.addTask(entry.taskId, env.profileIds, task, {
    builtin,
    external,
    direct,
    baseline,
    pipelineEvidence,
  });
  return task;
}

// Keep resolver caches, registration lookup and graph traversal local to one
// configuration. Only observations made *after* tracing cross this boundary.
export function createBridgeAggregate() {
  const tasks = new Map(),
    registrations = new Set(),
    registrationCoverage = new Map(),
    dynamicSites = new Map();
  return {
    addTask(id, ids, task, evidence) {
      if (!Number.isInteger(id)) throw new Error('Missing PI task ID for ' + task.name);
      if (!tasks.has(id)) tasks.set(id, createTaskAggregate(task.name, task.entry));
      tasks.get(id).add(ids, task, evidence);
    },
    addCoverage(regs, coverage, sites) {
      for (const r of regs) registrations.add(JSON.stringify([r.kind, r.name, r.file, r.line]));
      for (const [key, ok] of coverage) record(registrationCoverage, key, ok);
      for (const [key, ok] of sites) record(dynamicSites, key, ok);
    },
    finish() {
      const rows = [...tasks.keys()].sort((a, b) => a - b).map((id) => tasks.get(id).finish());
      return summarizeBridge(rows, registrations.size, registrationCoverage, dynamicSites);
    },
  };
}

export function analyzeAgentBridge({
  nodes,
  entries,
  registrations = [],
  definitions = new Map(),
  baseGraph,
  aggregate,
  profileIds,
}) {
  const regMap = new Map(),
    registrationCoverage = new Map(),
    dynamicSites = new Map();
  for (const reg of registrations) {
    if (!reg.name || !reg.kind || typeof reg.resolve !== 'function') continue;
    const key = reg.kind + '\0' + reg.name;
    if (!regMap.has(key)) regMap.set(key, []);
    regMap.get(key).push(reg);
  }
  const env = {
    aggregate,
    profileIds,
    nodes,
    definitions,
    registrations: regMap,
    registrationCoverage,
    dynamicSites,
    cache: new Map(),
    names: new Set(Object.keys(nodes)),
  };
  const tasks = entries.map((e, i) => trace(e, baseGraph?.tasks?.[i], env));
  aggregate?.addCoverage(registrations, registrationCoverage, dynamicSites);
  return summarizeBridge(tasks, registrations.length, registrationCoverage, dynamicSites);
}

function summarizeBridge(tasks, registrationCount, registrationCoverage, dynamicSites) {
  const kinds = { pipeline: 0, joint: 0, agent: 0, single: 0, unknown: 0 };
  const firstDecisions = { ...kinds };
  const callbacks = { confirmed: 0, none: 0, unresolved: 0 };
  const total = tasks.length;
  for (const t of tasks) {
    kinds[t.classification]++;
    firstDecisions[t.firstDecision.owner]++;
    callbacks[t.callback]++;
  }
  const operationMix = { builtinOnly: 0, mixed: 0, externalOnly: 0, unknown: 0 };
  for (const t of tasks) {
    const external = t.custom + t.direct;
    t.operationMix = t.builtin
      ? external
        ? 'mixed'
        : t.partial
          ? 'unknown'
          : 'builtinOnly'
      : external
        ? 'externalOnly'
        : 'unknown';
    operationMix[t.operationMix]++;
  }
  const routeSites = new Map();
  for (const t of tasks) {
    const seen = new Set();
    for (const rel of t.relationships)
      for (const e of rel.effects) {
        if (['override', 'next', 'anchor'].includes(e.op))
          record(routeSites, JSON.stringify([e.file, e.line, e.op]), e.status === 'mutation');
        if (e.status !== 'resolved' && e.status !== 'routed') continue;
        // Distinct implementations may share a call site and target.
        if (t.profileIds) {
          const key = JSON.stringify([rel.pipelineNode, rel.kind, rel.name, e]);
          if (seen.has(key)) continue;
          seen.add(key);
        }
        const mode = e.op === 'postTask' ? 'task' : e.op;
        t.callbackModes[mode] = (t.callbackModes[mode] ?? 0) + 1;
      }
  }
  const scores = tasks.filter((t) => t.builtinShare !== null);
  const callbackModes = { task: 0, recognition: 0, action: 0 };
  for (const t of tasks)
    for (const mode of Object.keys(callbackModes)) if (t.callbackModes[mode]) callbackModes[mode]++;
  return {
    kinds,
    firstDecisions,
    mainFlows: summarizeFlows(tasks),
    operationMix,
    callbacks,
    callbackModes,
    total,
    independentShare: ratio(kinds.pipeline, total),
    participationShare: ratio(kinds.pipeline + kinds.joint, total),
    builtinShare: ratio(
      scores.reduce((sum, t) => sum + t.builtinShare, 0),
      scores.length,
    ),
    assessed: scores.length,
    partial: tasks.filter((t) => t.partial).length,
    coverage: {
      tasks: measure(total - kinds.unknown, total),
      registrations: countResolved(registrationCoverage),
      dynamicSites: countResolved(dynamicSites),
      mutationSites: countResolved(routeSites),
    },
    relationshipCount: tasks.reduce((sum, t) => sum + t.relationships.length, 0),
    registrations: registrationCount,
    tasks,
  };
}
