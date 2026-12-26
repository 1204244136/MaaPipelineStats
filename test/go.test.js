import assert from 'node:assert/strict';
import test from 'node:test';
import { createGoIndex } from '../src/go.js';
import { parseFiles } from '../src/parser.js';

async function analyze(source) {
  const index = createGoIndex();
  await parseFiles([{ path: 'pkg/action.go', source }], (hit) => index.visit(hit));
  return index.finish();
}

test('tracks named targets and parameter objects through helpers', async () => {
  const [reg] = await analyze(`package sample
import maa "github.com/MaaXYZ/maa-framework-go/v4"
type Params struct { Tasks []string \`json:"tasks"\`; Prefix string \`json:"prefix"\` }
type Runner struct{}
func (r *Runner) Run(ctx *maa.Context, arg *maa.CustomActionArg) bool {
 var p Params
 _ = json.Unmarshal([]byte(arg.CustomActionParam), &p)
 run(ctx, p.Tasks, p.Prefix)
 return true
}
func run(ctx *maa.Context, tasks []string, prefix string) {
 for _, task := range tasks { child(ctx, prefix + task) }
}
func child(ctx *maa.Context, name string) { ctx.RunTask(name) }
func init() { maa.AgentServerRegisterCustomAction("Generic", &Runner{}) }
`);
  assert.equal(reg.name, 'Generic');
  const result = reg.resolve({ tasks: ['A', 'B'], prefix: 'P' });
  assert.deepEqual(
    result.effects.map((x) => x.target),
    ['PA', 'PB'],
  );
  assert.ok(result.effects.every((e) => e.origin === 'param' && e.conditional));
});

test('finds direct and variable-backed RunTask calls without a callback', async () => {
  const [reg] = await analyze(`package sample
import maa "github.com/MaaXYZ/maa-framework-go/v4"
type Runner struct{}
func (r *Runner) Run(ctx *maa.Context, arg *maa.CustomActionArg) bool {
 names := []string{"One", "Two"}
 for _, name := range names { ctx.RunTask(name) }
 ctx.RunTask("FinishLocal")
 return true
}
func init() { maa.AgentServerRegisterCustomAction("Close", &Runner{}) }
`);
  const effects = reg.resolve().effects;
  assert.deepEqual(
    effects.map((x) => x.target),
    ['One', 'Two', 'FinishLocal'],
  );
  assert.equal(effects[0].dynamic, true);
  assert.equal(effects[0].conditional, true);
});

test('keeps a registered runner with no pipeline callback as transparent', async () => {
  const [reg] = await analyze(`package sample
import maa "github.com/MaaXYZ/maa-framework-go/v4"
type Runner struct{}
func (r *Runner) Run(ctx *maa.Context, arg *maa.CustomActionArg) bool { return true }
func init() { maa.AgentServerRegisterCustomAction("FinishLocal", &Runner{}) }
`);
  assert.equal(reg.name, 'FinishLocal');
  assert.deepEqual(reg.resolve().effects, []);
  assert.equal(reg.resolve().transparent, true);
});

test('map registrations retain constructor scope and merge duplicate bindings to the same implementation', async () => {
  const index = createGoIndex('windows');
  await parseFiles(
    [
      {
        path: 'internal/probe/check.go',
        source: [
          'package probe',
          'type Check struct{}',
          'func Build() *Check { return &Check{} }',
          'func (r *Check) Run(ctx *maa.Context, arg *maa.CustomRecognitionArg) bool { ctx.RunRecognition("CheckOnce", img); return true }',
        ].join('\n'),
      },
      {
        path: 'internal/host/runtime.go',
        source: [
          'package host',
          'import "example.org/core/internal/probe"',
          'type Service struct { tests map[string]maa.CustomRecognitionRunner }',
          'func (s *Service) init(){s.tests=map[string]maa.CustomRecognitionRunner{"Inspect":probe.Build()}}',
          'func (s *Service) bind(){for key, cb:=range s.tests { resource.RegisterCustomRecognition(key,cb) }}',
          'func (s *Service) serve(){for n, instance:=range s.tests { maa.AgentServerRegisterCustomRecognition(n,instance) }}',
        ].join('\n'),
      },
      {
        path: 'internal/host/other.go',
        source:
          '//go:build linux && !android\n\npackage host\nfunc init(){maa.AgentServerRegisterCustomRecognition("Inspect",&Other{})}',
      },
    ],
    index.visit,
  );
  const regs = index.finish();
  assert.equal(regs.length, 1);
  assert.equal(regs[0].name, 'Inspect');
  assert.equal(regs[0].resolve().effects[0].target, 'CheckOnce');
});
test('Go builder distinguishes focus-only temporary nodes from named calls', async () => {
  const [reg] = await analyze(
    [
      'package helpers',
      'type Sender struct{}',
      'const id = "Message"',
      'func (s *Sender) Run(ctx *maa.Context, arg *maa.CustomActionArg) bool {',
      ' p := maa.NewPipeline()',
      ' n := maa.NewNode(id).',
      '   SetFocus(text).',
      '   SetPostDelay(0)',
      ' p.AddNode(n)',
      ' ctx.RunAction(id, box, "", p)',
      ' ctx.RunAction("Notice",box,"",nil)',
      'return true',
      '}',
      'func register(){maa.AgentServerRegisterCustomAction("Any", &Sender{})}',
    ].join('\n'),
  );
  assert.deepEqual(
    reg.resolve().effects.map((x) => x.op),
    ['notify', 'action'],
  );
});

test('Go preserves parameter origin through a filtered, copied and sliced collection', async () => {
  const [reg] = await analyze(
    [
      'package filter',
      'type Steps struct{ Values []string }',
      'type Bridge struct{}',
      'func (b *Bridge) Run(c *maa.Context, arg *maa.CustomActionArg) bool {',
      ' var spec Steps',
      ' json.Unmarshal([]byte(arg.CustomActionParam), &spec)',
      ' all := spec.Values',
      ' kept:=make([]string,0,len(all))',
      ' for _, v:=range all { if ok(v) {kept=append(kept,v)} }',
      ' all=kept',
      ' if shuffle { tmp:=make([]string,len(all));copy(tmp,all);all=tmp[:count] }',
      ' for _, entry:=range all { c.RunTask(entry) }',
      ' return true',
      '}',
      'func init(){maa.AgentServerRegisterCustomAction("Deck",&Bridge{})}',
    ].join('\n'),
  );
  const r = reg.resolve({ values: ['Blue', 'Green'] });
  assert.deepEqual(
    r.effects.map((x) => x.target),
    ['Blue', 'Green'],
  );
  assert.ok(r.transparent);
});

const runner = async (body, helpers = '', params = {}) => {
  const [reg] = await analyze(
    'package example\ntype Act struct{}\n' +
      helpers +
      '\nfunc (a *Act) Run(ctx *maa.Context, arg *maa.CustomActionArg) bool {\n' +
      body +
      '\nreturn true\n}\nfunc init(){maa.AgentServerRegisterCustomAction("Run",&Act{})}',
  );
  return reg.resolve(params, { node: 'Start' }).effects;
};
test('Go combines typed format operands, fixed arrays and nested tags', async () => {
  const effects = await runner(
    'var p Params\njson.Unmarshal([]byte(arg.CustomActionParam),&p)\nvar slots [size]int\nfor i := range slots { for _,color:=range []string{"R","B"} {ctx.RunRecognition(fmt.Sprintf("%s%d%s%%",p.Data.Key,i+1,color), img)} }\nctx.RunAction(fmt.Sprintf("%q",p.Data.Key),box,"",nil)',
    'const size=2\ntype Params struct{Data Inner \x60json:"group"\x60 }\ntype Inner struct{Key string \x60json:"prefix"\x60 }',
    { group: { prefix: 'Slot' } },
  );
  assert.deepEqual(
    effects.map((e) => e.target),
    ['Slot1R%', 'Slot1B%', 'Slot2R%', 'Slot2B%', null],
  );
});
test('Go excludes guarded zero values and preserves unknown map options as candidates', async () => {
  const effects = await runner(
    'i:=pick()\nif i==0{return false}\nctx.RunTask("Task"+strconv.Itoa(i))\nctx.RunTask(map[string]string{"a":"First","b":"Last"}[getKey()])\nctx.OverrideNext(arg.CurrentTaskName,[]maa.NextItem{{Name:"Done"}})',
    'func pick() int {if ok{return 0};return 2}',
  );
  assert.deepEqual(
    effects.map((e) => e.target),
    ['Task2', null, 'Start'],
  );
  assert.deepEqual(effects[1].possibleTargets, ['First', 'Last']);
  assert.deepEqual(effects[2].next, ['Done']);
});
test('Go binds a helper callback parameter to the iterated values', async () => {
  const effects = await runner(
    'each(func(name string){ ctx.RunRecognition(name+"OCR", img) })',
    'func each(cb func(string)){for _,s:=range []string{"Left","Right"}{cb(s)}}',
  );
  assert.deepEqual(
    effects.map((e) => e.target),
    ['LeftOCR', 'RightOCR'],
  );
});

test('Go preserves route alternatives without adding unconditional edges', async () => {
  const [e] = await runner(
    'ctx.OverrideNext(arg.CurrentTaskName, []maa.NextItem{{Name:choice()}})',
    'func choice() string {if enabled{return "Left"};return "Right"}',
  );
  assert.equal(e.next, undefined);
  assert.deepEqual(e.routeCandidates, ['Left', 'Right']);
});
test('Go marks a filter inside a parameter iteration, without marking straight forwarding', async () => {
  const effects = await runner(
    'var p Params\njson.Unmarshal([]byte(arg.CustomActionParam), &p)\nfor _,job:=range p.Jobs { ctx.RunTask(job); if eligible(job){ctx.RunTask(job)} }',
    'type Params struct { Jobs []string }',
    { Jobs: ['One'] },
  );
  assert.equal(effects[0].decision, false);
  assert.equal(effects[1].decision, true);
});
