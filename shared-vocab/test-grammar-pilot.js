"use strict";
const assert = require("node:assert/strict");
const pilot = require("./grammar-pilot.js");
const [one, two] = pilot.units;
const ids = new Set();
for (const unit of pilot.units) {
  const start = unit === one ? 3 : 4;
  assert.equal(unit.points.length, start);
  assert.equal(unit.items.length, unit === one ? 13 : 17);
  for (const [i, item] of unit.items.entries()) {
    assert.equal(item.type, i < 5 ? "choice" : "typed");
    assert(!ids.has(item.id));
    ids.add(item.id);
    const point = pilot.byId.get(item.point);
    assert(point && point.unitIndex <= item.unit);
    assert.equal(point.unitIndex, i < 13 ? item.unit : 0);
    assert.equal(item.parts.map(part => part.text).join(" "), item.answer);
    assert(item.parts.every(part => part.gloss && !part.gloss.includes("undefined")));
    if (item.choices) {
      assert.equal(new Set(item.choices).size, 3);
      assert.equal(item.choices[item.ans], item.answer);
      continue;
    }
    for (const answer of [item.answer, ...item.alternatives]) {
      assert.equal(pilot.grade(item, answer + ".").verdict, "right");
    }
    assert.equal(pilot.grade(item, item.answer.replaceAll(" ", "")).verdict, "spacing");
  }
}
assert.equal(pilot.grade(one.items[5], "저는 학교에 가요.").verdict, "right");
assert.equal(pilot.grade(one.items[5], "학교에서 가요").verdict, "wrong");
assert.equal(pilot.grade(two.items[5], "수업 후에 커피를 마셔요").verdict, "wrong");
assert.equal(pilot.grade(two.items[6], "손을 먹기 전에 밥을 씻어요").verdict, "wrong");
const records = {};
const task = (vocabDay, today = "2027-01-02") => pilot.today({ records, vocabDay, today }).task;
const first = task(12);
assert.equal(first.from, 0);
records[first.id] = { status:"started" };
assert.equal(task(13).id, first.id);
records[first.id] = { status:"done", completedOn:"2027-01-02" };
assert.equal(task(12).status, "completed");
assert.equal(task(12, "2027-01-03").from, 1);
assert.equal(task(13).from, 1);
records[task(13).id] = { status:"done", completedOn:"2027-01-02" };
assert.equal(task(14), null);
console.log("Two grammar lessons, 30 questions and day progression passed.");
