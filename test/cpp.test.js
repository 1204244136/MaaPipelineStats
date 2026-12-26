import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFiles } from '../src/parser.js';
import { createCppIndex } from '../src/cpp.js';
async function fixture(src) {
  const index = createCppIndex();
  await parseFiles([{ path: 'runner.cpp', source: src }], index.visit);
  return index.finish();
}
test('C++ recovers a parameter array through output references, loops and an injected next', async () => {
  const [reg] = await fixture(
    [
      'constexpr const char* rootKey = "Bridge";',
      'bool unpack(const char* blob, std::vector<std::string>& dest){auto p=json::parse(blob); const auto& a=p->at("routes").as_array(); for(const auto& i:a){dest.push_back(i.as_string());}return true;}',
      'std::string build(const std::vector<std::string>& jobs){json::array a; for(const auto& i:jobs){a.emplace_back(i);} json::object n; n["next"]=std::move(a);json::object o;o[rootKey]=std::move(n);return json::value(std::move(o)).dumps();}',
      'bool start(MaaContext* c, int t, const char* n, const char* name, const char* raw){std::vector<std::string> a;if(!unpack(raw,a))return false;const auto cfg=build(a);while(alive()){MaaContextRunTask(c,rootKey,cfg.c_str());}return true;}',
      'void init(){MaaAgentServerRegisterCustomAction("Relay",start,nullptr);}',
    ].join('\n'),
  );
  const result = reg.resolve({ routes: ['First', 'Last'] });
  assert.equal(result.effects.length, 1);
  assert.equal(result.effects[0].line, 4);
  assert.deepEqual(result.effects[0].override?.Bridge.next, ['First', 'Last']);
  assert.ok(result.control);
});
test('C++ uses effective operation fields to distinguish notifications from business names', async () => {
  const [reg] = await fixture(
    [
      'void publish(MaaContext* c){ json::object tmp {{"focus", "hello"},{"pre_delay",0}}; const auto s=json::value(json::object {{"Info",tmp}}).dumps(); MaaContextRunAction(c,"Info",s.c_str(),nullptr,""); }',
      'bool cb(MaaContext* c){publish(c); MaaContextRunAction(c,"NoticeBusiness","{}",nullptr,"");return true;}',
      'void init(){MaaResourceRegisterCustomAction(resource,"Action",cb,nullptr);}',
    ].join('\n'),
  );
  assert.deepEqual(
    reg.resolve().effects.map((x) => [x.op, x.target]),
    [
      ['notify', 'Info'],
      ['action', 'NoticeBusiness'],
    ],
  );
});

test('framework calling convention preserves the correct implementation and line number', async () => {
  const [reg] = await fixture(
    'namespace pack {\nMaaBool MAA_CALL Probe(MaaContext* c){ MaaContextRunRecognition(c,"Text","{}",img); return true; }\n}\nvoid bind(){MaaAgentServerRegisterCustomRecognition("Read",pack::Probe,nullptr);}',
  );
  assert.equal(reg.bound, true);
  assert.equal(reg.resolve().effects[0].line, 2);
});

test('C++ controller effects retain loop context through helpers', async () => {
  const [reg] = await fixture(
    'void moveOne(MaaController* c){MaaControllerPostClick(c,1,2);} bool start(MaaController* c){while(alive()){moveOne(c);}return true;} void init(){MaaAgentServerRegisterCustomAction("Worker",start,nullptr);}',
  );
  const result = reg.resolve();
  assert.equal(result.effects[0].op, 'controller');
  assert.equal(result.effects[0].repeated, true);
});

test('a controller-heavy helper does not consume the Pipeline callback budget', async () => {
  const [reg] = await fixture(
    'void send(MaaController* c){MaaControllerPostClick(c,1,2);} void motion(MaaController* c){' +
      'send(c);'.repeat(1100) +
      '} bool start(MaaContext* c){motion(controller);MaaContextRunTask(c,"After",nullptr);return true;} void init(){MaaAgentServerRegisterCustomAction("Worker",start,nullptr);}',
  );
  const r = reg.resolve();
  assert.ok(r.effects.some((e) => e.target === 'After'));
  assert.equal(r.effects.filter((e) => e.op === 'controller').length, 1);
  assert.equal(r.incomplete, false);
});
