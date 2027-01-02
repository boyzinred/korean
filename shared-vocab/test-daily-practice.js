"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const practice = require("./daily-practice.js");
const banks = require("./review-banks.js");
const ordered = require("./ordered-session.js");
const bank = banks.ALL.find(b => b.id === "topik-i-guide-vocab");
const data = banks.build(bank, fs.readFileSync(path.join(__dirname,"..",bank.href),"utf8"));
const units = data.modes.find(mode => mode.id === "unit").groups;
const byId = new Map(data.words.map(w => [w.id,w]));
const records = { "d0:review":{ status:"done", run:{ ids:units[0].ids } } };
assert.equal(practice.tested(records,0,byId).size,0);
records["d0:comprehensive:" + units[0].id] = { status:"started", run:{ ids:units[0].ids, first:{"p1l-001":"s"} } };
assert.deepEqual([...practice.tested(records,0,byId).keys()],["모자"]);
for (const [i,unit] of units.entries()) {
  records["d" + i + ":comprehensive:" + unit.id] = { status:"done", run:{ ids:unit.ids } };
  const words = practice.tested(records,i,byId);
  const phrases = practice.phrases(words,i);
  assert.equal(new Set(phrases.map(x => x.ko)).size,15);
  assert(phrases.every(p => p.keys.length >= 2 && p.keys.every(k => words.has(k))));
  const session = ordered.create({items:phrases.map((item,n) => ({id:String(n),item}))});
  assert.equal(session.next().item,phrases[0]);
  session.grade(false);
  assert.equal(session.next().item,phrases[0]);
  let count = 0;
  while (session.next()) { session.grade(true); count++; }
  assert.equal(count,ordered.shortestRun(15));
  const current = new Set(unit.ids.map(id => byId.get(id).ko));
  const texts = practice.reading(i,current,words,Math.min(i,1));
  assert.equal(texts.length,5);
  for (const [ko,en,...qs] of texts) {
    assert(ko && en);
    assert.equal(qs.length,2);
    for (const [q,...choices] of qs) assert(q && new Set(choices).size === 3);
  }
  assert([...current].some(k => texts.some(([ko]) => ko.includes(k.replace(/다$/,"")))), "Missing unit vocabulary on day " + (i+1));
}
assert(!practice.tested(records,0,byId).has("손님"));
console.log("Daily practice passed for " + units.length + " units.");
