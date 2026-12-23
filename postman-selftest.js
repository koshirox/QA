const assert = require("node:assert/strict");
const vm = require("node:vm");
const collection = require("./petstore-checks.json");

// Локальная имитация только тех методов pm, которые использует коллекция.
function run(item, query, code, body, brokenJson = false) {
  const results = [];
  const test = (name, fn) => {
    try { fn(); results.push({name, state: "PASS"}); }
    catch (e) { results.push({name, state: "FAIL"}); }
  };
  test.skip = name => results.push({name, state: "SKIP"});
  const pm = {
    request: { url: { query: { all: () => query } } },
    variables: { replaceIn: v => v },
    response: {
      code, json: () => { if (brokenJson) throw new Error("JSON"); return body; },
      to: { have: { status: expected => assert.equal(code, expected) } }
    },
    test, expect: actual => ({to: {equal: expected => assert.equal(actual, expected)}})
  };
  vm.runInNewContext(item.event[0].script.exec.join("\n"), {pm});
  return results;
}
const status = value => [{key:"status", value}];
const available = collection.item[0], sold = collection.item[1], banana = collection.item[2];
const scenarios = [
  ["available: корректный массив", available,status("available"),200,[{id:1,status:"available"}],false,["PASS","PASS","PASS","PASS"]],
  ["sold: корректный массив", sold,status("sold"),200,[{id:3,status:"sold"}],false,["PASS","PASS","PASS","PASS"]],
  ["status выключен, HTTP 400",available,[{key:"status",value:"available",disabled:true}],400,{},false,["FAIL"]],
  ["два status, HTTP 400",available,[{key:"status",value:"available"},{key:"status",value:"sold"}],400,{},false,["FAIL"]],
  ["status есть, HTTP 400",available,status("available"),400,{},false,["PASS","FAIL"]],
  ["смешанный массив",available,status("available"),200,[{id:1,status:"available"},{id:2,status:"sold"}],false,["PASS","PASS","PASS","FAIL"]],
  ["пустой массив",available,status("available"),200,[],false,["PASS","PASS","PASS","SKIP"]],
  ["неверный JSON",available,status("available"),200,null,true,["PASS","PASS","FAIL"]],
  ["не массив",available,status("available"),200,{},false,["PASS","PASS","FAIL"]],
  ["banana, HTTP 400",banana,status("banana"),400,{},false,["PASS","PASS"]],
  ["banana, HTTP 200",banana,status("banana"),200,[],false,["PASS","FAIL"]],
  ["banana выключен",banana,[],400,{},false,["FAIL"]]
];
for (const [label,item,query,code,body,broken,expected] of scenarios) {
  const result = run(item,query,code,body,broken);
  assert.deepEqual(result.map(r => r.state),expected,label);
  if (label === "смешанный массив") assert.match(result.at(-1).name,/id=2/);
  console.log(label + ": " + result.map(r => r.state + " " + r.name).join("; "));
}
console.log("Локальная самопроверка пройдена: " + scenarios.length + " сценариев.");
