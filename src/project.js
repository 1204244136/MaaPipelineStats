import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { basename, join, posix } from 'node:path';
import { parse, printParseErrorCode } from 'jsonc-parser';
import { analyzeGraph, applyOverride } from './graph.js';
import { measureSources } from './sources.js';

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
        if (
          entry.isDirectory() &&
          !/^(\..*|node_modules|venv|__pycache__|target|install|build|dist|vendor)$/i.test(entry.name)
        ) {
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

function selectProfile(pi, options) {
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
  for (const resource of resources.length ? resources : [{}]) {
    for (const controller of controllers.length ? controllers : [{}]) {
      if (!controller.name || permits(resource.controller, controller.name)) return { resource, controller };
    }
  }
  throw new Error('No compatible resource and controller pair');
}

function permits(filter, name) {
  return !name || filter == null || list(filter).includes(name);
}

function pipelineDirs(paths, dir) {
  return paths.map((path) => posix.join(relative(dir, path), 'pipeline'));
}

function loadNodes(files, roots, read) {
  const nodes = Object.create(null);
  const definitions = new Map();
  let loadedFiles = 0;
  for (const root of roots) {
    const seen = new Set();
    for (const path of files) {
      if (root !== '.' && !path.startsWith(root + '/')) continue;
      loadedFiles++;
      for (const [name, node] of Object.entries(read(path))) {
        if (name.startsWith('$')) continue;
        if (!isObject(node)) throw new Error('Invalid node ' + name + ' in ' + path);
        if (seen.has(name)) throw new Error('Duplicate node in one resource layer: ' + name + ' in ' + path);
        seen.add(name);
        nodes[name] = applyOverride(nodes[name], node);
        if (!definitions.has(name)) definitions.set(name, []);
        definitions.get(name).push(path);
      }
    }
  }
  return { nodes, definitions, loadedFiles };
}

export function inspectProject(project = '.', options = {}) {
  const root = realpathSync(project);
  const { files, tracked } = inventory(root);
  const names = new Set(files.map((file) => file.path));
  const read = (path) => readObject(root, names, path);
  const warnings = [];
  const interfacePath = options.interface
    ? relative('.', options.interface)
    : interfaces.find((path) => names.has(path));
  const pi = interfacePath ? read(interfacePath) : {};
  const dir = interfacePath ? posix.dirname(interfacePath) : '.';
  const { resource, controller } = selectProfile(pi, options);
  const declared = pipelineDirs(
    [
      ...list(pi.resource).flatMap((r) => list(r.path)),
      ...list(pi.controller).flatMap((c) => list(c.attach_resource_path)),
    ],
    dir,
  );
  const sources = measureSources(files, { ...options, resourceDirs: declared });
  if (!sources.pipelineFiles.length && !interfacePath) {
    throw new Error(
      'No Pipeline files or interface found. Check the project root, tracked files or --interface / --pipeline-root.',
    );
  }
  let layers =
    options.pipelineRoots?.map((path) => relative('.', path)) ??
    pipelineDirs([...list(resource.path), ...list(controller.attach_resource_path)], dir);
  if (!layers.length) {
    const discovered = [
      ...new Set(sources.pipelineFiles.map((p) => p.match(/^(.*?\bpipeline)\//i)?.[1] ?? posix.dirname(p))),
    ];
    layers = discovered.slice(0, 1);
    if (discovered.length > 1)
      warnings.push('没有资源加载顺序，仅分析首个目录。可按顺序指定 --pipeline-root。');
  }
  const { nodes, definitions, loadedFiles } = loadNodes(sources.pipelineFiles, layers, read);
  const entries = [];
  const seenTasks = new Set();
  const fragments = interfacePath ? [interfacePath, ...list(pi.import).map((p) => relative(dir, p))] : [];
  let totalTasks = 0;
  for (const path of fragments) {
    const fragment = path === interfacePath ? pi : read(path);
    for (const task of list(fragment.task)) {
      if (!isObject(task) || typeof task.entry !== 'string' || !task.entry)
        throw new Error('Invalid task entry in ' + path);
      totalTasks++;
      if (!permits(task.resource, resource.name) || !permits(task.controller, controller.name)) continue;
      const name = String(task.name || task.entry);
      if (seenTasks.has(name)) throw new Error('Duplicate task name: ' + name);
      seenTasks.add(name);
      entries.push({ name, entry: task.entry, override: task.pipeline_override, path });
    }
  }
  const graph = analyzeGraph(nodes, entries);
  const kinds = { builtin: 0, mixed: 0, delegated: 0, unknown: 0 };
  for (const [index, task] of graph.tasks.entries()) {
    kinds[task.kind]++;
    task.builtinShare = task.kind === 'unknown' ? null : task.builtin / (task.builtin + task.custom);
    const entry = entries[index];
    task.file = entry.path;
    const locations = (name) =>
      name
        ? [
            ...(definitions.get(name) || []),
            ...(Object.hasOwn(entry.override ?? {}, name) ? [entry.path] : []),
          ]
        : [];
    task.builtinFiles = locations(task.builtinExample);
    task.customFiles = locations(task.customExample);
  }
  // A generated ten-thousand-node task and a one-node handoff each get one vote.
  const assessed = graph.tasks.length - kinds.unknown;
  const builtinShare = assessed
    ? graph.tasks.reduce((sum, task) => sum + (task.builtinShare ?? 0), 0) / assessed
    : null;
  if (!loadedFiles) warnings.push('选定资源未找到 Pipeline 文件，请检查构建步骤、资源目录与排除规则。');
  if (!entries.length) warnings.push('未找到可用任务入口，无法评估可达节点。');
  if (kinds.unknown) warnings.push(kinds.unknown + ' 个任务证据不足或引用不完整，参见任务明细。');
  if (!sources.agentFiles.length && (list(pi.agent).length || graph.customNodeCount > 0)) {
    sources.pipelineShare = null;
    warnings.push(
      '检测到 Agent 声明或外部调用，但未定位到 Agent 源码。请检查 --agent-root，源码占比暂不显示。',
    );
  }
  return {
    schemaVersion: 1,
    project: String(pi.name || basename(root)),
    profile: {
      interface: interfacePath ?? null,
      resource: resource.name ?? null,
      controller: controller.name ?? null,
      layers,
      loadedFiles,
      totalTasks,
      inventory: tracked ? 'git' : 'directory',
    },
    sources,
    graph,
    kinds,
    assessed,
    builtinShare,
    warnings,
  };
}
