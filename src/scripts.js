// Python, JS and TS share these value-flow rules. Compile a small projection of
// the syntax tree, never import a module or evaluate a project's expressions.
const sdk = new Map(
  Object.entries({
    run_task: 'task',
    post_task: 'postTask',
    run_action: 'action',
    run_recognition: 'recognition',
    run_recognition_direct: 'directRecognition',
    run_action_direct: 'directAction',
    override_pipeline: 'override',
    override_next: 'next',
    set_anchor: 'anchor',
  }),
);
const funcs = new Set([
  'function_definition',
  'function_declaration',
  'function_expression',
  'method_definition',
  'arrow_function',
]);
const memberTypes = new Set(['attribute', 'member_expression']);
const calls = new Set(['call', 'call_expression']);
const field = (n, k) => n?.childForFieldName(k);
const argsOf = (n) => field(n, 'arguments')?.namedChildren.filter((x) => x.type !== 'comment') ?? [];
const identifier = (n) =>
  field(n, 'name')?.text ?? field(n, 'pattern')?.text ?? n?.firstNamedChild?.text ?? n?.text;
const line = (n) => n.startPosition.row + 1;
const context = Symbol('SDK context');
const unknown = { value: undefined, origin: 'computed' };
const val = (value, origin = 'code') => ({ value, origin });
function literal(text) {
  const s = text.replace(/^[rRuUbBfF]+(?=['"])/, '');
  if (!/^(['"\x60])[\s\S]*\1$/.test(s)) return undefined;
  try {
    if (s[0] === '"') return JSON.parse(s);
  } catch {
    return undefined;
  }
  return s.slice(1, -1).replace(/\\(['\\])/g, '$1');
}
function expr(n, depth = 0) {
  if (!n || depth > 48) return { tag: 'unknown' };
  const sub = (child) => expr(child, depth + 1);
  const kids = n.namedChildren;
  const tag = n.type;
  if (tag === 'identifier' || tag === 'this' || tag === 'property_identifier')
    return { tag: 'id', id: n.text };
  if (tag === 'integer' || tag === 'number') return { tag: 'literal', value: Number(n.text) };
  if (tag === 'true' || tag === 'false') return { tag: 'literal', value: tag === 'true' };
  if (['string', 'template_string', 'concatenated_string'].includes(tag)) {
    if (!kids.some((k) => ['interpolation', 'template_substitution'].includes(k.type)))
      return { tag: 'literal', value: literal(n.text) };
    return {
      tag: 'concat',
      parts: kids
        .filter((k) => !['string_start', 'string_end'].includes(k.type))
        .map((k) =>
          ['interpolation', 'template_substitution'].includes(k.type)
            ? sub(k.firstNamedChild)
            : { tag: 'literal', value: k.text },
        ),
    };
  }
  if (
    [
      'await',
      'await_expression',
      'parenthesized_expression',
      'computed_property_name',
      'as_expression',
      'optional_chain',
    ].includes(tag)
  )
    return sub(kids[0]);
  if (tag === 'binary_operator' || tag === 'binary_expression') {
    if (field(n, 'operator')?.text === '+' || n.children.some((x) => x.type === '+'))
      return { tag: 'concat', parts: kids.map(sub) };
  }
  if (memberTypes.has(tag))
    return { tag: 'get', obj: sub(field(n, 'object')), key: { tag: 'literal', value: kids.at(-1)?.text } };
  if (['subscript', 'subscript_expression'].includes(tag))
    return { tag: 'get', obj: sub(kids[0]), key: sub(kids[1]) };
  if (['dictionary', 'object'].includes(tag))
    return {
      tag: 'object',
      items: kids
        .filter((k) => k.type === 'pair')
        .map((k) => {
          const key = field(k, 'key');
          return [
            key?.type === 'property_identifier' ? { tag: 'literal', value: key.text } : sub(key),
            sub(field(k, 'value')),
          ];
        }),
    };
  if (['list', 'array', 'tuple', 'set'].includes(tag)) return { tag: 'array', items: kids.map(sub) };
  if (calls.has(tag)) {
    const fn = field(n, 'function'),
      name = fn?.text ?? '';
    return {
      tag: 'call',
      name,
      method: name.split('.').at(-1),
      line: line(n),
      receiver: sub(field(fn, 'object')),
      args: argsOf(n).map((k) =>
        k.type === 'keyword_argument' ? [field(k, 'name').text, sub(field(k, 'value'))] : [null, sub(k)],
      ),
    };
  }
  return { tag: 'other', items: kids.filter((k) => !funcs.has(k.type)).map(sub) };
}

function instructions(n, level = 0) {
  if (!n || level > 96 || funcs.has(n.type) || n.type === 'comment') return [];
  const walk = (k) => instructions(k, level + 1);
  if (['assignment', 'assignment_expression', 'variable_declarator'].includes(n.type)) {
    const id = field(n, 'left') ?? field(n, 'name');
    return [{ tag: 'set', id: id?.text, expr: expr(field(n, 'right') ?? field(n, 'value')) }];
  }
  if (n.type === 'try_statement') {
    return [{ tag: 'alternatives', groups: n.namedChildren.map(walk) }];
  }
  if (['for_statement', 'for_in_statement', 'while_statement'].includes(n.type)) {
    const loop = field(n, 'right'),
      left = field(n, 'left');
    return [
      {
        tag: 'loop',
        id: left?.type === 'pattern_list' ? left.lastNamedChild?.text : left?.text,
        expr: expr(loop ?? field(n, 'condition')),
        body: walk(field(n, 'body')),
      },
    ];
  }
  if (n.type === 'if_statement' || n.type === 'elif_clause') {
    return [
      {
        tag: 'if',
        expr: expr(field(n, 'condition')),
        yes: walk(field(n, 'consequence')),
        no: walk(field(n, 'alternative')),
      },
    ];
  }
  if (n.type === 'return_statement') return [{ tag: 'return', expr: expr(n.firstNamedChild) }];
  if (calls.has(n.type)) return [{ tag: 'invoke', expr: expr(n) }];
  return n.namedChildren.flatMap(walk);
}

function compile(fn, file, owner = '', explicitName) {
  const args =
    field(fn, 'parameters')
      ?.namedChildren.filter((n) => n.type !== 'comment')
      .map(identifier) ?? [field(fn, 'parameter')?.text].filter(Boolean);
  return {
    file,
    owner,
    name: explicitName ?? field(fn, 'name')?.text,
    args,
    body: instructions(field(fn, 'body')),
    line: line(fn),
  };
}

export function createScriptIndex() {
  const functions = [],
    registrations = [],
    globals = new Map(),
    imports = new Map(),
    bases = new Map();
  function visit({ path: file, language, root }) {
    const py = language === 'python';
    const constants = new Map(),
      aliases = new Map();
    globals.set(file, constants);
    imports.set(file, aliases);
    const register = (node, handler) => {
      if (!node) return;
      const name = field(node, 'function')?.text ?? '';
      const m = name.match(/(?:^|\.)(?:register_)?custom_(action|recognition)$/);
      if (!m) return;
      const [key, callback] = argsOf(node);
      const keyText = field(key, 'value')?.text ?? key?.text ?? '';
      const publicName = literal(keyText) ?? constants.get(keyText)?.value;
      if (!publicName) return;
      if (!handler && callback) {
        if (funcs.has(callback.type)) handler = compile(callback, file, '', '<callback>');
        else handler = callback.text.replace(/\(\)$/, '');
      }
      if (handler) registrations.push({ kind: m[1], name: publicName, file, line: line(node), handler, py });
    };
    function scan(n, owner = '') {
      if (!n) return;
      if (n.type === 'import_from_statement') {
        const mod = field(n, 'module_name')?.text?.replaceAll('.', '/');
        for (const k of n.namedChildren.slice(1)) {
          const original = field(k, 'name')?.text ?? k.text;
          aliases.set(field(k, 'alias')?.text ?? original, { mod, original });
        }
        return;
      }
      if (n.type === 'decorated_definition') {
        const def = field(n, 'definition');
        for (const d of n.namedChildren.filter((c) => c.type === 'decorator'))
          register(d.firstNamedChild, field(def, 'name')?.text);
        scan(def, owner);
        return;
      }
      if (n.type === 'class_definition' || n.type === 'class_declaration') {
        const cls = field(n, 'name')?.text;
        const parents = field(n, 'superclasses')?.namedChildren ?? [];
        if (parents.length === 1) {
          const base = parents[0].type === 'subscript' ? parents[0].firstNamedChild : parents[0];
          if (base?.type === 'identifier') bases.set(file + '#' + cls, base.text);
        }
        for (const k of field(n, 'body')?.namedChildren ?? []) scan(k, cls);
        return;
      }
      if (funcs.has(n.type)) {
        functions.push(compile(n, file, owner));
        // Registration sometimes happens inside a setup function.
        for (const k of field(n, 'body')?.descendantsOfType(['call', 'call_expression']) ?? []) register(k);
        return;
      }
      if (['assignment', 'variable_declarator'].includes(n.type)) {
        const id = (field(n, 'left') ?? field(n, 'name'))?.text;
        const value = field(n, 'right') ?? field(n, 'value');
        if (funcs.has(value?.type)) functions.push(compile(value, file, owner, id));
        else if (value) {
          const e = expr(value);
          if (e.tag === 'literal') constants.set(id, val(e.value));
          else if (e.tag === 'array' && e.items.every((x) => x.tag === 'literal'))
            constants.set(id, val(e.items.map((x) => x.value)));
        }
      }
      if (calls.has(n.type)) register(n);
      for (const k of n.namedChildren) scan(k, owner);
    }
    scan(root);
  }
  function finish() {
    const byName = new Map();
    for (const fn of functions) {
      if (!byName.has(fn.name)) byName.set(fn.name, []);
      byName.get(fn.name).push(fn);
    }
    function helper(name, fn, owner) {
      const method = name.split('.').at(-1);
      const imported = imports.get(fn.file)?.get(method);
      const list = byName.get(imported?.original ?? method) ?? [];
      if (/^(self|this)\./.test(name)) {
        let cls = owner || fn.owner;
        const seen = new Set();
        while (cls && !seen.has(cls)) {
          seen.add(cls);
          const candidates = list.filter((x) => x.file === fn.file && x.owner === cls);
          if (candidates.length === 1) return candidates[0];
          cls = bases.get(fn.file + '#' + cls);
        }
      }
      const local = list.filter((f) => f.file === fn.file && !f.owner);
      if (local.length === 1 && !name.includes('.')) return local[0];
      if (imported) {
        const candidates = list.filter((f) =>
          ('/' + f.file).endsWith('/' + imported.mod.replace(/^\/+/, '') + '.py'),
        );
        if (candidates.length === 1) return candidates[0];
      }
    }
    return registrations.flatMap(({ handler, py, ...reg }) => {
      let impl = typeof handler === 'object' ? handler : undefined;
      const chain = new Set();
      let owner = handler;
      while (!impl && owner && !chain.has(owner)) {
        chain.add(owner);
        const matches = functions.filter(
          (f) =>
            f.file === reg.file &&
            ((f.owner === owner && f.name === (reg.kind === 'action' ? 'run' : 'analyze')) ||
              (!f.owner && f.name === owner && owner === handler)),
        );
        if (matches.length > 1) break;
        impl = matches[0];
        owner = bases.get(reg.file + '#' + owner);
      }
      if (!impl) return [{ ...reg, bound: false, resolve: () => ({ effects: [], incomplete: true }) }];
      return [
        {
          ...reg,
          resolve(params = {}, ctx = {}) {
            const effects = [],
              stack = new Set();
            let incomplete = false,
              control = false,
              operations = 0,
              utility = false;
            const mkArg = {
              context,
              task: ctx.node,
              current_task_name: ctx.node,
              param: params,
              custom_action_param: params,
              custom_recognition_param: params,
            };
            function invoke(fn, args, flags) {
              if (stack.has(fn) || stack.size >= 14 || operations > 15000) {
                incomplete = true;
                return unknown;
              }
              stack.add(fn);
              const env = new Map(globals.get(fn.file));
              let arg = 0;
              for (const id of fn.args) if (id !== 'self' || !py) env.set(id, args[arg++] ?? unknown);
              if (!py) env.set('this', val(mkArg, 'param'));
              let returned = unknown;
              function evaluate(e, scope, flow) {
                if (!e || ++operations > 15000) {
                  incomplete = true;
                  return unknown;
                }
                const ev = (x) => evaluate(x, scope, flow);
                if (e.tag === 'id') return scope.get(e.id) ?? unknown;
                if (e.tag === 'literal') return val(e.value);
                if (e.tag === 'get') {
                  const base = ev(e.obj),
                    k = ev(e.key).value;
                  if (base.value === context && ['tasker', 'controller'].includes(k)) return val(context);
                  if (base.value != null && k !== undefined && Object.hasOwn(base.value, k))
                    return val(base.value[k], base.origin);
                  return unknown;
                }
                if (e.tag === 'array' || e.tag === 'concat') {
                  const parts = (e.parts ?? e.items).map(ev);
                  if (e.tag === 'concat' && parts.some((p) => !['string', 'number'].includes(typeof p.value)))
                    return unknown;
                  const values = parts.map((p) => p.value);
                  return val(
                    e.tag === 'array' ? values : values.join(''),
                    parts.some((p) => p.origin === 'param') ? 'param' : 'code',
                  );
                }
                if (e.tag === 'object') {
                  const result = Object.create(null);
                  let origin = 'code';
                  for (const [k, v] of e.items) {
                    const key = ev(k).value,
                      item = ev(v);
                    if (typeof key === 'string') result[key] = item.value;
                    if (item.origin === 'param') origin = 'param';
                  }
                  return val(result, origin);
                }
                if (e.tag !== 'call') {
                  for (const part of e.items ?? []) ev(part);
                  return unknown;
                }
                const receiver = ev(e.receiver);
                const a = e.args.map(([, x]) => ev(x));
                const arg = (name, i) =>
                  a[e.args.findIndex(([k]) => k === name)] ?? (!e.args[i]?.[0] ? a[i] : undefined) ?? unknown;
                const first = arg('entry', 0);
                if (['json.loads', 'JSON.parse', 'enumerate', 'str', 'list', 'tuple'].includes(e.name))
                  return first;
                if (e.method === 'get' && receiver.value != null && first.value !== undefined) {
                  return Object.hasOwn(receiver.value, first.value)
                    ? val(receiver.value[first.value], receiver.origin)
                    : (a[1] ?? unknown);
                }
                if (e.method === 'clone' && receiver.value === context) return receiver;
                if (['clear_hit_count', 'get_hit_count'].includes(e.method) && receiver.value === context)
                  utility = true;
                if (
                  receiver.value === context &&
                  /^post_(?:click|swipe|touch_down|touch_up|touch_move|input_text|click_key|scroll|key_down|key_up|start_app|stop_app)$/.test(
                    e.method,
                  )
                ) {
                  effects.push({
                    op: 'controller',
                    target: e.method,
                    file: fn.file,
                    line: e.line,
                    origin: 'code',
                    conditional: !!flow.branch,
                    repeated: !!flow.loop,
                    decision: !!flow.decision,
                  });
                  control ||= !!(flow.loop || flow.decision);
                  return unknown;
                }
                const op = sdk.get(e.method);
                if (op && receiver.value === context) {
                  const override =
                    op === 'override'
                      ? first.value
                      : arg('pipeline_override', op === 'recognition' ? 2 : op === 'action' ? 3 : 1).value;
                  const target = typeof first.value === 'string' ? first.value : null;
                  const dynamic = e.args[0]?.[1].tag !== 'literal';
                  const item = {
                    op,
                    target,
                    dynamic,
                    file: fn.file,
                    line: e.line,
                    conditional: !!flow.branch,
                    repeated: !!flow.loop,
                    decision: !!flow.decision,
                    origin: first.origin,
                  };
                  if (
                    ['override', 'task', 'recognition', 'action', 'postTask'].includes(op) &&
                    override &&
                    typeof override === 'object'
                  )
                    item.override = override;
                  if (op === 'next') item.next = a[1]?.value;
                  if (op === 'anchor') item.next = [a[1]?.value];
                  if (
                    op === 'action' &&
                    target &&
                    override?.[target]?.focus &&
                    ['DoNothing', undefined].includes(
                      override[target].action?.type ?? override[target].action,
                    )
                  )
                    item.op = 'notify';
                  if (
                    item.op !== 'notify' &&
                    (op === 'override'
                      ? Object.values(override ?? {}).some((x) => x?.next || x?.on_error)
                      : flow.loop || flow.decision || op === 'next' || op === 'anchor')
                  )
                    control = true;
                  effects.push(item);
                  return unknown;
                }
                if (op && receiver.value == null && /context|ctx|tasker/i.test(e.name)) incomplete = true;
                const next = helper(
                  e.name,
                  fn,
                  typeof handler === 'string' && fn.file === reg.file && fn.owner ? handler : undefined,
                );
                if (next) return invoke(next, a, flow);
                return unknown;
              }
              function run(body, scope, flow) {
                for (const step of body) {
                  if (operations > 15000) {
                    incomplete = true;
                    break;
                  }
                  if (step.tag === 'alternatives') {
                    for (const [i, group] of step.groups.entries())
                      run(group, i ? new Map(scope) : scope, { ...flow, branch: flow.branch || i > 0 });
                    continue;
                  }
                  const result = evaluate(step.expr, scope, flow);
                  if (step.tag === 'set') scope.set(step.id, result);
                  if (step.tag === 'return') {
                    if (result.value !== undefined) returned = result;
                    return;
                  }
                  if (step.tag === 'if') {
                    const choice = typeof result.value === 'boolean' ? result.value : null;
                    const sub = { ...flow, branch: true, decision: flow.decision || choice === null };
                    if (choice !== false) run(step.yes, choice === true ? scope : new Map(scope), sub);
                    if (choice !== true) run(step.no, choice === false ? scope : new Map(scope), sub);
                  }
                  if (step.tag === 'loop') {
                    const list = Array.isArray(result.value) ? result.value : [undefined];
                    if (list.length > 512) incomplete = true;
                    for (const value of list.slice(0, 512)) {
                      const child = new Map(scope);
                      if (step.id) child.set(step.id, val(value, result.origin));
                      run(step.body, child, {
                        ...flow,
                        branch: true,
                        loop: flow.loop || result.origin !== 'param',
                      });
                    }
                  }
                }
              }
              run(fn.body, env, flags);
              stack.delete(fn);
              return returned;
            }
            invoke(impl, py ? [val(context), val(mkArg, 'param')] : [val(mkArg, 'param')], {});
            const calls = effects.filter((e) => !['notify', 'override'].includes(e.op));
            const sites = new Set(
              calls.filter((e) => e.origin !== 'param').map((e) => e.file + ':' + e.line + ':' + e.op),
            );
            control ||= sites.size > 1;
            const transparent =
              !incomplete &&
              !control &&
              ((calls.length > 0 &&
                calls.every(
                  (e) => e.origin === 'param' && ['task', 'postTask', 'override'].includes(e.op),
                )) ||
                (!effects.length && utility));
            return { effects, control, transparent, incomplete };
          },
        },
      ];
    });
  }
  return { visit, finish };
}
