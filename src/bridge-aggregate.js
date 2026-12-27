import { definitions, labels } from './main-flow.js';

const byId = (a, b) => a - b;
const include = (set, values) => {
  for (const value of values) set.add(value);
};

// Preserve complete, independent records (including the order of targets
// within a record). Combining edges by source would invent new branches.
function observations() {
  const rows = new Map();
  return {
    add(ids, values) {
      for (const value of values) {
        const key = JSON.stringify(value);
        if (!rows.has(key)) rows.set(key, { ...value, profileIds: new Set() });
        include(rows.get(key).profileIds, ids);
      }
    },
    list() {
      return [...rows.values()]
        .map((row) => ({ ...row, profileIds: [...row.profileIds].sort(byId) }))
        .sort((a, b) => a.profileIds[0] - b.profileIds[0]);
    },
  };
}

const consensus = (values, fallback = 'unknown') => {
  const [first] = values;
  return values.every((value) => value === first) ? first : fallback;
};

function mergeDecision(decisions) {
  if (decisions.length === 1) return decisions[0];
  const owner = consensus(decisions.map((d) => d.owner));
  return {
    owner,
    node: consensus(
      decisions.map((d) => d.node),
      null,
    ),
    next: [],
    components: [],
    explanation:
      owner === 'unknown' ? '不同配置的入口决策无法统一判定。' : '各配置的入口归属一致，具体选路见各配置。',
    variants: decisions,
  };
}

function mergeFlow(flows, evidence, guards, gaps) {
  const kinds = [...new Set(flows.map((f) => f.kind))];
  let kind = consensus(kinds);
  if (kinds.length > 1) {
    if (kinds.every((k) => k === 'purePipeline' || k === 'pipelineLed')) kind = 'pipelineLed';
    else if (kinds.every((k) => k === 'pureAgent' || k === 'agentLed')) kind = 'agentLed';
  }
  let explanation = consensus(
    flows.map((f) => f.explanation),
    definitions[kind],
  );
  if (kinds.length > 1) {
    explanation =
      '不同配置分别判为' + kinds.map((k) => labels[k]).join('、') + '，汇总为' + labels[kind] + '。';
    if (kind === 'unknown') gaps.add('各配置的主流程归属无法统一判定');
  }
  return {
    kind,
    single: flows.every((f) => f.single),
    explanation,
    pipelineControl: flows.some((f) => f.pipelineControl),
    agentControl: flows.some((f) => f.agentControl),
    usesBuiltin: flows.some((f) => f.usesBuiltin),
    confidence:
      kind === 'unknown'
        ? 'unknown'
        : flows.some((f) => f.confidence === 'partial')
          ? 'partial'
          : 'supported',
    usesSubtask: flows.some((f) => f.usesSubtask),
    guards: [...guards],
    gaps: [...gaps],
    ...Object.fromEntries(Object.entries(evidence).map(([key, rows]) => [key, rows.list()])),
  };
}

// A PI task gets one vote even if many profiles make it available. Count
// capabilities by their original trace keys, never by adding profile totals.
export function createTaskAggregate(name, entry) {
  const ids = new Set(),
    builtin = new Set(),
    external = new Set(),
    direct = new Set(),
    baseline = new Set(),
    reached = new Set(),
    targets = new Set(),
    agents = new Set(),
    jumpKeys = new Set(),
    diagnostics = new Set(),
    issues = new Set(),
    guards = new Set(),
    gaps = new Set();
  const variants = observations(),
    decisions = observations(),
    jumps = observations(),
    bindings = observations(),
    flowEvidence = {
      regions: observations(),
      calls: observations(),
      evidence: observations(),
      recovery: observations(),
    };
  const flows = [];
  let hasBase = false;
  return {
    add(profileIds, task, raw) {
      include(ids, profileIds);
      include(builtin, raw.builtin);
      include(external, raw.external);
      include(direct, raw.direct);
      include(baseline, raw.baseline);
      hasBase ||= task.baseReachable !== null;
      include(reached, task.reachableNames);
      include(targets, task.callbackTargets);
      include(agents, task.agentEvidence);
      include(diagnostics, task.diagnostics);
      include(issues, task.profileIssues);
      const { classification, firstDecision, mainFlow, builtinShare, callback } = task;
      variants.add(profileIds, [
        { kind: mainFlow.kind, classification, firstDecision: firstDecision.owner, builtinShare, callback },
      ]);
      decisions.add(profileIds, [firstDecision]);
      for (const jump of raw.pipelineEvidence) jumpKeys.add(JSON.stringify(jump));
      jumps.add(profileIds, task.pipelineEvidence);
      bindings.add(profileIds, task.relationships);
      for (const [key, rows] of Object.entries(flowEvidence)) rows.add(profileIds, mainFlow[key]);
      include(guards, mainFlow.guards);
      include(gaps, mainFlow.gaps);
      const { regions, calls, evidence, recovery, ...summary } = mainFlow;
      flows.push(summary);
    },
    finish() {
      const results = variants.list();
      const additionalNames = [...reached].filter((id) => !baseline.has(id));
      const partial = !!(diagnostics.size || issues.size);
      const total = builtin.size + external.size + direct.size;
      return {
        name,
        entry,
        profileIds: [...ids].sort(byId),
        variants: results,
        classification: consensus(results.map((v) => v.classification)),
        firstDecision: mergeDecision(decisions.list()),
        mainFlow: mergeFlow(flows, flowEvidence, guards, gaps),
        callback: targets.size ? 'confirmed' : partial ? 'unresolved' : 'none',
        callbackModes: {},
        callbackTargets: [...targets],
        pipelineEvidence: jumps.list(),
        pipelineDecisions: jumpKeys.size,
        agentEvidence: [...agents],
        builtin: builtin.size,
        custom: external.size,
        direct: direct.size,
        builtinShare: total ? builtin.size / total : null,
        partial,
        reachableNames: [...reached],
        additionalNames,
        additionalCount: additionalNames.length,
        baseReachable: hasBase ? baseline.size : null,
        relationships: bindings.list(),
        diagnostics: [...diagnostics],
        profileIssues: [...issues],
      };
    },
  };
}
