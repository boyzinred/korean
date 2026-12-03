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
  var englishLeft = 0;
  data.units.forEach(unit => {
    const items = GD.unitItems(unit, words, AB);
    const count = sec => items.filter(item => item.sec === sec).length;
    assert.strictEqual(count("V"), 24, unit.id + ": 24 vocabulary examples");
    assert.strictEqual(count("X"), 4, unit.id + ": 4 grammar examples");
    assert.strictEqual(count("DL"), 4, unit.id + ": 4 dialogues");
    ["A", "B"].forEach(sec => assert.strictEqual(count(sec), 12, unit.id + ": 12 in " + sec));
    ["C", "D", "F", "G"].forEach(sec => assert.strictEqual(count(sec), 4, unit.id + ": 4 in " + sec));
    assert.ok(count("E") <= 4, unit.id + ": at most 4 in E");
    englishLeft += 4 - count("E");
    const order = items.map(item => rank(item.sec));
    assert.ok(order.every((n, i) => i === 0 || n >= order[i - 1]), unit.id + ": in the workbook's order");
    items.forEach(item => {
      assert.ok(!ids.has(item.id), "unique id " + item.id);
      ids.add(item.id);
      assert.ok(item.prompt && item.answer, item.id + ": a prompt and an answer");
      assert.ok(item.type !== "choice" || !item.choices.some(c => /[A-Za-z]{2}/.test(c)), item.id + ": no question answered in English");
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
  eq(englishLeft, 29, "the 29 E questions answered in English are left out");
  eq(ids.size, 64 * 76 - 29, "76 questions a unit, less those");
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
const twoUnits = GD.practiceItems(data, 0, 2, words, AB);
ok(twoUnits.length > 140, "a two-unit day's pool");
ok(GD.maxAsks(152) >= 300, "room for misses to come back");

/* ---- the session's 30 -------------------------------------------------------- */
{
  const pick = GD.pickSession(twoUnits, {}, "p0:d0:0-2");
  eq(pick.length, 30, "thirty questions");
  const share = list => list.reduce((m, item) => (m[item.sec] = (m[item.sec] || 0) + 1, m), {});
  const all = share(twoUnits);
  const got = share(pick);
  Object.keys(all).forEach(sec => {
    const exact = (all[sec] * 30) / twoUnits.length;
    ok(Math.abs((got[sec] || 0) - exact) < 1, sec + ": its share (" + (got[sec] || 0) + " for " + exact.toFixed(2) + ")");
  });
  const order = pick.map(item => twoUnits.indexOf(item));
  ok(order.every((n, i) => !i || n > order[i - 1]), "in the workbook's order");
  eq(GD.pickSession(twoUnits, {}, "p0:d0:0-2").map(i => i.id), pick.map(i => i.id), "the same task picks the same questions");
  /* Asked once: the next pick takes the others first. */
  const history = {};
  pick.forEach(item => { history[item.id] = { n: 1, avg: 1, last: "2026-12-03" }; });
  const again = GD.pickSession(twoUnits, history, "p1:d1:0-2");
  const repeats = again.filter(item => history[item.id]).length;
  ok(repeats <= 2, "the next session asks the unasked first (" + repeats + " repeats)");
  eq(GD.pickSession(twoUnits.slice(0, 12), {}, "x").length, 12, "fewer than thirty: all of them");
}

/* ---- progressive feedback ---------------------------------------------------- */
{
  const known = new Set(["친구", "학교", "사진", "역", "기차표", "아침", "머리"]);
  const c = (g, a) => GD.check(g, a, known);
  eq(c("어제 친구를 만났어요.", "어제 친구를 만났어요").verdict, "right", "punctuation doesn't count");
  eq(c("어제, 친구를 만났어요!", "어제 친구를 만났어요.").verdict, "right", "nor added punctuation");
  const spaced = c("사진을 찍고싶어요", "사진을 찍고 싶어요");
  eq(spaced.verdict, "spacing", "spacing alone is its own verdict (no try used)");
  eq(spaced.note, ["add a space after “찍고”"], "and says where");
  eq(c("먹었 어요", "먹었어요").note, ["no space after “먹었”"], "an extra space too");
  /* Word order: not every switch is wrong. */
  ok(c("친구를 어제 만났어요", "어제 친구를 만났어요").reordered, "a time word may move");
  ok(c("역에 기차표를 사러 갔어요", "기차표를 사러 역에 갔어요").reordered, "a place and a purpose may swap");
  eq(c("만났어요 친구를 어제", "어제 친구를 만났어요").verdict, "wrong", "the verb leaves the end: wrong");
  eq(c("찍은 어제 사진이에요", "어제 찍은 사진이에요").verdict, "wrong", "a describing word leaves its noun: wrong");
  eq(c("역에 사러 기차표를 갔어요", "기차표를 사러 역에 갔어요").verdict, "wrong", "an object torn from its verb: wrong");
  eq(c("머리가 아침부터 아팠어요", "아침부터 머리가 아팠어요").verdict, "right", "two phrases swap");
  /* Hints: the kind of mistake, then the shape. */
  const kind = (g, a) => c(g, a).issues[0].kind;
  eq(kind("먹어요", "먹었어요"), "past", "a missing past tense");
  eq(kind("학교에서 가요", "학교에 가요"), "particle", "a wrong particle");
  eq(kind("저도 만드고 싶어요", "저도 만들고 싶어요"), "letter", "one letter off");
  eq(kind("가요", "사러"), "word", "another word");
  eq(kind("친구를 만났어요", "어제 친구를 만났어요"), "missing", "a missing word");
  eq(kind("어제 내 친구를 만났어요", "어제 친구를 만났어요"), "extra", "an extra word");
  eq(kind("만났어요 친구를 어제", "어제 친구를 만났어요"), "order", "an order that doesn't work");
  eq(GD.hintText(c("모르겠어요", "동생과 시장에 갔어요"), 1), ["“모르겠어요” isn't the word here.", "2 words are missing."], "the same note once, counted");
  const wrong = c("저도 만드고 싶어요", "저도 만들고 싶어요");
  eq(GD.hintText(wrong, 1).length, 1, "hint 1: what's wrong");
  eq(GD.hintText(wrong, 2)[1], "The answer's shape: 저도 만□□ 싶어요", "hint 2: and the answer's shape");
  ok(!GD.hintText(wrong, 2).join(" ").includes("만들고"), "a hint never gives the answer away");
  /* Choice hints never name the answer. */
  data.units.slice(0, 8).forEach(unit => GD.unitItems(unit, words, AB).filter(item => item.type === "choice").forEach(item => {
    const hints = GD.choiceHints(item, data.byId.get(item.point));
    assert.ok(hints.length >= 1 && hints.length <= 2, item.id + ": one or two hints");
    if (item.sec !== "A") assert.ok(hints.every(h => !h.includes(item.answer)), item.id + ": hints hide the answer");
  }));
  eq(GD.TRIES, 3, "three tries");
  eq(GD.KEEP_WITHIN, 2, "done when right within two");
  eq(GD.rememberQuestion(null, 2, true, "2026-12-03"), { n: 1, avg: 0.6, last: "2026-12-03", seen: 1, tries: 2 }, "a question's record");
}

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
