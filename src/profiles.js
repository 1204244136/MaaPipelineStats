// PI declarations are data only. Do not run a project's validators or read saved inputs.
const list = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]);
const object = (v) => v != null && typeof v === 'object' && !Array.isArray(v);
const fields = ['recognition', 'action'];
const operation = (value) => (object(value) ? value.type : value);
const params = (value) => value?.param ?? value;

function mergeNode(previous = {}, patch) {
  const merged = { ...previous, ...patch };
  if (Object.hasOwn(patch, 'enabled') && !Object.hasOwn(patch, 'enable')) delete merged.enable;
  if (object(patch.attach)) merged.attach = { ...previous.attach, ...patch.attach };
  // Replace arrays and opaque custom parameters as a unit. V2's param object
  // is the operation's field namespace, so its individual fields inherit.
  for (const key of fields) {
    const before = previous[key];
    const after = patch[key];
    if (after == null) continue;
    const type = operation(after);
    if (type && type !== 'Default' && operation(before) && type !== operation(before)) continue;
    if (object(before) || object(after)) {
      const inherited = object(before) ? params(before) : {};
      merged[key] = {
        type: type && type !== 'Default' ? type : operation(before),
        param: { ...inherited, ...(object(after) ? params(after) : {}) },
      };
    } else if (type === 'Default' && before) merged[key] = before;
  }
  return merged;
}

// Bundle defaults accumulate. The loader applies the current snapshot only
// the first time a named node is defined.
export function mergeDefaults(previous = {}, incoming = {}) {
  const defaults = { ...previous };
  for (const [key, patch] of Object.entries(incoming)) {
    if (!object(patch) || key.startsWith('$')) continue;
    const before = Object.hasOwn(previous, key) ? previous[key] : {};
    // Use a data property for arbitrary keys (including "__proto__").
    Object.defineProperty(defaults, key, {
      value: mergeNode(before, patch),
      enumerable: true,
      configurable: true,
      writable: true,
    });
  }
  return defaults;
}

export function applyDefaults(node, defaults = {}) {
  const base = defaults.Default ?? {};
  const result = mergeNode(base, node);
  for (const key of fields) {
    const type = operation(result[key]);
    if (!type || !Object.hasOwn(defaults, type)) continue;
    const specific = defaults[type];
    const { recognition, action, ...flat } = specific;
    const component = key === 'recognition' ? recognition : action;
    const extra = object(component) ? params(component) : flat;
    if (object(result[key])) {
      const supplied = object(node[key]) ? params(node[key]) : {};
      result[key] = { type, param: { ...params(result[key]), ...extra, ...supplied } };
    } else {
      for (const [name, value] of Object.entries(extra)) {
        if (!Object.hasOwn(node, name) && name !== '__proto__') result[name] = value;
      }
    }
  }
  return result;
}

function inputValue(field) {
  if (field.password || field.default == null) return undefined;
  const value = String(field.default);
  switch (field.pipeline_type ?? 'string') {
    case 'string':
      return value;
    case 'int':
      return /^[+-]?\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : undefined;
    case 'bool':
      if (/^(?:1|true)$/i.test(value)) return true;
      if (/^(?:0|false)$/i.test(value)) return false;
      return undefined;
    default:
      return undefined;
  }
}

function hotkeyCode(key, controller) {
  if (
    !key ||
    !(controller.use_win32_vk_code || ['Win32', 'Browser', 'Win32ChildSession'].includes(controller.type))
  )
    return undefined;
  if (/^[A-Z0-9]$/.test(key)) return key.charCodeAt(0);
  if (/^F(?:[1-9]|1\d|2[0-4])$/.test(key)) return 111 + Number(key.slice(1));
  return { CTRL: 17, SHIFT: 16, ALT: 18, SPACE: 32, ENTER: 13, TAB: 9, ESC: 27, ESCAPE: 27 }[key];
}

function renderInput(option, controller, issue) {
  const values = new Map();
  for (const field of list(option.inputs)) values.set(field.name, inputValue(field));
  for (const field of list(option.hotkeys)) {
    const keys = String(field.default ?? '')
      .toUpperCase()
      .split('+')
      .map((v) => v.trim());
    const primary = hotkeyCode(keys.pop(), controller);
    values.set(field.name, primary);
    values.set(field.name + '.primary', primary);
    for (const i of [0, 1]) values.set(field.name + '.modifier' + (i + 1), hotkeyCode(keys[i], controller));
  }
  function substitute(v) {
    if (Array.isArray(v)) {
      const items = v.map(substitute);
      return items.includes(undefined) ? undefined : items;
    }
    if (object(v))
      return Object.fromEntries(
        Object.entries(v)
          .map(([k, value]) => [k, substitute(value)])
          .filter(([, value]) => value !== undefined),
      );
    if (typeof v !== 'string') return v;
    let missing = false;
    let exact;
    const text = v.replace(/\{([^{}]+)\}(\.(?:primary|modifier[12]))?/g, (match, name, suffix) => {
      const key = name + (suffix ?? '');
      if (!values.has(key)) return match; // Framework tokens such as {ENTRY} are not inputs.
      const value = values.get(key);
      if (value === undefined) {
        issue('无法静态确定输入或按键 ' + key);
        missing = true;
      } else if (match === v) exact = value;
      return String(value);
    });
    return missing ? undefined : (exact ?? text);
  }
  return substitute(option.pipeline_override);
}

export function permitted(filter, name) {
  return !name || filter == null || list(filter).includes(name);
}

// A switch without an explicit default can still imply a patch if every
// possible case sets exactly the same field. Never union mutually exclusive values.
function commonPatch(items) {
  if (!items.length || !items.every(object)) return {};
  const shared = [];
  for (const [key, value] of Object.entries(items[0])) {
    if (!items.every((x) => Object.hasOwn(x, key))) continue;
    const values = items.map((x) => x[key]);
    if (values.every((v) => JSON.stringify(v) === JSON.stringify(value))) shared.push([key, value]);
    else if (values.every(object) && !['custom_action_param', 'custom_recognition_param'].includes(key)) {
      const child = commonPatch(values);
      if (Object.keys(child).length) shared.push([key, child]);
    }
  }
  return Object.fromEntries(shared);
}
function selectedCases(option, issue) {
  const type = option.type ?? 'select';
  const checkbox = type === 'checkbox';
  if (!['switch', 'select', 'checkbox'].includes(type)) {
    issue('未知选项类型 ' + type);
    return [];
  }
  if (option.default_case == null && !checkbox) {
    issue('未声明 default_case，仅合并所有候选共有的字段');
    return list(option.cases).length > 1
      ? [{ pipeline_override: commonPatch(list(option.cases).map((item) => item.pipeline_override ?? {})) }]
      : [];
  }
  if (option.default_case != null && Array.isArray(option.default_case) !== checkbox) {
    issue('default_case 类型无效');
    return [];
  }
  const wanted = new Set(list(option.default_case));
  if (checkbox && (wanted.size < (option.min_count ?? 0) || wanted.size > (option.max_count ?? Infinity))) {
    issue('默认勾选数不符合 min_count / max_count');
    return [];
  }
  const selected = list(option.cases).filter((item) => wanted.has(item.name));
  if (selected.length !== wanted.size) issue('default_case 与 cases 不匹配');
  return selected; // Keep declaration order, not the order in default_case.
}

export function warnProfileIssues(warnings, count) {
  if (count) warnings.push(count + ' 个任务存在无法确定的选项默认值或配置问题，详见任务的 profileIssues。');
}

export function resolveTasks({ pi, fragments, resource = {}, controller = {}, nodes = {}, warnings }) {
  const records = fragments ?? [{ path: 'interface.json', data: pi }];
  const options = new Map();
  const global = new Set();
  for (const { path, data } of records) {
    for (const key of list(data.global_option)) global.add(key);
    for (const [key, option] of Object.entries(data.option ?? {})) options.set(key, { path, option });
  }
  const active = (item) =>
    permitted(item.resource, resource.name) && permitted(item.controller, controller.name);
  const entries = [];
  const names = new Set();
  let totalTasks = 0;
  for (const { path, data } of records) {
    for (const task of list(data.task)) {
      if (!object(task) || typeof task.entry !== 'string' || !task.entry)
        throw new Error('Invalid task entry in ' + path);
      // Number declarations before filtering so shared tasks keep the same
      // identity even when a previous declaration is hidden.
      const taskId = totalTasks++;
      if (!active(task)) continue;
      const name = String(task.name || task.entry);
      if (names.has(name)) throw new Error('Duplicate task name: ' + name);
      names.add(name);
      const issues = new Set();
      const override = Object.create(null);
      const overrideSources = Object.create(null);
      function apply(value, source) {
        for (const [id, patch] of Object.entries(value ?? {})) {
          if (id.startsWith('$')) continue;
          if (!object(patch)) {
            issues.add(source + ' 中的节点覆盖无效：' + id);
            continue;
          }
          const old = override[id] ?? (Object.hasOwn(nodes, id) ? nodes[id] : undefined);
          override[id] = mergeNode(old, patch);
          const paths = (overrideSources[id] ??= []);
          if (!paths.includes(source)) paths.push(source);
        }
      }
      const processing = new Set();
      const processOption = (key) => {
        if (typeof key !== 'string' || !key) return;
        if (processing.has(key)) {
          issues.add('循环引用选项 ' + key);
          return;
        }
        const record = options.get(key);
        if (!record || !object(record.option)) {
          issues.add('未找到选项 ' + key);
          return;
        }
        const { option, path: source } = record;
        if (!active(option)) return;
        processing.add(key);
        const issue = (message) => issues.add(key + '：' + message);
        if (option.type === 'input' || option.type === 'hotkey') {
          apply(renderInput(option, controller, issue), source);
        } else {
          for (const item of selectedCases(option, issue)) {
            apply(item.pipeline_override, source);
            for (const child of list(item.option)) processOption(child);
          }
        }
        processing.delete(key);
      };
      // Option scopes have increasing precedence in this order. Checkbox
      // cases retain declaration order, while a child option is applied after
      // its parent case.
      for (const key of global) processOption(key);
      for (const key of list(resource.option)) processOption(key);
      for (const key of list(controller.option)) processOption(key);
      for (const key of list(task.option)) processOption(key);
      apply(task.pipeline_override, path);
      entries.push({
        taskId,
        name,
        entry: task.entry,
        path,
        override,
        overrideSources,
        profileIssues: [...issues],
      });
    }
  }
  if (warnings) warnProfileIssues(warnings, entries.filter((item) => item.profileIssues.length).length);
  return { entries, totalTasks };
}
