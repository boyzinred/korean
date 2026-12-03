/*
  test-grammar-drill.js — node shared-vocab/test-grammar-drill.js

  Grammar Practice (grammar-drill.js): its schedule, the workbook material
  it asks, and its grading — on the real grammar and vocabulary pages and
  the extracted exercises A and B.
*/
"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const GD = require("./grammar-drill.js");
const AB = require("./topik-i-guide-ab.js");

const ROOT = path.join(__dirname, "..");
let passed = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); passed += 1; };
const eq = (a, b, msg) => { assert.deepStrictEqual(a, b, msg); passed += 1; };

/* ---- the material ------------------------------------------------------------ */
const data = GD.parse(fs.readFileSync(path.join(ROOT, "topik-i-complete-guide-grammar.html"), "utf8"));
const words = GD.parseWords(fs.readFileSync(path.join(ROOT, "topik-i-complete-guide-vocab.html"), "utf8"));
eq(data.units.length, 64, "64 units");
ok(data.units.every(unit => unit.points.length === 4), "four grammar points a unit");
ok(data.units.every(unit => unit.exercises.length === 20), "exercises C–G, twenty a unit");
eq(data.units[0].id, "unit-p1l-1", "unit ids match the vocabulary plan's");
eq(data.units[8].id, "unit-p1r-1", "books in the plan's order");
eq(data.units[63].id, "unit-m2r-8", "last unit");
ok(words.length > 2000 && words.every(w => w.id && w.ko), "the vocabulary page's words parse");
eq(Object.keys(AB).sort(), GD.BOOK_ORDER.slice().sort(), "A and B for every workbook");
ok(GD.BOOK_ORDER.every(book => AB[book].length === 8), "eight units a workbook");

/* Every unit: its examples and every written exercise, in the workbook's order. */
{
  /* X and DL go point by point, as each grammar group has both. */
  const ORDER = ["V", "X", "X", "A", "B", "C", "D", "E", "F", "G"];
  const rank = sec => ORDER.indexOf(sec === "DL" ? "X" : sec);
  const ids = new Set();
  data.units.forEach(unit => {
    const items = GD.unitItems(unit, words, AB);
    const count = sec => items.filter(item => item.sec === sec).length;
    assert.strictEqual(count("V"), 24, unit.id + ": 24 vocabulary examples");
    assert.strictEqual(count("X"), 4, unit.id + ": 4 grammar examples");
    assert.strictEqual(count("DL"), 4, unit.id + ": 4 dialogues");
    ["A", "B"].forEach(sec => assert.strictEqual(count(sec), 12, unit.id + ": 12 in " + sec));
    ["C", "D", "E", "F", "G"].forEach(sec => assert.strictEqual(count(sec), 4, unit.id + ": 4 in " + sec));
    const order = items.map(item => rank(item.sec));
    assert.ok(order.every((n, i) => i === 0 || n >= order[i - 1]), unit.id + ": in the workbook's order");
    items.forEach(item => {
      assert.ok(!ids.has(item.id), "unique id " + item.id);
      ids.add(item.id);
      assert.ok(item.prompt && item.answer, item.id + ": a prompt and an answer");
      if (item.type === "choice") {
        assert.strictEqual(item.choices[item.ans], item.answer, item.id + ": the answer is a choice");
        assert.strictEqual(new Set(item.choices).size, item.choices.length, item.id + ": distinct choices");
      }
      if (item.sec === "A") assert.strictEqual(item.choices.length, 12, item.id + ": the whole bank");
      if (item.sec === "B") assert.ok(item.prompt.includes("____") && item.bank.length === 12, item.id + ": a gap and the bank");
      if (item.sec === "DL") assert.ok(item.prompt.includes("____") && item.ko.includes(item.answer), item.id + ": a gap in the dialogue");
      if (item.sec === "C") assert.ok(item.prompt.includes(item.under), item.id + ": the underlined part is in the sentence");
      if (item.sec === "G") assert.ok(item.passage, item.id + ": a passage");
    });
  });
  eq(ids.size, 64 * 76, "76 questions a unit");
}
/* A's answers are each the bank's word for the English; B's bank is the
   other twelve core words. */
{
  const unit = data.units[1];
  const sheet = AB.p1l[1];
  eq(sheet.a[0], ["it's okay; no", "아니에요"], "A, unit 2, item 1");
  eq(sheet.b[0], ["저녁을 먹고 역 앞에서 ____.", "헤어졌어요"], "B, unit 2, item 1");
  const core = words.filter(w => w.book === unit.book && w.unit === unit.n && w.list === "core").map(w => w.ko).sort();
  eq(sheet.bank.concat(sheet.bbank).sort(), core, "A's and B's banks are the unit's 24 core words");
}
eq(GD.gapOf({ title: "V-(으)러 가다/오다" }, "기차표를 사러 역에 갔어요.").answer, "사러", "-(으)러");
eq(GD.gapOf({ title: "N부터 / N까지" }, "아침부터 머리가 아팠어요.").answer, "아침부터", "부터");
eq(GD.gapOf({ title: "A-아/어요 (ㅂ 불규칙)" }, "네, 아주 추워요."), null, "a first letter alone (아주) is not the grammar");
eq(GD.practiceItems(data, 0, 2, words, AB).length, 152, "a two-unit day");
ok(GD.maxAsks(152) >= 300, "room for misses to come back");

/* ---- the schedule -------------------------------------------------------------- */
const done = (on, extra) => Object.assign({ status: "done", completedOn: on }, extra || {});
let t = GD.today({ unitCount: 64, records: {}, vocabDay: 10, today: "2026-12-03" });
eq(t.task.id, "p0:d10:0-2", "behind: the first task covers two units, from the start");
ok(t.task.catchUp, "marked as catching up");
eq(t.task.status, "not-started", "nothing started");
eq(t.left, 64, "every unit left");

/* The old template tasks are not read. */
t = GD.today({ unitCount: 64, records: { "g0:grammar:0-2": done("2026-12-02") }, vocabDay: 10, today: "2026-12-03" });
eq(t.task.id, "p0:d10:0-2", "earlier g… tasks don't count");

t = GD.today({ unitCount: 64, records: { "p0:d10:0-2": done("2026-12-03") }, vocabDay: 10, today: "2026-12-03" });
eq(t.task.id, "p0:d10:0-2", "finished today stays on show");
eq(t.task.status, "completed", "ticked");
eq(t.left, 62, "two units fewer left");

t = GD.today({ unitCount: 64, records: { "p0:d10:0-2": done("2026-12-03") }, vocabDay: 11, today: "2026-12-04" });
eq(t.task.id, "p1:d11:2-4", "next day: the next two units");

/* Moving on: the vocabulary opened its next study day the same date. */
t = GD.today({ unitCount: 64, records: { "p0:d10:0-2": done("2026-12-03") }, vocabDay: 11, today: "2026-12-03" });
eq(t.task.id, "p1:d11:2-4", "moved on today: the next task at once");

t = GD.today({ unitCount: 64, records: { "p0:d10:0-2": { status: "started", n: 3 } }, vocabDay: 11, today: "2026-12-09" });
eq(t.task.id, "p0:d10:0-2", "one under way carries on, days later");
eq(t.task.status, "in-progress", "in progress");

/* Catching up: vocabulary on unit 3 (0-based), three done → one unit. */
const records = { "p0:d1:0-2": done("2026-12-01"), "p1:d2:2-3": done("2026-12-02") };
t = GD.today({ unitCount: 64, records, vocabDay: 3, today: "2026-12-03" });
eq(t.task.id, "p2:d3:3-4", "one unit left to catch up: one unit");
ok(!t.task.catchUp, "in step");
t = GD.today({ unitCount: 64, records: Object.assign({}, records, { "p2:d3:3-4": done("2026-12-03") }), vocabDay: 3, today: "2026-12-04" });
ok(!t.task && t.waiting, "caught up and the vocabulary hasn't moved: none today");

/* Past the last vocabulary unit (review-only days): grammar finishes too. */
{
  const held = {};
  for (let i = 0; i < 64; i += 1) held[GD.taskIdOf(i, i, i, i + 1)] = done("2026-11-01");
  t = GD.today({ unitCount: 64, records: held, vocabDay: 70, today: "2026-12-03" });
  ok(!t.task && t.finished && t.left === 0, "everything given: finished");
}

/* Simulate: vocabulary 12 units ahead, one study day a day. */
{
  const held = {};
  let vocab = 12;
  let caught = -1;
  for (let day = 0; day < 40; day += 1) {
    const on = "2026-12-" + String(10 + day).padStart(2, "0");
    const now = GD.today({ unitCount: 64, records: held, vocabDay: vocab, today: on });
    if (!now.task) break;
    held[now.task.id] = done(on);
    if (caught < 0 && now.task.to === vocab + 1) caught = day;
    vocab = Math.min(63, vocab + 1);
  }
  eq(caught, 11, "twelve units behind catches up on the twelfth day (index 11)");
  const last = Object.keys(held).map(GD.parseTaskId).pop();
  eq(last.to - last.from, 1, "then one unit a day");
}

/* ---- grading ---------------------------------------------------------------- */
eq(GD.similarity("먹었어요.", "먹었어요").exact, true, "punctuation doesn't count");
eq(GD.similarity("먹었 어요", "먹었어요").spacing, true, "spacing only");
{
  const short = GD.similarity("먹어요", "먹었어요");
  ok(short.score > 0.6 && !short.close, "a short word missing its tense: partly right, not close (" + short.score.toFixed(2) + ")");
}
ok(GD.similarity("저도 만들고 싶어요", "저도 만들고 싶어요.").exact, "full sentence exact");
ok(GD.similarity("저도 만드고 싶어요", "저도 만들고 싶어요").close, "one letter off a sentence is close");
ok(!GD.similarity("가요", "저도 만들고 싶어요").close, "a different sentence is a miss");
eq(GD.similarity("", "가요").score, 0, "nothing given scores 0");
eq(GD.jamo("값").join(""), "ㄱㅏㅄ", "jamo split");
eq(GD.remember({ n: 1, avg: 1 }, 0, "2026-12-03").avg, 0.5, "a point's average");

console.log("grammar-drill: " + passed + " checks passed");
