// The Go front end records only syntax-derived callable summaries. No symbol,
// registration, parameter field or node name comes from the analyzed project
// until a declaration (or the Custom invocation's JSON) supplies it.
import { posix } from 'node:path';

const sdk = new Map(
  Object.entries({
    RunTask: 'task',
    PostTask: 'postTask',
    RunRecognition: 'recognition',
    RunAction: 'action',
    RunRecognitionDirect: 'directRecognition',
    RunActionDirect: 'directAction',
    OverrideNext: 'next',
    OverridePipeline: 'override',
    SetAnchor: 'anchor',
  }),
);
const field = (node, name) => node?.childForFieldName(name);
const children = (node) => node?.namedChildren.filter((child) => child.type !== 'comment') ?? [];
const typeName = (n) => (n?.text ?? '').replace(/^\*+/, '');
const lines = (node) => node.startPosition.row + 1;
const tail = (name) => name.split('.').at(-1);
const unquote = (raw) => {
  if (raw[0] === '\x60') return raw.slice(1, -1);
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
};

function fields(type) {
  const tags = new Map();
  for (const item of type?.descendantsOfType('field_declaration') ?? []) {
    const name = field(item, 'name')?.text;
    if (!name) continue;
    const tag = field(item, 'tag')?.text.match(/json:"([^,"]*)/)?.[1];
    tags.set(name, tag || name);
  }
  return tags;
}

function argumentsOf(list) {
  return children(list).flatMap((p) => {
    const type = typeName(field(p, 'type'));
    return p.childrenForFieldName('name').map((name) => ({ name: name.text, type }));
  });
}

function syntax(file, root) {
  const directory = posix.dirname(file);
  const imports = new Map(),
    globals = new Map(),
    tags = new Map(),
    functions = [];
  const unit = { file, directory, imports, globals, tags, functions };
  const build = root.namedChildren.find(
    (x) => x.type === 'comment' && x.text.startsWith('//go:build '),
  )?.text;
  unit.build = build?.slice(11).trim();
  const cache = new Map();
  // Convert expressions to plain objects; the caller disposes each WASM tree.
  function expr(n) {
    if (!n) return null;
    if (cache.has(n.id)) return cache.get(n.id);
    let e;
    switch (n.type) {
      case 'interpreted_string_literal':
      case 'raw_string_literal':
      case 'int_literal':
      case 'true':
      case 'false':
        e = { k: 'literal', value: unquote(n.text) };
        break;
      case 'selector_expression':
        e = { k: 'field', base: expr(field(n, 'operand')), name: field(n, 'field')?.text, raw: n.text };
        break;
      case 'slice_expression':
      case 'type_conversion_expression':
      case 'type_assertion_expression':
      case 'parenthesized_expression':
      case 'variadic_argument':
      case 'literal_element':
      case 'unary_expression':
        e = expr(field(n, 'operand') ?? n.firstNamedChild);
        break;
      case 'index_expression':
        e = { k: 'at', base: expr(field(n, 'operand')), index: expr(field(n, 'index')) };
        break;
      case 'binary_expression':
        if (field(n, 'operator')?.text === '+')
          e = { k: 'add', a: expr(field(n, 'left')), b: expr(field(n, 'right')) };
        break;
      case 'composite_literal':
        e = { ...expr(field(n, 'body')), type: typeName(field(n, 'type')) };
        break;
      case 'literal_value':
        e = {
          k: 'collection',
          items: children(n).map((v) =>
            v.type === 'keyed_element' ? [expr(field(v, 'key')), expr(field(v, 'value'))] : [null, expr(v)],
          ),
        };
        break;
      case 'call_expression': {
        const fn = field(n, 'function')?.text ?? '';
        const name = tail(fn).trim();
        e = {
          k: 'call',
          fn,
          name,
          at: n.startIndex,
          args: children(field(n, 'arguments')).map(expr),
          line: lines(n),
        };
        const recv = field(field(n, 'function'), 'operand');
        if (recv?.type === 'call_expression') e.receiver = expr(recv);
        break;
      }
      case 'identifier':
      case 'field_identifier':
        e = { k: 'var', name: n.text, at: n.startIndex };
        break;
    }
    cache.set(n.id, e ?? null);
    return e ?? null;
  }
  for (const imp of root.descendantsOfType('import_spec')) {
    const path = unquote(field(imp, 'path')?.text ?? '') ?? '';
    const alias = field(imp, 'name')?.text ?? (/maa-framework-go/.test(path) ? 'maa' : posix.basename(path));
    imports.set(alias, path);
  }
  for (const decl of root.namedChildren) {
    if (decl.type === 'type_declaration') {
      for (const spec of decl.descendantsOfType('type_spec')) {
        const type = field(spec, 'type');
        if (type?.type === 'struct_type') tags.set(field(spec, 'name')?.text, fields(type));
      }
    } else if (decl.type === 'const_declaration' || decl.type === 'var_declaration') {
      for (const spec of decl.descendantsOfType(['const_spec', 'var_spec'])) {
        const vals = children(field(spec, 'value'));
        spec.childrenForFieldName('name').forEach((name, i) => globals.set(name.text, expr(vals[i])));
      }
    } else if (['method_declaration', 'function_declaration'].includes(decl.type)) {
      const body = field(decl, 'body');
      if (!body) continue;
      const name = field(decl, 'name')?.text;
      const receiver =
        argumentsOf(field(decl, 'receiver'))[0] ??
        (field(decl, 'receiver')
          ? { name: '', type: typeName(field(field(decl, 'receiver').firstNamedChild, 'type')) }
          : null);
      const args = argumentsOf(field(decl, 'parameters'));
      const fn = {
        unit,
        name,
        owner: receiver?.type,
        args,
        line: lines(decl),
        calls: [],
        locals: new Map(),
        types: new Map([...args, ...(receiver ? [receiver] : [])].map((x) => [x.name, x.type])),
        returns: [],
        result: typeName(field(decl, 'result')).replace(/^\(\s*\*?([^,]+),.*$/s, '$1'),
        wrappers: new Map(),
        simple: body.namedChildCount <= 1 && /^\{\s*return\s+(?:true|false)\s*\}$/.test(body.text),
      };
      functions.push(fn);
      const add = (key, value, at) => {
        if (!key || key === '_' || !value) return;
        if (!fn.locals.has(key)) fn.locals.set(key, []);
        fn.locals.get(key).push({ value, at });
      };
      const wanted = [
        'var_spec',
        'const_spec',
        'short_var_declaration',
        'assignment_statement',
        'range_clause',
        'call_expression',
        'return_statement',
        'for_statement',
        'if_statement',
        'expression_switch_statement',
        'type_switch_statement',
        'select_statement',
      ];
      let blocks = [];
      for (const n of body.descendantsOfType(wanted)) {
        while (blocks.length && blocks.at(-1).end <= n.startIndex) blocks.pop();
        if (n.type === 'call_expression') {
          const call = expr(n);
          call.conditional = blocks.some((b) => n.startIndex >= b.body);
          call.inCondition = blocks.length > 0 && !call.conditional;
          // A mutation in an if initializer can be on a path after a guard.
          // Keep both successors if this execution path is uncertain.
          call.guarded = blocks.length > 0;
          call.loop = blocks.some((b) => b.loop);
          call.dataLoop = blocks.some((b) => b.dataLoop);
          fn.calls.push(call);
          if (call.name === 'copy' && call.args[0]?.k === 'var')
            add(call.args[0].name, call.args[1], n.endIndex);

          if (call.name === 'Unmarshal' && call.args[1]?.k === 'var') {
            const variable = call.args[1].name;
            const source = field(n, 'arguments')?.firstNamedChild?.text;
            if (source) {
              add(
                variable,
                {
                  k: 'decode',
                  source: call.args[0],
                  custom: /Custom(?:Action|Recognition)Param/.test(source),
                  type: fn.types.get(variable),
                },
                n.endIndex,
              );
            }
          }
          continue;
        }
        if (n.type === 'return_statement') {
          const val = expr(n.firstNamedChild?.firstNamedChild);
          if (val) fn.returns.push(val);
          continue;
        }
        if (n.type === 'range_clause') {
          const keys = children(field(n, 'left'));
          keys.forEach((key, i) =>
            add(key.text, { k: 'range', source: expr(field(n, 'right')), key: i === 0 }, n.endIndex),
          );
          continue;
        }
        if (n.type.endsWith('_statement') && n.type !== 'assignment_statement') {
          const loop = n.type === 'for_statement';
          blocks.push({
            end: n.endIndex,
            body: field(n, 'body')?.startIndex ?? field(n, 'consequence')?.startIndex ?? n.startIndex,
            loop,
            dataLoop: loop && n.firstNamedChild?.type !== 'range_clause',
          });
          continue;
        }
        const left = field(n, 'left');
        const names = left ? children(left) : n.childrenForFieldName('name');
        const vals = children(field(n, 'right') ?? field(n, 'value'));
        const type = field(n, 'type');
        names.forEach((id, i) => {
          const rhs = vals[i];
          if (type) fn.types.set(id.text, type.type === 'struct_type' ? fields(type) : typeName(type));
          if (rhs?.type === 'func_literal') {
            const reg = rhs
              .descendantsOfType('call_expression')
              .find((x) => /RegisterCustom(Action|Recognition)$/.test(field(x, 'function')?.text ?? ''));
            if (reg) fn.wrappers.set(id.text, tail(field(reg, 'function').text));
          } else if (rhs) add(id.text, expr(rhs), n.endIndex);
        });
      }
    }
  }
  return unit;
}

function link(units) {
  const groups = new Map();
  function group(dir) {
    let g = groups.get(dir);
    if (!g) {
      g = { globals: new Map(), tags: new Map(), methods: new Map(), members: new Map() };
      groups.set(dir, g);
    }
    return g;
  }
  const all = units.flatMap((u) => u.functions);
  for (const unit of units) {
    const g = group(unit.directory);
    for (const [key, e] of unit.globals) g.globals.set(key, e);
    for (const [key, t] of unit.tags) g.tags.set(key, t);
    for (const f of unit.functions) {
      g.methods.set(f.owner ? f.owner + '.' + f.name : f.name, f);
      for (const [name, values] of f.locals) {
        if (!name.includes('.')) continue;
        for (const { value } of values)
          if (value.k === 'collection' && value.type?.startsWith('map[')) {
            g.members.set((f.owner ?? '') + '.' + tail(name), value);
          }
      }
    }
  }
  for (const unit of units) {
    unit.g = groups.get(unit.directory);
    unit.packages = new Map();
    for (const [name, path] of unit.imports) {
      if (!path.includes('/')) continue;
      const matches = [...groups.keys()].filter(
        (dir) => path.endsWith('/' + dir) || dir.endsWith('/' + path) || dir === path,
      );
      if (!matches.length) {
        const candidates = [...groups.keys()].filter((dir) => posix.basename(dir) === posix.basename(path));
        if (candidates.length === 1) matches.push(candidates[0]);
      }
      if (matches.length === 1) unit.packages.set(name, groups.get(matches[0]));
    }
  }
  function getFunction(fn, call) {
    if (!call.fn.includes('.')) return fn.unit.g.methods.get(call.fn);
    const obj = call.fn.slice(0, -call.name.length - 1);
    if (fn.unit.imports.has(obj)) return fn.unit.packages.get(obj)?.methods.get(call.name);
    const type = fn.types.get(obj);
    if (typeof type === 'string') {
      const g = type.includes('.') ? fn.unit.packages.get(type.split('.')[0]) : fn.unit.g;
      return g?.methods.get(tail(type) + '.' + call.name);
    }
  }
  for (const fn of all) {
    for (const c of fn.calls) {
      c.callee = getFunction(fn, c);
      if (c.callee) continue;
      const receiver = c.fn.slice(0, -c.name.length - 1);
      const t = fn.types.get(receiver);
      if (
        sdk.has(c.name) &&
        c.fn.includes('.') &&
        !fn.unit.imports.has(receiver) &&
        (!t || /(?:^|\.)(Context|Tasker|Session)$/.test(t))
      ) {
        c.op = sdk.get(c.name);
        fn.active = true;
      }
      if (
        /^Post(Click|Swipe|TouchDown|TouchMove|TouchUp|InputText|ClickKey|Scroll|KeyDown|KeyUp|StartApp|StopApp)$/.test(
          c.name,
        )
      ) {
        fn.controller = true;
        c.op = 'controller';
      }
    }
  }
  // Keep only the backward slice of helpers that can reach framework effects.
  let changed;
  do {
    changed = false;
    for (const f of all)
      if (!f.active && (f.controller || f.calls.some((c) => c.callee?.active))) {
        f.active = true;
        changed = true;
      }
  } while (changed);
  return all;
}

function literal(value) {
  if (value?.k === 'literal') return value.value;
  return undefined;
}

const unknown = { values: [], origin: 'computed' };
const known = (v, origin = 'code', tags) => ({ values: [v], origin, tags });
const sourceOf = (a, b) => (a?.origin === 'param' || b?.origin === 'param' ? 'param' : 'code');
const cap = 256;
const values = (xs, origin, tags) => ({ values: xs.slice(0, cap), origin, tags });
function run(root, params, ctx) {
  let budget = 18000,
    incomplete = !root,
    control = false,
    useful = false,
    utility = false;
  const effects = [],
    stack = new Set();
  function evalExpr(e, fn, scope, depth = 0) {
    if (!e) return unknown;
    if (++depth > 36 || --budget < 0) {
      incomplete = true;
      return unknown;
    }
    const ev = (x) => evalExpr(x, fn, scope, depth);
    switch (e.k) {
      case 'literal':
        return known(e.value);
      case 'var': {
        const def = fn.locals.get(e.name)?.findLast((d) => d.at <= e.at);
        if (def) return ev(def.value);
        if (scope.has(e.name)) return scope.get(e.name);
        return ev(fn.unit.g.globals.get(e.name));
      }
      case 'decode': {
        const input = e.custom ? known(params, 'param') : ev(e.source);
        const tags = e.type instanceof Map ? e.type : fn.unit.g.tags.get(e.type);
        return values(input.values, input.origin, tags);
      }
      case 'field': {
        if (['CustomActionParam', 'CustomRecognitionParam'].includes(e.name)) return known(params, 'param');
        if (
          ['CurrentTaskName', 'NodeName'].includes(e.name) &&
          e.base?.k === 'var' &&
          /Custom(Action|Recognition)Arg$/.test(fn.types.get(e.base.name))
        )
          return known(ctx.node, 'param');
        const lib = fn.unit.packages.get(e.base?.name);
        if (lib && lib.globals.has(e.name)) return ev(lib.globals.get(e.name));
        const base = ev(e.base),
          key = base.tags?.get(e.name) ?? e.name;
        const found = [];
        for (const v of base.values)
          if (v != null && typeof v === 'object') {
            const actual = Object.hasOwn(v, key)
              ? key
              : Object.keys(v).find((k) => k.toLowerCase() === key.toLowerCase());
            if (actual !== undefined) found.push(v[actual]);
          }
        return values(found, base.origin);
      }
      case 'at': {
        const base = ev(e.base),
          i = ev(e.index);
        return values(
          base.values.flatMap((v) =>
            v == null ? [] : i.values.filter((k) => Object.hasOwn(v, k)).map((k) => v[k]),
          ),
          sourceOf(base, i),
        );
      }
      case 'add': {
        const a = ev(e.a),
          b = ev(e.b);
        if (a.values.length * b.values.length > cap) {
          incomplete = true;
          return unknown;
        }
        return values(
          a.values.flatMap((x) =>
            b.values
              .filter((y) => typeof x === 'string' && typeof y === 'string' && x.length + y.length < 2048)
              .map((y) => x + y),
          ),
          sourceOf(a, b),
        );
      }
      case 'range': {
        const items = ev(e.source),
          out = [];
        for (const x of items.values) {
          if (!x || typeof x !== 'object') continue;
          out.push(...(e.key ? Object.keys(x) : Object.values(x)).slice(0, cap + 1));
          if (out.length > cap) {
            incomplete = true;
            break;
          }
        }
        return values(out, items.origin);
      }
      case 'collection': {
        const obj = e.items.some(([k]) => k) || e.type?.startsWith('map[') ? Object.create(null) : [];
        let origin = 'code';
        for (const [key, item] of e.items.slice(0, cap)) {
          const a = ev(item);
          origin = sourceOf(a, { origin });
          if (key) {
            const k = ev(key).values[0] ?? key.name;
            if (typeof k === 'string') obj[k] = a.values[0];
          } else if (Array.isArray(obj)) obj.push(a.values[0]);
        }
        if (e.items.length > cap) incomplete = true;
        return known(obj, origin);
      }
      case 'call': {
        if (['string', 'TrimSpace', '[]byte', 'Clone', 'append', 'Sprintf', 'Join'].includes(e.name)) {
          const a = ev(e.args[0]);
          if (e.name === 'append') {
            const b = ev(e.args[1]);
            return known([...a.values.flat(1), ...b.values.flat(1)].slice(0, cap), sourceOf(a, b));
          }
          if (e.name === 'Sprintf') {
            const b = ev(e.args[1]),
              fmt = a.values[0];
            if (typeof fmt !== 'string' || !/^([^%]*%s[^%]*)$/.test(fmt)) return unknown;
            return values(
              b.values.filter((x) => typeof x === 'string').map((x) => fmt.replace('%s', () => x)),
              sourceOf(a, b),
            );
          }
          if (e.name === 'Join') return unknown;
          return a;
        }

        if (e.callee) {
          const child = e.callee,
            bound = bind(child, e.args.map(ev));
          // Prefer the populated struct returned on the success path over a zero value.
          let out = unknown;
          for (const ret of child.returns) {
            if (ret.k === 'var' && ret.name === 'nil') continue;
            const v = evalExpr(ret, child, bound, depth + 1);
            if (v.values.length) out = v;
          }
          return out;
        }
      }
    }
    return unknown;
  }
  function bind(fn, args) {
    return new Map(
      fn.args.map(({ name, type }, i) => {
        const value = args[i] ?? unknown;
        return [name, { ...value, tags: value.tags ?? fn.unit.g.tags.get(type) }];
      }),
    );
  }
  function invoke(fn, scope, branch = false, loop = false) {
    if (!fn || stack.has(fn) || stack.size >= 20 || --budget < 0) {
      incomplete = true;
      return;
    }
    stack.add(fn);

    for (const c of fn.calls) {
      if (budget <= 0 || effects.length >= 1024) {
        incomplete = true;
        break;
      }
      if (['ClearHitCount', 'GetHitCount'].includes(c.name)) utility = true;
      if (!c.op && !c.callee?.active) continue;
      const ev = (x) => evalExpr(x, fn, scope);
      const conditional = branch || c.conditional || c.guarded,
        repeat = loop || c.dataLoop;
      if (c.callee) {
        invoke(c.callee, bind(c.callee, c.args.map(ev)), conditional, repeat);
        continue;
      }
      if (c.op === 'controller') {
        useful = true;
        effects.push({
          op: c.op,
          target: c.name,
          file: fn.unit.file,
          line: c.line,
          origin: 'code',
          conditional,
        });
        if (repeat) control = true;
        continue;
      }
      const first = ev(c.args[0]);
      const base = {
        op: c.op,
        file: fn.unit.file,
        line: c.line,
        origin: first.origin,
        conditional,
        dynamic: c.args[0]?.k !== 'literal',
      };
      if (c.op === 'override') {
        const patch = first.values[0];
        effects.push({ ...base, target: null, override: patch });
        if (!patch) incomplete = true;
        if (Object.values(patch ?? {}).some((v) => v?.next || v?.on_error)) control = true;
        continue;
      }
      const targets = [...new Set(first.values.filter((x) => typeof x === 'string' && x))];
      if (!targets.length) targets.push(null);
      for (const target of targets) {
        const item = { ...base, target };
        if (c.op === 'next' || c.op === 'anchor') {
          const second = ev(c.args[1]);
          item.next = c.op === 'anchor' ? second.values : second.values[0];
          control = true;
        } else {
          const override = ev(c.args[c.op === 'recognition' ? 2 : c.op === 'action' ? 3 : 1]).values[0];
          if (override && typeof override === 'object' && !Array.isArray(override)) item.override = override;
          if (c.op === 'action' && target) {
            const pipeline = c.args[3];
            const builderUsesFocus = fn.calls.some((add) => {
              if (
                add.name !== 'AddNode' ||
                add.at >= c.at ||
                pipeline?.k !== 'var' ||
                add.fn.split('.')[0] !== pipeline.name
              )
                return false;
              const arg = add.args[0];
              let part =
                arg?.k === 'var' ? fn.locals.get(arg.name)?.findLast((x) => x.at <= add.at)?.value : arg;
              let focusOnly = false;
              while (part?.k === 'call') {
                if (part.name === 'NewNode') return focusOnly && ev(part.args[0]).values[0] === target;
                if (part.name === 'SetFocus') focusOnly = true;
                else if (!['SetPreDelay', 'SetPostDelay', 'SetRateLimit'].includes(part.name)) return false;
                part = part.receiver;
              }
              return false;
            });
            if (
              builderUsesFocus ||
              (override?.[target]?.focus &&
                ['DoNothing', undefined].includes(override[target].action?.type ?? override[target].action))
            )
              item.op = 'notify';
          }
          if (
            item.op !== 'notify' &&
            (repeat ||
              (c.loop && first.origin === 'code') ||
              (conditional && first.origin !== 'param' && (!c.inCondition || branch)))
          )
            control = true;
        }
        if (item.op !== 'notify' && !(first.origin === 'param' && ['task', 'postTask'].includes(item.op)))
          useful = true;
        effects.push(item);
      }
    }
    stack.delete(fn);
  }
  if (root) invoke(root, new Map());
  const operations = effects.filter((e) => !['notify', 'override'].includes(e.op));
  control ||= new Set(operations.map((e) => e.file + ':' + e.line)).size > 1;
  const transparent = !!(
    !incomplete &&
    !control &&
    !useful &&
    (operations.length > 0 || root?.simple || utility)
  );
  return { effects, control, transparent, incomplete };
}

// A controller identifies the host only for platform-specific backends.
// Leave other targets and unrecognized build expressions ambiguous.
function eligible(unit, host) {
  if (!host) return true;
  const suffix = unit.file.match(/_(windows|linux|darwin|android)(?:_(?:amd64|arm64|386|arm))?\.go$/)?.[1];
  if (suffix && suffix !== host) return false;
  if (!unit.build) return true;
  return unit.build.split('||').some((part) =>
    part.split('&&').every((term) => {
      const m = term.trim().match(/^(!?)(windows|linux|darwin|android)$/);
      return !m || (m[2] === host) !== !!m[1];
    }),
  );
}

export function createGoIndex(host) {
  const units = [];
  return {
    visit({ path, root }) {
      const unit = syntax(path, root);
      if (eligible(unit, host)) units.push(unit);
    },
    finish() {
      link(units);
      const out = [],
        seen = new Set();
      for (const unit of units)
        for (const fn of unit.functions)
          for (const c of fn.calls) {
            const match = (fn.wrappers.get(c.fn) ?? c.name).match(/RegisterCustom(Action|Recognition)$/);
            if (!match) continue;
            const resolve = (e) =>
              e?.k === 'var'
                ? (fn.locals.get(e.name)?.findLast((x) => x.at <= e.at)?.value ?? unit.g.globals.get(e.name))
                : e;
            const [key, runner] = c.args.map(resolve);
            let pairs = [[key, runner]];
            if (
              key?.k === 'range' &&
              runner?.k === 'range' &&
              key.key &&
              !runner.key &&
              key.source === runner.source
            ) {
              const source = resolve(key.source);
              const registry =
                source?.k === 'field' ? unit.g.members.get((fn.owner ?? '') + '.' + source.name) : source;
              pairs = registry?.items ?? [];
            }
            for (const [k, v] of pairs) {
              const name = literal(k);
              const type = v?.type ?? v?.callee?.result ?? (v?.fn === 'new' ? v.args[0]?.name : undefined);
              if (typeof name !== 'string' || !type) continue;
              const group = type.includes('.')
                ? unit.packages.get(type.split('.')[0])
                : (v?.callee?.unit.g ?? unit.g);
              const method =
                group?.methods.get(tail(type) + '.Run') ?? group?.methods.get(tail(type) + '.Analyze');
              const kind = match[1].toLowerCase();
              const signature = JSON.stringify([
                name,
                kind,
                method?.unit.file ?? unit.file,
                method?.line ?? c.line,
              ]);
              if (seen.has(signature)) continue;
              seen.add(signature);
              out.push({
                kind,
                name,
                file: unit.file,
                line: c.line,
                bound: !!method,
                build: unit.build,
                resolve: (params = {}, ctx = {}) => run(method, params, ctx),
              });
            }
          }
      return out;
    },
  };
}
