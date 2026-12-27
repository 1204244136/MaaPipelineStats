// Pipeline v1 puts parameters on the node. V2 keeps them under { type, param }.
// Look only at protocol fields: a Custom payload can contain arbitrary JSON.
const recognizers = new Set([
  'templatematch',
  'featurematch',
  'colormatch',
  'ocr',
  'neuralnetworkclassify',
  'neuralnetworkdetect',
  'nnclassify',
  'nndetect',
]);
const actions = new Set([
  'click',
  'longpress',
  'swipe',
  'multiswipe',
  'touchdown',
  'touchmove',
  'touchup',
  'scroll',
  'key',
  'clickkey',
  'longpresskey',
  'keydown',
  'keyup',
  'inputtext',
  'startapp',
  'stopapp',
  'bindtarget',
  'screencap',
]);
const externalActions = new Set(['custom', 'command', 'shell']);
const controlActions = new Set(['default', 'donothing', 'stop', 'stoptask']);
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const list = (value) => (value == null ? [] : Array.isArray(value) ? value : [value]);

export function typeOf(field) {
  const type = object(field) ? field.type : field;
  return typeof type === 'string' ? type.toLowerCase() : type === undefined ? 'default' : '';
}

function recognition(node) {
  const result = { builtin: false, custom: false, unknown: false, refs: [] };
  const pending = [node];
  while (pending.length) {
    const part = pending.pop();
    if (typeof part === 'string') {
      result.refs.push(part);
      continue;
    }
    if (!object(part)) {
      result.unknown = true;
      continue;
    }
    const field = part.recognition;
    const type = typeOf(field);
    if (type === 'and' || type === 'or') {
      const params = object(field) ? (field.param ?? field) : part;
      const children = params[type === 'and' ? 'all_of' : 'any_of'];
      if (!Array.isArray(children) || !children.length) result.unknown = true;
      else for (const child of children) pending.push(child);
    } else if (type === 'custom') result.custom = true;
    else if (recognizers.has(type)) result.builtin = true;
    else if (type !== 'directhit' && type !== 'default') result.unknown = true;
  }
  return result;
}

function readEdge(value) {
  if (object(value))
    return { name: value.name, anchor: value.anchor === true, jumpBack: value.jump_back === true };
  if (typeof value !== 'string') return {};
  let anchor = false;
  const name = value.replace(/^(?:\[(?:JumpBack|Anchor)\])+/, (prefix) => {
    anchor = prefix.includes('[Anchor]');
    return '';
  });
  return { name, anchor, jumpBack: value.slice(0, value.length - name.length).includes('[JumpBack]') };
}

function alwaysHits(node) {
  const type = typeOf(node.recognition);
  if (type !== 'default' && type !== 'directhit') return false;
  if (node.inverse || (node.max_hit !== undefined && node.max_hit !== 0xffffffff)) return false;
  const params = node.recognition?.param ?? node.recognition;
  const empty = (value) => value == null || (Array.isArray(value) && value.length === 0);
  return [node.roi, node.roi_offset, params?.roi, params?.roi_offset].every(empty);
}

export function describe(name, node) {
  const reco = recognition(node);
  const action = typeOf(node.action);
  const assignments = object(node.anchor)
    ? Object.entries(node.anchor)
    : list(node.anchor).map((key) => [key, name]);
  return {
    reco,
    enabled: (node.enable ?? node.enabled) !== false && node.max_hit !== 0,
    alwaysHits: alwaysHits(node),
    actionBuiltin: actions.has(action),
    actionCustom: externalActions.has(action),
    actionUnknown: !actions.has(action) && !externalActions.has(action) && !controlActions.has(action),
    assignments,
    groups:
      action === 'stop' || action === 'stoptask'
        ? []
        : [node.next, node.on_error, node.interrupt]
            .filter((value) => value != null)
            .map((value) => list(value).map(readEdge)),
  };
}

// Preserve the operation and And/Or operands on partial overlays, including
// v1 fields patching v2 nodes and vice versa. This is a graph projection, not
// a general-purpose merger for opaque action or recognition parameters.
export function applyOverride(base, patch) {
  const merged = { ...base, ...patch };
  if (!base) return merged;
  for (const key of ['recognition', 'action']) {
    const field = patch[key];
    const old = base[key];
    const prevType = typeOf(old);
    const newType = typeOf(field);
    if (newType !== 'default' && newType !== prevType) continue;

    if (object(field)) {
      const oldParams = object(old) ? (old.param ?? old) : {};
      const param = { ...oldParams, ...(field.param ?? field) };
      const type = object(old) ? old.type : old;
      merged[key] = { type, param };
    } else if (newType === 'default') merged[key] = old;

    if (key !== 'recognition' || !['and', 'or'].includes(prevType)) continue;
    const operand = prevType === 'and' ? 'all_of' : 'any_of';
    const oldParams = object(old) ? (old.param ?? old) : base;
    const newParams = object(field) ? (field.param ?? field) : patch;
    const children = newParams[operand] ?? oldParams[operand];
    if (object(merged[key])) {
      const current = merged[key];
      merged[key] = { ...current, param: { ...(current.param ?? current), [operand]: children } };
    } else merged[operand] = children;
  }
  if (Object.hasOwn(patch, 'enabled') && !Object.hasOwn(patch, 'enable')) delete merged.enable;
  return merged;
}

// Matching stops at the first hit, even if its action later fails. Treat
// on_error independently. An anchor from another node can be unset at runtime,
// so only a binding on the source node itself can cut off later candidates.
export function candidates(node, lookup) {
  const edges = [];
  for (const group of node.groups) {
    for (let edge of group) {
      if (edge.anchor) {
        const binding = node.assignments.find(([key]) => key === edge.name);
        if (!binding) {
          edges.push(edge);
          continue;
        }
        if (!binding[1]) continue;
        edge = { ...edge, name: binding[1], anchor: false };
      }
      const target = lookup(edge.name);
      if (target && !target.enabled) continue;
      edges.push(edge);
      if (target?.alwaysHits) break;
    }
  }
  return edges;
}

function evidence() {
  return { reached: new Set(), builtin: new Set(), custom: new Set() };
}

function includeEvidence(union, seen) {
  for (const group of ['reached', 'builtin', 'custom']) {
    for (const id of seen[group]) union[group].add(id);
  }
}

function trace(task, lookup, union, aggregate) {
  const seen = evidence();
  const executed = new Map();
  const missing = new Set();
  const bindings = new Map();
  const requested = new Set();
  const pending = [[task.entry, false]];
  let unknown = false;

  // Fixed point over assignments and uses *in this task*. The order in which
  // the worklist discovers two possible paths must not change the result.
  while (pending.length) {
    const [id, recognitionOnly] = pending.pop();
    if (recognitionOnly ? seen.reached.has(id) : executed.has(id)) continue;
    const node = lookup(id);
    if (!node) {
      if (typeof id === 'string' && id) missing.add(id);
      else unknown = true;
      continue;
    }
    if (!recognitionOnly && !node.enabled) continue;
    if (!seen.reached.has(id)) {
      seen.reached.add(id);
      if (node.reco.builtin) seen.builtin.add(id);
      if (node.reco.custom) seen.custom.add(id);
      if (node.reco.unknown) unknown = true;
      // A named And/Or sub-recognition does not execute the target's action,
      // assignments or outgoing transitions.
      for (const ref of node.reco.refs) pending.push([ref, true]);
    }
    if (recognitionOnly) continue;
    const edges = candidates(node, lookup);
    executed.set(id, edges);
    if (node.actionBuiltin) seen.builtin.add(id);
    if (node.actionCustom) seen.custom.add(id);
    if (node.actionUnknown) unknown = true;

    for (const [key, target] of node.assignments) {
      if (!bindings.has(key)) bindings.set(key, new Set());
      const targets = bindings.get(key);
      if (target === '' || targets.has(target)) continue;
      targets.add(target);
      if (requested.has(key)) pending.push([target, false]);
    }
    for (const edge of edges) {
      if (!edge.anchor) pending.push([edge.name, false]);
      else if (!requested.has(edge.name)) {
        requested.add(edge.name);
        for (const target of bindings.get(edge.name) ?? []) pending.push([target, false]);
      }
    }
  }

  for (const key of requested) {
    if (!bindings.has(key)) missing.add('[Anchor]' + key);
  }
  let branches = 0;
  for (const [source, edges] of executed) {
    const targets = new Set();
    for (const edge of edges) {
      const names = edge.anchor ? (bindings.get(edge.name) ?? []) : [edge.name];
      for (const target of names) {
        if (executed.has(target)) targets.add(target);
      }
      if (targets.size > 1) {
        branches++;
        aggregate?.branches.add(source);
        break;
      }
    }
  }

  includeEvidence(union, seen);
  const result = taskSummary(task, seen, branches, missing, unknown);
  if (aggregate) {
    includeEvidence(aggregate.seen, seen);
    for (const id of missing) aggregate.missing.add(id);
    if (result.kind === 'unknown') aggregate.unknown = true;
  }
  return result;
}

function taskSummary({ name, entry }, seen, branches, missing, unknown) {
  const builtin = seen.builtin.size;
  const custom = seen.custom.size;
  let kind = 'unknown';
  if (!unknown && !missing.size) {
    if (builtin) kind = custom ? 'mixed' : 'builtin';
    else if (custom) kind = 'delegated';
  }
  return {
    name,
    entry,
    kind,
    reachableNames: [...seen.reached],
    reachable: seen.reached.size,
    builtin,
    custom,
    branches,
    missing: [...missing].sort(),
    builtinExample: seen.builtin.values().next().value ?? null,
    customExample: seen.custom.values().next().value ?? null,
  };
}

// Keep reachability and branch detection local to each profile. Only the
// resulting evidence can be combined, keyed by the PI declaration's position.
export function createGraphAggregate() {
  const names = new Set();
  const external = new Set();
  const tasks = new Map();
  return {
    addNodes(all, custom) {
      for (const id of all) names.add(id);
      for (const id of custom) external.add(id);
    },
    task({ taskId, name, entry }) {
      if (!Number.isInteger(taskId)) throw new Error('Missing PI task ID for ' + name);
      if (!tasks.has(taskId)) {
        tasks.set(taskId, {
          name,
          entry,
          seen: evidence(),
          branches: new Set(),
          missing: new Set(),
          unknown: false,
        });
      }
      return tasks.get(taskId);
    },
    finish() {
      const union = evidence();
      const rows = [...tasks.keys()]
        .sort((a, b) => a - b)
        .map((id) => {
          const t = tasks.get(id);
          includeEvidence(union, t.seen);
          return taskSummary(t, t.seen, t.branches.size, t.missing, t.unknown);
        });
      return graphSummary(names, external, union, rows);
    },
  };
}

/** Static potential reachability over the selected resource profile, not runtime coverage. */
export function analyzeGraph(nodes, entries, aggregate) {
  const graph = new Map();
  const names = new Set();
  const external = new Set();
  const union = evidence();

  function register(map, name, data) {
    if (!object(data) || name.startsWith('$')) return;
    const node = describe(name, data);
    names.add(name);
    if (node.reco.custom || node.actionCustom) external.add(name);
    map.set(name, node);
  }
  for (const [name, data] of Object.entries(nodes)) register(graph, name, data);
  const tasks = entries.map((task) => {
    const overrides = new Map();
    for (const [name, patch] of Object.entries(task.override ?? {})) {
      if (!object(patch)) continue;
      const base = Object.hasOwn(nodes, name) ? nodes[name] : undefined;
      register(overrides, name, applyOverride(base, patch));
    }
    return trace(task, (id) => overrides.get(id) ?? graph.get(id), union, aggregate?.task(task));
  });
  aggregate?.addNodes(names, external);
  return graphSummary(names, external, union, tasks);
}

function graphSummary(names, external, union, tasks) {
  let reachableBothCount = 0;
  for (const id of union.custom) if (union.builtin.has(id)) reachableBothCount++;
  return {
    nodeCount: names.size,
    customNodeCount: external.size,
    reachableNodeCount: union.reached.size,
    reachableBuiltinCount: union.builtin.size,
    reachableCustomCount: union.custom.size,
    reachableBothCount,
    tasks,
  };
}
