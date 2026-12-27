import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { basename, join, posix } from 'node:path';
import { parse, printParseErrorCode } from 'jsonc-parser';
import { analyzeGraph, applyOverride, createGraphAggregate } from './graph.js';
import { resolveTasks, mergeDefaults, applyDefaults, permitted, warnProfileIssues } from './profiles.js';
import { measureSources } from './sources.js';
import { parseFiles } from './parser.js';
import { createGoIndex } from './go.js';
import { createCppIndex } from './cpp.js';
import { createScriptIndex } from './scripts.js';
import { analyzeAgentBridge, createBridgeAggregate } from './agent-bridge.js';

const interfaces = ['interface.json', 'interface.jsonc', 'assets/interface.json', 'assets/interface.jsonc'];
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value : value == null ? [] : [value]);

function relative(dir, value) {
  if (typeof value !== 'string' || !value) throw new Error('Empty or invalid project path');
  const path = value.replaceAll('\\', '/').replace(/^\{PROJECT_DIR\}(?=\/|$)/, '.');
  const result = posix.join(dir, path);
  if (/^([a-z]:|\/)/i.test(path) || /^(\.\.\/|\.\.$)/.test(result) || result.includes('\0')) {
    throw new Error('Path outside project: ' + value);
  }
  return result.replace(/\/$/, '');
}

// Compile the inventory before resolving any user-controlled import. Only
// regular files in the inventory may be parsed. Never execute project code.
function inventory(root) {
  const files = [];
  const git = (...args) =>
    execFileSync('git', ['-C', root, ...args], {
      encoding: 'utf8',
      maxBuffer: 128 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trimEnd();
  let tracked = false;
  try {
    tracked = git('rev-parse', '--is-inside-work-tree') === 'true';
  } catch {
    /* archive */
  }
  if (tracked) {
    const safe = new Map([['.', true]]);
    function directory(path) {
      if (!safe.has(path)) {
        safe.set(
          path,
          directory(posix.dirname(path)) &&
            !!lstatSync(join(root, path), { throwIfNoEntry: false })?.isDirectory(),
        );
      }
      return safe.get(path);
    }
    for (const path of git('ls-files', '--cached', '-z', '--', '.').split('\0')) {
      if (!path || !directory(posix.dirname(path))) continue;
      const stat = lstatSync(join(root, path), { throwIfNoEntry: false });
      if (stat?.isFile()) files.push({ path, bytes: stat.size });
    }
  } else {
    function walk(dir) {
      for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
        const path = posix.join(dir, entry.name);
        if (entry.isDirectory() && !/^(\..*|node_modules|venv|__pycache__)$/i.test(entry.name)) {
          walk(path);
        } else if (entry.isFile()) {
          files.push({ path, bytes: lstatSync(join(root, path)).size });
        }
      }
    }
    walk('.');
  }
  return { files, tracked };
}

function readObject(root, names, path) {
  if (!names.has(path)) throw new Error('File not found in project inventory: ' + path);
  const content = readFileSync(join(root, path), 'utf8').replace(/^\uFEFF/, '');
  const errors = [];
  const result = parse(content, errors, { allowTrailingComma: true });
  if (errors.length) {
    const { offset, error } = errors[0];
    throw new Error(
      path + ':' + content.slice(0, offset).split('\n').length + ' ' + printParseErrorCode(error),
    );
  }
  if (!isObject(result)) throw new Error('Expected a JSON object in ' + path);
  return result;
}

function selectProfiles(pi, options) {
  const select = (items, name, label) => {
    if (!name) return items;
    const matches = items.filter((item) => item.name === name);
    if (!matches.length)
      throw new Error(
        'Unknown ' + label + ' "' + name + '". Choices: ' + items.map((x) => x.name).join(', '),
      );
    return matches;
  };
  const resources = select(list(pi.resource), options.resource, 'resource');
  const controllers = select(list(pi.controller), options.controller, 'controller');
  const profiles = [];
  for (const resource of resources.length ? resources : [{}]) {
    for (const controller of controllers.length ? controllers : [{}]) {
      if (permitted(resource.controller, controller.name)) profiles.push({ resource, controller });
    }
  }
  if (!profiles.length) throw new Error('No compatible resource and controller pair');
  return profiles;
}

function pipelineDirs(paths, dir) {
  return paths.map((path) => posix.join(relative(dir, path), 'pipeline'));
}

function loadNodes(files, roots, read, names) {
  const nodes = Object.create(null);
  const definitions = new Map();
  const loadedFiles = new Set();
  let defaults = {};
  const defaultFiles = [];
  for (const root of roots) {
    const seen = new Set();
    for (const ext of ['json', 'jsonc']) {
      const path = posix.join(posix.dirname(root), 'default_pipeline.' + ext);
      if (names.has(path)) {
        defaults = mergeDefaults(defaults, read(path));
        defaultFiles.push(path);
      }
    }
    for (const path of files) {
      if (root !== '.' && !path.startsWith(root + '/')) continue;
      loadedFiles.add(path);
      for (const [name, node] of Object.entries(read(path))) {
        if (name.startsWith('$')) continue;
        if (!isObject(node)) throw new Error('Invalid node ' + name + ' in ' + path);
        if (seen.has(name)) throw new Error('Duplicate node in one resource layer: ' + name + ' in ' + path);
        seen.add(name);
        nodes[name] = Object.hasOwn(nodes, name)
          ? applyOverride(nodes[name], node)
          : applyDefaults(node, defaults);
        if (!definitions.has(name)) definitions.set(name, []);
        definitions.get(name).push(path);
      }
    }
  }
  return { nodes, definitions, loadedFiles, defaultFiles };
}

function agentHost(controller) {
  if (/^Win32/i.test(controller.type)) return 'windows';
  if (/^MacOS/i.test(controller.type)) return 'darwin';
  if (/^Linux/i.test(controller.type)) return 'linux';
  return null;
}

function prepareProject(project, options) {
  const root = realpathSync(project);
  const { files, tracked } = inventory(root);
  const names = new Set(files.map((file) => file.path));
  const objects = new Map();
  const read = (path) => {
    if (!objects.has(path)) objects.set(path, readObject(root, names, path));
    return objects.get(path);
  };
  const warnings = [];
  const interfacePath = options.interface
    ? relative('.', options.interface)
    : interfaces.find((path) => names.has(path));
  const pi = interfacePath ? read(interfacePath) : {};
  const dir = interfacePath ? posix.dirname(interfacePath) : '.';
  const pairs = selectProfiles(pi, options);
  const bases = pipelineDirs(
    list(pi.resource).flatMap((r) => list(r.path)),
    dir,
  );
  const overlays = pipelineDirs(
    list(pi.controller).flatMap((c) => list(c.attach_resource_path)),
    dir,
  );
  const sources = measureSources(files, { ...options, resourceDirs: [...bases, ...overlays] });
  if (!sources.pipelineFiles.length && !interfacePath) {
    throw new Error(
      'No Pipeline files or interface found. Check the project root, tracked files or --interface / --pipeline-root.',
    );
  }
  const explicit = options.pipelineRoots?.map((path) => relative('.', path));
  const discovered = new Set();
  if (!explicit && !bases.length) {
    for (const path of sources.pipelineFiles) {
      const root = path.match(/^(.*?\bpipeline)\//i)?.[1] ?? posix.dirname(path);
      if (!overlays.includes(root)) discovered.add(root);
    }
  }
  const profiles = pairs.flatMap(({ resource, controller }) => {
    const pair = { resource, controller, host: agentHost(controller) };
    if (explicit) return [{ ...pair, layers: explicit }];
    const extra = pipelineDirs(list(controller.attach_resource_path), dir);
    // An attachment is never a base resource for another controller.
    if (discovered.size > 1)
      return [...discovered].map((inferredRoot) => ({
        ...pair,
        inferredRoot,
        layers: [inferredRoot, ...extra],
      }));
    return [{ ...pair, layers: [...pipelineDirs(list(resource.path), dir), ...discovered, ...extra] }];
  });
  if (profiles.some((p) => p.inferredRoot))
    warnings.push('没有资源加载顺序，已分别分析各 Pipeline 目录。可按顺序指定 --pipeline-root 叠加。');
  const fragments = interfacePath
    ? [
        { path: interfacePath, data: pi },
        ...list(pi.import).map((item) => {
          const path = relative(dir, item);
          return { path, data: read(path) };
        }),
      ]
    : [];
  const profile = {
    interface: interfacePath ?? null,
    filters: { resource: options.resource || null, controller: options.controller || null },
    combinations: profiles.map(({ resource, controller, layers, inferredRoot }) => ({
      resource: resource.name ?? null,
      controller: controller.name ?? null,
      ...(inferredRoot && { inferredRoot }),
      layers,
    })),
    inventory: tracked ? 'git' : 'directory',
  };
  return { root, pi, profile, profiles, fragments, sources, warnings, read, names };
}

// Identical files alone do not imply identical profiles. A different controller
// can change the active declarations, option values and Go build constraints.
function resolveGroups(input, ids, stack, withAgents) {
  const { pi, fragments, profiles, profile } = input;
  const groups = new Map();
  for (const id of ids) {
    const { resource, controller, host } = profiles[id];
    const { entries, totalTasks } = resolveTasks({
      pi,
      fragments,
      resource,
      controller,
      nodes: stack.nodes,
    });
    profile.totalTasks = totalTasks;
    const combo = profile.combinations[id];
    combo.loadedFiles = stack.loadedFiles.size;
    combo.defaultFiles = stack.defaultFiles;
    combo.taskCount = entries.length;
    if (withAgents) combo.agentHost = host;
    const key = ids.length === 1 ? '' : JSON.stringify([withAgents && host, entries]);
    if (!groups.has(key)) groups.set(key, { entries, host, profileIds: [] });
    groups.get(key).profileIds.push(id);
  }
  return groups.values();
}

function analyzeProject(input, agents) {
  const { root, pi, profile, profiles, sources, warnings, read, names } = input;
  const { combinations } = profile;
  const multiple = profiles.length > 1;
  const graphAggregate = multiple ? createGraphAggregate() : null;
  const bridgeAggregate = multiple && agents ? createBridgeAggregate() : null;
  const loaded = new Set();
  const metadata = [];
  const unresolved = new Set();
  let graph, agentBridge;

  // Process one ordered stack at a time so mutually exclusive nodes never mix.
  const stacks = Map.groupBy(profiles.keys(), (i) => JSON.stringify(profiles[i].layers));
  for (const ids of stacks.values()) {
    const stack = loadNodes(sources.pipelineFiles, profiles[ids[0]].layers, read, names);
    const { nodes, definitions } = stack;
    for (const path of stack.loadedFiles) loaded.add(path);
    for (const { entries, host, profileIds } of resolveGroups(input, ids, stack, !!agents)) {
      graph = analyzeGraph(nodes, entries, graphAggregate);
      for (const [i, entry] of entries.entries()) {
        const info = (metadata[entry.taskId] ??= { file: entry.path, profileIds: [] });
        info.profileIds.push(...profileIds);
        if (entry.profileIssues.length) unresolved.add(entry.taskId);
        for (const kind of ['builtin', 'custom']) {
          const example = graph.tasks[i][kind + 'Example'];
          if (example && !info[kind + 'Files']) {
            info[kind + 'Files'] = [
              ...(definitions.get(example) ?? []),
              ...(entry.overrideSources[example] ?? []),
            ];
          }
        }
      }
      if (agents) {
        agentBridge = analyzeAgentBridge({
          nodes,
          entries,
          definitions,
          baseGraph: graph,
          registrations: agents.byHost.get(host),
          aggregate: bridgeAggregate,
          profileIds,
        });
      }
    }
  }
  if (graphAggregate) graph = graphAggregate.finish();
  if (bridgeAggregate) agentBridge = bridgeAggregate.finish();
  for (const key of agents ? ['resource', 'controller', 'agentHost'] : ['resource', 'controller']) {
    const values = new Set(combinations.map((c) => c[key]));
    profile[key] = values.size === 1 ? combinations[0][key] : null;
  }
  // No single ordering describes mutually exclusive stacks. Preserve their
  // exact order in combinations and count shared files only once project-wide.
  profile.layers = stacks.size === 1 ? combinations[0].layers : [];
  profile.loadedFiles = loaded.size;
  profile.defaultFiles = [...new Set(combinations.flatMap((c) => c.defaultFiles))];
  const details = metadata.filter(Boolean);
  const kinds = { builtin: 0, mixed: 0, delegated: 0, unknown: 0 };
  for (const [index, task] of graph.tasks.entries()) {
    kinds[task.kind]++;
    task.builtinShare = task.kind === 'unknown' ? null : task.builtin / (task.builtin + task.custom);
    const info = details[index];
    task.file = info.file;
    task.builtinFiles = info.builtinFiles ?? [];
    task.customFiles = info.customFiles ?? [];
    if (multiple) task.profileIds = info.profileIds.sort((a, b) => a - b);
  }
  // A generated ten-thousand-node task and a one-node handoff each get one vote.
  const assessed = graph.tasks.length - kinds.unknown;
  const builtinShare = assessed
    ? graph.tasks.reduce((sum, task) => sum + (task.builtinShare ?? 0), 0) / assessed
    : null;
  warnProfileIssues(warnings, unresolved.size);
  const empty = combinations.filter((c) => !c.loadedFiles).length;
  if (empty) warnings.push(empty + ' 组配置未找到 Pipeline 文件，请检查构建步骤、资源目录与排除规则。');
  if (!graph.tasks.length) warnings.push('未找到可用任务入口，无法评估可达节点。');
  if (kinds.unknown) warnings.push(kinds.unknown + ' 个任务在资源图中证据不足或引用不完整，参见资源图明细。');
  if (!sources.agentFiles.length && (list(pi.agent).length || graph.customNodeCount > 0)) {
    sources.pipelineShare = null;
    warnings.push(
      '检测到 Agent 声明或外部调用，但未定位到 Agent 源码。请检查 --agent-root，源码占比暂不显示。',
    );
  }
  if (agents) {
    agentBridge.parse = agents.parse;
    const { partial, unsupported, skipped } = agents.parse;
    if (partial.length || unsupported.length || skipped.length)
      warnings.push(
        'Agent 语法树含错误的文件 ' +
          partial.length +
          ' 份，语言未支持 ' +
          unsupported.length +
          ' 份，跳过 ' +
          skipped.length +
          ' 份。详见 agentBridge.parse。',
      );
  }
  return {
    schemaVersion: 2,
    project: String(pi.name || basename(root)),
    profile,
    sources,
    graph,
    kinds,
    assessed,
    builtinShare,
    warnings,
    ...(agentBridge && { agentBridge }),
  };
}

export function inspectProject(project = '.', options = {}) {
  return analyzeProject(prepareProject(project, options));
}

// Keep the synchronous inventory/profile API available to library callers that
// only need Pipeline structure. The CLI and Action use this richer async path.
export async function inspectProjectWithAgents(project = '.', options = {}) {
  const input = prepareProject(project, options);
  function* agentFiles() {
    for (const path of input.sources.agentFiles) {
      yield { path, source: readFileSync(join(input.root, path), 'utf8') };
    }
  }
  const hosts = new Set(input.profiles.map((p) => p.host));
  const go = new Map([...hosts].map((host) => [host, createGoIndex(host)]));
  const cpp = createCppIndex();
  const scripts = createScriptIndex();
  const parse = await parseFiles(agentFiles(), (hit) => {
    if (hit.language === 'go') for (const index of go.values()) index.visit(hit);
    else if (hit.language === 'cpp') cpp.visit(hit);
    else scripts.visit(hit);
  });
  const common = [...cpp.finish(), ...scripts.finish()];
  const byHost = new Map([...go].map(([host, index]) => [host, [...index.finish(), ...common]]));
  return analyzeProject(input, { byHost, parse });
}
