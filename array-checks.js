function check(rows, expected) {
  if (!["available", "pending", "sold"].includes(expected))
    return "Ошибка настройки: недопустимый status";
  if (!Array.isArray(rows)) return "Формат";
  if (!rows.length) return "Нет данных";
  for (const pet of rows) {
    if (pet?.status !== expected)
      return "Ошибка id=" + pet?.id + ": " + pet?.status + " вместо " + expected;
  }
  return "OK";
}
function checkFirst(rows, expected) {
  if (rows[0]?.status === expected) return "OK";
  return "Ошибка" + (rows.length ? " id=" + rows[0]?.id : "");
}
const examples = [
  [{id:1,status:"available"}],
  [{id:1,status:"available"},{id:2,status:"available"}],
  [{id:1,status:"sold"}],
  [{id:1,status:"available"},{id:2,status:"sold"}],
  [],
  [{id:1,status:"available"},{id:2}]
];
const assert = require("node:assert/strict");
const expectedFirst = ["OK","OK","Ошибка id=1","OK","Ошибка","OK"];
const expectedAll = ["OK","OK","Ошибка id=1: sold вместо available","Ошибка id=2: sold вместо available","Нет данных","Ошибка id=2: undefined вместо available"];
for (let i=0; i<examples.length; i++) {
  const first = checkFirst(examples[i],"available");
  const all = check(examples[i],"available");
  console.log(`${i+1}. ${first} | ${all}`);
  assert.equal(first, expectedFirst[i]);
  assert.equal(all, expectedAll[i]);
}
assert.equal(check([],undefined),"Ошибка настройки: недопустимый status");
assert.equal(check({},"available"),"Формат");
console.log("Локальная самопроверка пройдена.");