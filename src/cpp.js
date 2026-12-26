// Reduce borrowed C++ syntax trees to small value-flow programs. Names on
// registrations and keys in custom payloads come from the project, not a list.
const operations = new Map(
  Object.entries({
    MaaContextRunTask: 'task',
    MaaTaskerPostTask: 'postTask',
    MaaContextRunRecognition: 'recognition',
    MaaContextRunAction: 'action',
    MaaContextRunRecognitionDirect: 'directRecognition',
    MaaContextRunActionDirect: 'directAction',
    MaaContextOverrideNext: 'next',
    MaaContextOverridePipeline: 'override',
    MaaContextSetAnchor: 'anchor',
  }),
);
for (const action of [
  'Click',
  'Swipe',
  'Key',
  'ClickKey',
  'TouchDown',
  'TouchMove',
  'TouchUp',
  'InputText',
  'Scroll',
  'KeyDown',
  'KeyUp',
  'StartApp',
  'StopApp',
])
  operations.set('MaaControllerPost' + action, 'controller');
const field = (node, key) => node?.childForFieldName(key);
const bare = (name) => name?.split('::').at(-1) ?? '';
const ident = (node) => node?.text.match(/[\w:]+$/)?.[0] ?? '';
const row = (n) => n.startPosition.row + 1;
const args = (node) => field(node, 'arguments')?.namedChildren.filter((n) => n.type !== 'comment') ?? [];
const sdk = /^(?:MaaAgentServerRegister|MaaResourceRegister)Custom(Action|Recognition)$/;
const has = (obj, k) => obj != null && Object.hasOwn(obj, k);
const dict = (value) => value && typeof value === 'object' && !Array.isArray(value);

function scopeOf(node) {
  const path = [];
  for (let p = node.parent; p; p = p.parent) {
    if (['namespace_definition', 'class_specifier', 'struct_specifier'].includes(p.type)) {
      const name = field(p, 'name')?.text;
      if (name) path.unshift(name);
    }
  }
  return path.join('::');
}

function literal(str) {
  const raw = str.match(/^(?:u8|u|U|L)?R"[^()]*\(([\s\S]*)\)[^()]*"$/);
  if (raw) return raw[1];
  try {
    return JSON.parse(str.replace(/^(?:u8|u|U|L)(?=")/, ''));
  } catch {
    return undefined;
  }
}

// Expressions retain just the operators relevant to SDK arguments. We also
// keep calls embedded in conditions, return values and initializers.
function expression(node, calls, depth = 0) {
  if (!node || depth > 32) return null;
  const lower = (n) => expression(n, calls, depth + 1);
  switch (node.type) {
    case 'string_literal':
    case 'raw_string_literal':
      return ['lit', literal(node.text)];
    case 'concatenated_string':
      return ['lit', node.namedChildren.map((n) => literal(n.text)).join('')];
    case 'number_literal':
      return ['lit', Number(node.text)];
    case 'true':
    case 'false':
      return ['lit', node.type === 'true'];
    case 'identifier':
    case 'qualified_identifier':
    case 'field_identifier':
      return ['id', ident(node)];
    case 'field_expression':
      return ['get', lower(field(node, 'argument')), ['lit', ident(field(node, 'field'))]];
    case 'subscript_expression':
      return [
        'get',
        lower(field(node, 'argument')),
        lower(field(node, 'indices')?.firstNamedChild ?? field(node, 'index')),
      ];
    case 'call_expression': {
      const fn = field(node, 'function');
      const method = fn?.type === 'field_expression';
      const target = method ? field(fn, 'field') : fn;
      const name = ident(
        field(target, 'name') && target.type === 'template_function' ? field(target, 'name') : target,
      );
      const call = [
        'call',
        name,
        args(node).map(lower),
        method ? lower(field(fn, 'argument')) : null,
        row(node),
      ];
      if (calls) call.ast = node;
      calls?.push(call);
      return call;
    }
    case 'initializer_list':
    case 'argument_list':
      return ['list', node.namedChildren.filter((n) => n.type !== 'comment').map(lower)];
    case 'initializer_pair':
      return ['list', [['lit', ident(field(node, 'designator'))], lower(field(node, 'value'))]];
    case 'compound_literal_expression':
      return lower(field(node, 'value'));
    case 'pointer_expression':
    case 'parenthesized_expression':
    case 'cast_expression':
    case 'unary_expression':
    case 'return_statement':
    case 'new_expression':
      return lower(field(node, 'argument') ?? field(node, 'value') ?? node.lastNamedChild);
    case 'binary_expression':
      return [
        field(node, 'operator')?.text === '+' ? 'add' : 'seq',
        lower(field(node, 'left')),
        lower(field(node, 'right')),
      ];
    case 'conditional_expression':
      return ['choice', lower(field(node, 'consequence')), lower(field(node, 'alternative'))];
    default:
      return null;
  }
}

function compile(node, file) {
  const body = field(node, 'body');
  let decl = field(node, 'declarator');
  while (decl && decl.type !== 'function_declarator') decl = field(decl, 'declarator');
  const name = ident(field(decl, 'declarator'));
  if (!body || !name) return;
  const scope = scopeOf(node);
  const formal =
    field(decl, 'parameters')?.namedChildren.filter((p) => p.type.includes('parameter_declaration')) ?? [];
  const params = formal.map((p) => ident(field(p, 'declarator')));
  const outputs = formal.map(
    (p) => !p.text.includes('const ') && /[&*]/.test(field(p, 'declarator')?.text ?? ''),
  );
  const calls = [],
    events = [],
    spans = [];
  const expr = (n) => expression(n, calls);
  let end = -1;
  const types = [
    'call_expression',
    'assignment_expression',
    'declaration',
    'return_statement',
    'for_range_loop',
    'for_statement',
    'while_statement',
    'if_statement',
    'case_statement',
  ];
  for (const n of body.descendantsOfType(types)) {
    if (n.startIndex < end) continue;
    while (spans.length && spans.at(-1).end <= n.startIndex) spans.pop();
    const event = { conditional: spans.length > 0, loop: spans.some((s) => s.loop) };
    const emit = (rhs, lhs = null, ret = false) => events.push({ ...event, rhs, lhs, ret });
    if (n.type === 'for_range_loop') {
      emit(['each', expr(field(n, 'right'))], ['id', ident(field(n, 'declarator'))]);
      spans.push({ end: n.endIndex, loop: false });
      continue;
    }
    if (['for_statement', 'while_statement', 'if_statement', 'case_statement'].includes(n.type)) {
      spans.push({ end: n.endIndex, loop: n.type === 'for_statement' || n.type === 'while_statement' });
      continue;
    }
    if (n.type === 'declaration') {
      if (n.text.includes('[](') || n.descendantsOfType('lambda_expression').length) continue;
      for (const d of n.childrenForFieldName('declarator')) {
        const init = d.type === 'init_declarator';
        const id = ident(init ? field(d, 'declarator') : d);
        if (id) emit(init ? expr(field(d, 'value')) : null, ['id', id]);
      }
    } else if (n.type === 'assignment_expression') {
      emit(expr(field(n, 'right')), expr(field(n, 'left')));
    } else if (n.type === 'return_statement') {
      emit(expr(n), null, true);
    } else emit(expr(n));
    end = n.endIndex;
  }
  for (const call of calls) {
    const ast = call.ast;
    let p = ast?.parent;
    while (p && p !== body) {
      if (
        /^(if_statement|for_statement|for_range_loop|while_statement|switch_statement|case_statement|conditional_expression)$/.test(
          p.type,
        )
      ) {
        call.conditional = true;
        call.loop ||= /^(for_statement|while_statement)$/.test(p.type);
        if (p.type === 'for_range_loop') {
          call.iterated = true;
          call.filtered = !!call.inBranch;
        }
        if (p.type === 'if_statement') call.inBranch = true;
      }
      p = p.parent;
    }
    delete call.ast;
  }
  return {
    file,
    name,
    full: [scope, name].filter(Boolean).join('::'),
    scope,
    params,
    outputs,
    calls,
    events,
    line: row(node),
  };
}

function extract({ path: file, root, source }, fns, regs, globals) {
  const defs = root.descendantsOfType('function_definition');
  for (const n of defs) {
    const fn = compile(n, file);
    if (fn) fns.push(fn);
  }
  // Leave local symbols in their declaring function.
  let i = 0;
  for (const decl of root.descendantsOfType('declaration')) {
    while (defs[i] && defs[i].endIndex < decl.startIndex) i++;
    if (defs[i] && defs[i].startIndex <= decl.startIndex) continue;
    if (!/\b(?:const|constexpr|constinit)\b/.test(decl.text)) continue;
    for (const d of decl.childrenForFieldName('declarator')) {
      const name = ident(field(d, 'declarator'));
      if (!name || !field(d, 'value')) continue;
      const scope = scopeOf(decl);
      globals.push({
        name,
        full: [scope, name].filter(Boolean).join('::'),
        file,
        expr: expression(field(d, 'value')),
      });
    }
  }
  if (!source.includes('RegisterCustom')) return;
  for (const n of root.descendantsOfType('call_expression')) {
    const name = bare(ident(field(n, 'function')));
    const match = sdk.exec(name);
    if (!match) continue;
    const argv = args(n);
    const offset = name.startsWith('MaaResource') ? 1 : 0;
    const callback = argv[offset + 1];
    const fn = defs.find((d) => d.startIndex <= n.startIndex && d.endIndex >= n.endIndex);
    regs.push({
      kind: match[1].toLowerCase(),
      file,
      line: row(n),
      key: expression(argv[offset]),
      handler: ident(callback),
      container: fn && row(fn),
    });
  }
}

function indexByName(items) {
  const map = new Map();
  for (const item of items)
    for (const name of new Set([item.full, item.name, bare(item.name)])) {
      if (!map.has(name)) map.set(name, []);
      map.get(name).push(item);
    }
  return (name, owner, arity) => {
    const found = map.get(name) ?? map.get([owner?.scope, name].filter(Boolean).join('::')) ?? [];
    if (found.length < 2) return found[0];
    const fits = arity === undefined ? found : found.filter((x) => x.params.length === arity);
    if (fits.length === 1) return fits[0];
    const local = fits.filter((x) => x.file === owner?.file);
    if (local.length === 1) return local[0];
    const same = fits.filter((x) => x.scope && x.scope === owner?.scope);
    if (same.length === 1) return same[0];
    return undefined;
  };
}

const scalar = (v, origin = 'code') => ({ v, origin });
const combine = (a, b) =>
  a?.origin === 'param' || b?.origin === 'param' ? 'param' : (a?.origin ?? b?.origin);
const empty = () => scalar(undefined, 'computed');
function decode(v) {
  if (typeof v !== 'string') return v;
  try {
    return JSON.parse(v);
  } catch {
    return undefined;
  }
}
function objectList(values) {
  if (values.length && values.every((v) => Array.isArray(v) && v.length === 2 && typeof v[0] === 'string'))
    return Object.fromEntries(values);
  return values;
}

function link(fns, globals) {
  const find = indexByName(fns);
  const symbol = indexByName(globals);
  const callers = new Map();
  const live = [];
  for (const fn of fns) {
    for (const call of fn.calls) {
      const [, name, argv] = call;
      if (operations.get(bare(name)) === 'controller') continue;
      if (operations.has(bare(name))) {
        if (!fn.live) live.push(fn);
        fn.live = true;
        continue;
      }
      if (!name) continue;
      const callee = find(name, fn, argv.length);
      if (!callee) continue;
      call.callee = callee;
      if (!callers.has(callee)) callers.set(callee, []);
      callers.get(callee).push(fn);
    }
  }
  // Backward reachability keeps math, I/O and vision code out of the interpreter.
  while (live.length) {
    for (const caller of callers.get(live.pop()) ?? []) {
      if (caller.live) continue;
      caller.live = true;
      live.push(caller);
    }
  }
  return { find, symbol };
}

// Controller calls need no resource arguments. Traverse each function once per
// branch/loop context, independently of the bounded Pipeline value interpreter.
function collectControllers(root) {
  const pending = [[root, false, false]],
    seen = new Map(),
    effects = new Map();
  for (const [fn, branch, loop] of pending) {
    const bit = 1 << (Number(branch) + 2 * Number(loop));
    if ((seen.get(fn) ?? 0) & bit) continue;
    seen.set(fn, (seen.get(fn) ?? 0) | bit);
    for (const call of fn.calls) {
      const name = bare(call[1]),
        conditional = !!(branch || call.conditional),
        repeated = !!(loop || call.loop || call.iterated);
      if (call.callee) pending.push([call.callee, conditional, repeated]);
      if (operations.get(name) !== 'controller') continue;
      const line = call[4],
        key = JSON.stringify([fn.file, line, name]);
      const previous = effects.get(key);
      effects.set(key, {
        op: 'controller',
        target: name,
        file: fn.file,
        line,
        origin: 'code',
        conditional: conditional && (previous?.conditional ?? true),
        repeated: repeated || !!previous?.repeated,
      });
    }
  }
  return [...effects.values()];
}
function resolveCpp(fn, index, params, ctx) {
  let budget = 18000,
    control = false,
    incomplete = false;
  const effects = [],
    stack = new Set();
  function invoke(f, actual = [], branch = false, loop = false) {
    if (!f || stack.has(f) || stack.size >= 18 || --budget < 0) {
      incomplete = true;
      return { value: empty() };
    }
    const env = new Map(f.params.map((k, i) => [k, actual[i] ?? empty()]));
    stack.add(f);
    let current = {},
      result = empty();
    const vars = new Set();
    function evaluate(e, depth = 0) {
      if (!e) return empty();
      if (depth > 40 || --budget < 0) {
        incomplete = true;
        return empty();
      }
      const ev = (x) => evaluate(x, depth + 1);
      const [op, key, args, receiver, line] = e;
      if (op === 'lit') return scalar(key);
      if (op === 'id') {
        if (env.has(key)) return env.get(key);
        const sym = index.symbol(key, f);
        if (!sym || vars.has(sym)) return empty();
        vars.add(sym);
        const x = ev(sym.expr);
        vars.delete(sym);
        return x;
      }
      if (op === 'list') {
        const items = key.map(ev);
        return scalar(
          objectList(items.map((a) => a.v)),
          items.some((x) => x.origin === 'param') ? 'param' : 'code',
        );
      }
      if (op === 'get') {
        const obj = ev(key),
          sub = ev(args);
        return has(obj.v, sub.v) ? scalar(obj.v[sub.v], combine(obj, sub)) : empty();
      }
      if (op === 'each') {
        const a = ev(key);
        if (Array.isArray(a.v)) return { ...a, each: true };
        return empty();
      }
      if (op === 'seq' || op === 'choice' || op === 'add') {
        const a = ev(key),
          b = ev(args);
        if (op === 'choice') return { v: [a.v, b.v], origin: combine(a, b), each: true };
        if (
          op === 'add' &&
          typeof a.v === 'string' &&
          typeof b.v === 'string' &&
          a.v.length + b.v.length < 2048
        )
          return scalar(a.v + b.v, combine(a, b));
        return empty();
      }
      if (op !== 'call') return empty();
      const name = bare(key),
        base = ev(receiver),
        a = args.map(ev);
      const first = a[0] ?? empty();
      if (operations.has(name)) {
        const kind = operations.get(name);
        if (kind === 'controller') return empty();
        const input = a[1] ?? empty(),
          patch = kind === 'override' ? decode(input.v) : decode(a[2]?.v);
        const targets = input.each ? input.v : [input.v];
        if (targets.length > 256) incomplete = true;
        for (const t of targets.slice(0, 256)) {
          const target = typeof t === 'string' ? t : null;
          const conditional = !!(branch || current.conditional || e.conditional),
            repeated = !!(loop || current.loop || e.loop || (e.iterated && input.origin !== 'param'));
          const item = {
            op: kind,
            target,
            file: f.file,
            line,
            conditional,
            repeated,
            decision: !!e.filtered,
            origin: input.origin,
            dynamic: args[1]?.[0] !== 'lit',
          };
          if (dict(patch) && ['task', 'postTask', 'recognition', 'action', 'override'].includes(kind))
            item.override = patch;
          if (kind === 'next' || kind === 'anchor') item.next = kind === 'anchor' ? [a[2]?.v] : patch;
          if (kind === 'task' && a[2]?.origin === 'param' && has(patch, target)) item.origin = 'param';
          if (
            kind === 'action' &&
            has(patch, target) &&
            patch[target]?.focus &&
            [undefined, 'DoNothing'].includes(patch[target].action?.type ?? patch[target].action)
          )
            item.op = 'notify';
          if (
            item.op !== 'notify' &&
            (repeated || (conditional && item.origin !== 'param') || kind === 'next' || kind === 'anchor')
          )
            control = true;
          effects.push(item);
        }
        return empty();
      }
      if (
        ['move', 'forward', 'value', 'object', 'array', 'string', 'string_view', 'parse'].includes(name) &&
        !receiver
      ) {
        if (name === 'parse' && typeof first.v === 'string') return scalar(decode(first.v), first.origin);
        return first;
      }
      if (name === 'MaaContextGetNodeData' && args[2]?.[0] === 'id' && a[1]?.v === ctx.node) {
        env.set(args[2][1], scalar({ attach: ctx.attach }, 'param'));
        return empty();
      }
      if (name === 'MaaStringBufferGet') return first;
      if (
        ['as_array', 'as_object', 'as_string', 'c_str', 'dumps', 'dump', 'string', 'get'].includes(name) &&
        receiver
      )
        return base;
      if (name === 'at' || name === 'operator[]')
        return has(base.v, first.v) ? scalar(base.v[first.v], base.origin) : empty();
      if (['push_back', 'emplace_back'].includes(name) && receiver?.[0] === 'id') {
        const arr = Array.isArray(base.v) ? base.v : [];
        const extra = first.each ? first.v : [first.v];
        env.set(receiver[1], scalar([...arr, ...extra].slice(0, 256), combine(first, base)));
        return empty();
      }
      if (
        e.callee &&
        (e.callee.live ||
          a.some((x) => x.origin === 'param') ||
          (e.callee.events.length <= 12 && a.some((x) => typeof x.v === 'string')))
      ) {
        const child = invoke(e.callee, a, branch || current.conditional, loop || current.loop);
        e.callee.outputs.forEach((out, i) => {
          const arg = args[i];
          if (out && arg?.[0] === 'id' && child.env?.has(e.callee.params[i]))
            env.set(arg[1], child.env.get(e.callee.params[i]));
        });
        return child.value;
      }
      return empty();
    }
    for (const event of f.events) {
      if (budget <= 0 || effects.length >= 1024) {
        incomplete = true;
        break;
      }
      current = event;
      const x = evaluate(event.rhs),
        lhs = event.lhs;
      if (event.ret && x.v !== undefined) result = x;
      if (lhs?.[0] === 'id') env.set(lhs[1], x);
      if (lhs?.[0] === 'get' && lhs[1]?.[0] === 'id') {
        const obj = evaluate(lhs[1]),
          k = evaluate(lhs[2]);
        if (typeof k.v === 'string') env.set(lhs[1][1], scalar({ ...obj.v, [k.v]: x.v }, combine(obj, x)));
      }
    }
    stack.delete(f);
    return { value: result, env };
  }
  if (fn?.live) invoke(fn, [empty(), empty(), scalar(ctx.node, 'param'), empty(), scalar(params, 'param')]);
  if (!fn) incomplete = true;
  else {
    fn.controllerEffects ??= collectControllers(fn);
    effects.push(...fn.controllerEffects);
    control ||= fn.controllerEffects.some((x) => x.repeated);
  }
  const calls = effects.filter((e) => e.op !== 'notify');
  control ||= new Set(calls.map((e) => e.file + ':' + e.line)).size > 1;
  return {
    effects,
    control,
    incomplete,
    transparent:
      !incomplete &&
      !control &&
      calls.length > 0 &&
      calls.every((e) => e.origin === 'param' && e.op === 'task'),
  };
}
export function createCppIndex() {
  const functions = [],
    registrations = [],
    globals = [];
  return {
    visit(hit) {
      extract(hit, functions, registrations, globals);
    },
    finish() {
      const index = link(functions, globals);
      return registrations.flatMap((reg) => {
        const fn = index.find(reg.handler, reg) ?? index.find(bare(reg.handler), reg);
        const key = reg.key?.[0] === 'id' ? index.symbol(reg.key[1], reg)?.expr : reg.key;
        if (key?.[0] !== 'lit' || typeof key[1] !== 'string') return [];
        return [
          {
            kind: reg.kind,
            name: key[1],
            file: reg.file,
            line: reg.line,
            bound: !!fn,
            resolve: (params = {}, ctx = {}) => resolveCpp(fn, index, params, ctx),
          },
        ];
      });
    },
  };
}
