import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFiles } from '../src/parser.js';
import { createScriptIndex } from '../src/scripts.js';

async function index(files) {
  const ix = createScriptIndex();
  const stats = await parseFiles(
    Object.entries(files).map(([path, source]) => ({ path, source })),
    ix.visit,
  );
  assert.deepEqual(stats.partial, []);
  return ix.finish();
}
test('Python resolves imported decoders, arbitrary names, typed args and a loop', async () => {
  const [reg] = await index({
    'agent/store.py': 'import json\ndef decode(raw):\n    return json.loads(raw)\n',
    'agent/steps.py': [
      'from store import decode as read',
      '@AgentServer.custom_action("Forward")',
      'class Bridge(CustomAction):',
      '    def run(self, ctx: Context, arg: CustomAction.RunArg):',
      '        config = read(arg.custom_action_param)',
      '        for i, suffix in enumerate(config.get("routes", [])):',
      '            self.send(ctx, "Job" + suffix)',
      '    def send(self, target, name):',
      '        target.run_task(name, {name: {"next": []}})',
      '        unrelated.run_task("unreachable")',
      '        # ctx.run_task("dead")',
    ].join('\n'),
  });
  const r = reg.resolve({ routes: ['A', 'B'] }, { node: 'N' });
  assert.deepEqual(
    r.effects.map((x) => x.target),
    ['JobA', 'JobB'],
  );
  assert.equal(r.transparent, true);
  assert.deepEqual(r.effects[0].override.JobA.next, []);
});
test('Python distinguishes methods, unknown data, loops and utility API', async () => {
  const [reg, reset] = await index({
    'a.py': [
      '@AgentServer.custom_recognition("Probe")',
      'class Check:',
      '    def analyze(self, context, argv):',
      '        while ready():',
      '            context.run_recognition("Match", image)',
      '            context.run_action(guess(), rect, detail)',
      '        context.tasker.post_task(entry="Done")',
      '@AgentServer.custom_action("Reset")',
      'class Reset:',
      '    def run(self, context, argv):',
      '        context.clear_hit_count("Match")',
    ].join('\n'),
  });
  const result = reg.resolve({}, {});
  assert.deepEqual(
    result.effects.map((x) => [x.op, x.target]),
    [
      ['recognition', 'Match'],
      ['action', null],
      ['postTask', 'Done'],
    ],
  );
  assert.ok(result.control);
  assert.equal(reset.resolve({}, {}).effects.length, 0);
});
for (const ext of ['js', 'ts', 'tsx'])
  test(ext + ' callback binding and helper dispatch', async () => {
    const [reg] = await index({
      ['a.' + ext]:
        'const id = "Forward"; function go(c, target){ c.run_task(target) } resource.register_custom_action(id, async (arg) => { const tasks = JSON.parse(arg.param); for (const t of tasks) go(arg.context,t); });',
    });
    assert.deepEqual(
      reg.resolve(['A', 'B'], {}).effects.map((x) => x.target),
      ['A', 'B'],
    );
  });

test('Python inherited implementations and controller API are separate from Pipeline calls', async () => {
  const [reg] = await index({
    'impl.py': [
      'class Parent:',
      '    def analyze(self, context, argv):',
      '        context.tasker.controller.post_click(0, 1)',
      '        context.run_recognition("Read", image)',
      '@AgentServer.custom_recognition("Public")',
      'class Leaf(Parent):',
      '    pass',
    ].join('\n'),
  });
  assert.deepEqual(
    reg.resolve().effects.map((e) => e.op),
    ['controller', 'recognition'],
  );
});

test('generic base and overridden helper in a derived recognition class', async () => {
  const [reg] = await index({
    'probe.py': [
      'class Core:',
      '    def analyze(self, context, argv):',
      '        return self.read(context)',
      'class Wrapper(Core):',
      '    pass',
      '@AgentServer.custom_recognition("Overlay")',
      'class Select(Wrapper[str]):',
      '    def read(self, ctx):',
      '        return ctx.run_recognition("Ready", image)',
      '        ctx.run_task("Unreachable")',
    ].join('\n'),
  });
  assert.deepEqual(
    reg.resolve().effects.map((e) => e.target),
    ['Ready'],
  );
});

test('a helper returning in an exception handler does not hide the later success path', async () => {
  const [r] = await index({
    'run.py': [
      '@AgentServer.custom_action("Work")',
      'class Work:',
      '    def run(self, context, argv):',
      '        try:',
      '            x=json.loads(argv.custom_action_param)',
      '        except ValueError:',
      '            return False',
      '        context.run_task(x["route"])',
    ].join('\n'),
  });
  assert.equal(r.resolve({ route: 'Begin' }).effects[0].target, 'Begin');
});
