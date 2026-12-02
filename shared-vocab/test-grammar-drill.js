/*
  test-grammar-drill.js — node shared-vocab/test-grammar-drill.js

  The grammar quiz's schedule, sentences and grading (grammar-drill.js),
  on the real grammar page and the real TOPIK I word bank.
*/
"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const GD = require("./grammar-drill.js");
const RB = require("./review-banks.js");

const ROOT = path.join(__dirname, "..");
let passed = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); passed += 1; };
const eq = (a, b, msg) => { assert.deepStrictEqual(a, b, msg); passed += 1; };

/* ---- the grammar ---------------------------------------------------------- */
const data = GD.parse(fs.readFileSync(path.join(ROOT, "topik-i-complete-guide-grammar.html"), "utf8"));
eq(data.units.length, 64, "64 grammar units");
ok(data.units.every(unit => unit.points.length === 4), "four points a unit");
eq(data.units[0].id, "unit-p1l-1", "unit ids match the vocabulary plan's");
eq(data.units[8].id, "unit-p1r-1", "books in the plan's order");
eq(data.units[63].id, "unit-m2r-8", "last unit");

/* ---- the schedule ---------------------------------------------------------- */
const done = (on, extra) => Object.assign({ status: "done", completedOn: on }, extra || {});
let t = GD.today({ unitCount: 64, records: {}, vocabUnit: 10, today: "2026-12-03" });
eq(t.task.id, "g0:grammar:0-2", "behind: the first task covers two units");
ok(t.task.catchUp, "marked as catching up");
eq(t.task.status, "not-started", "nothing started");

t = GD.today({ unitCount: 64, records: { "g0:grammar:0-2": done("2026-12-03") }, vocabUnit: 10, today: "2026-12-03" });
eq(t.task.id, "g0:grammar:0-2", "finished today stays on show");
eq(t.task.status, "completed", "ticked");

t = GD.today({ unitCount: 64, records: { "g0:grammar:0-2": done("2026-12-03") }, vocabUnit: 11, today: "2026-12-04" });
eq(t.task.id, "g1:grammar:2-4", "next day: the next two units");

t = GD.today({ unitCount: 64, records: { "g0:grammar:0-2": { status: "started", n: 3 } }, vocabUnit: 11, today: "2026-12-09" });
eq(t.task.id, "g0:grammar:0-2", "one under way carries on, days later");
eq(t.task.status, "in-progress", "in progress");

/* Catching up: vocabulary on unit 3 (0-based), grammar has 3 done → one unit. */
const records = { "g0:grammar:0-2": done("2026-12-01"), "g1:grammar:2-3": done("2026-12-02") };
t = GD.today({ unitCount: 64, records, vocabUnit: 3, today: "2026-12-03" });
eq(t.task.id, "g2:grammar:3-4", "one unit left to catch up: one unit");
ok(!t.task.catchUp, "in step");
t = GD.today({ unitCount: 64, records: Object.assign({}, records, { "g2:grammar:3-4": done("2026-12-03") }), vocabUnit: 3, today: "2026-12-04" });
ok(!t.task && t.waiting, "caught up and the vocabulary hasn't moved: no grammar today");

/* Simulate: vocabulary 12 units ahead, one study day a day. */
{
  const held = {};
  let vocab = 12;
  let day = 0;
  let caught = -1;
  for (; day < 40; day += 1) {
    const on = "2026-12-" + String(10 + day).padStart(2, "0");
    const now = GD.today({ unitCount: 64, records: held, vocabUnit: vocab, today: on });
    if (!now.task) break;
    held[now.task.id] = done(on);
    if (caught < 0 && now.task.to === vocab + 1) caught = day;
    vocab = Math.min(63, vocab + 1);
  }
  eq(caught, 11, "twelve units behind catches up on the twelfth day (index 11)");
  const last = Object.keys(held).map(GD.parseTaskId).pop();
  eq(last.to - last.from, 1, "then one unit a day");
}

/* ---- the sentences ---------------------------------------------------------- */
const bank = RB.BANKS.find(b => b.id === "topik-i-guide-vocab");
const words = RB.build(bank, fs.readFileSync(path.join(ROOT, bank.href), "utf8"), { window: {} }).words;
ok(words.some(w => w.pos === "verb"), "the bank carries parts of speech");

/* Every template, with every word it would take: Hangul out, nothing
   undefined, the gap answer inside the sentence. */
{
  const pool = GD.slotWords(words);
  let built = 0;
  for (const template of GD.TEMPLATES) {
    const lists = template.needs.map(slot => (pool[slot.replace(/\d$/, "")] || []).filter(w => (template.ok[slot] || template.ok[slot.replace(/\d$/, "")] || (() => true))(w)));
    if (lists.some(list => !list.length)) continue;
    for (const word of lists[0]) {
      const slots = {};
      template.needs.forEach((slot, i) => { slots[slot] = i === 0 ? word : lists[i].find(w => w.ko !== word.ko) || word; });
      const out = template.build(slots);
      const ko = out.parts.map(p => p[0]).join("");
      assert.ok(!/undefined|NaN|null/.test(ko + out.en + out.cue), "clean output: " + ko + " / " + out.en);
      assert.ok(/^[가-힣 ,.?!“”]+$/.test(ko), "Hangul sentence: " + ko);
      assert.ok(out.parts.some(p => p[1] === 1), "has a grammar part: " + ko);
      built += 1;
    }
  }
  ok(built > 2000, "templates build with the bank's words (" + built + ")");
}

const fresh = data.units.slice(0, 2).flatMap(unit => unit.points);
const a = GD.buildItems({ newPoints: fresh, reviewPoints: [], words, seed: "g0:grammar:0-2" });
const b = GD.buildItems({ newPoints: fresh, reviewPoints: [], words, seed: "g0:grammar:0-2" });
eq(a, b, "the same seed picks the same sentences");
ok(a.length >= 20 && a.length <= 26, "about two dozen sentences (" + a.length + ")");
ok(new Set(a.map(i => i.point)).size === fresh.length, "every new point is asked");
ok(a.some(i => i.kind === "blank") && a.some(i => i.kind === "en>ko"), "both directions");
ok(a.every(i => i.answer && i.prompt), "every sentence has a prompt and an answer");
ok(a.filter(i => i.kind === "blank").every(i => i.prompt.includes("____")), "gaps show a blank");
ok(a.filter(i => i.kind === "blank" && i.source === "template").every(i => i.ko.includes(i.answer)), "a gap's answer is in its sentence");
const c = GD.buildItems({ newPoints: fresh, reviewPoints: [], words, seed: "g5:grammar:0-2" });
ok(JSON.stringify(a) !== JSON.stringify(c), "another day, other sentences");

const later = data.units.slice(20, 21).flatMap(unit => unit.points);
const review = data.units.slice(0, 20).flatMap(unit => unit.points);
const memory = { [review[0].id]: { n: 4, avg: 0.2 } };
const d = GD.buildItems({ newPoints: later, reviewPoints: review, memory, words, seed: "g9:grammar:20-21" });
const reviewed = d.filter(i => !later.some(p => p.id === i.point));
ok(reviewed.length >= 4 && reviewed.length <= GD.REVIEW_ITEMS, "a few review sentences (" + reviewed.length + ")");
ok(d.filter(i => later.some(p => p.id === i.point)).length >= 16, "most on the new points");

/* Without two-star words a day still has sentences (the book's). */
const e = GD.buildItems({ newPoints: fresh, reviewPoints: [], words: [], seed: "g0" });
ok(e.length >= fresh.length && e.every(i => i.source === "book"), "no words: the book's sentences");

/* Book gaps: the grammar word is found in most examples. */
{
  const all = data.units.flatMap(unit => unit.points);
  const found = all.filter(point => point.ex && GD.gapOf(point, point.ex[0])).length;
  ok(found / all.length > 0.7, "gaps found in " + Math.round((found / all.length) * 100) + "% of the book's examples");
  eq(GD.gapOf({ title: "V-(으)러 가다/오다" }, "기차표를 사러 역에 갔어요.").answer, "사러", "-(으)러");
  eq(GD.gapOf({ title: "N부터 / N까지" }, "아침부터 머리가 아팠어요.").answer, "아침부터", "부터");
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
