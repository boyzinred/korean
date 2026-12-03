/*
  test-grammar-breakdown.js — node shared-vocab/test-grammar-breakdown.js

  The answer breakdown (grammar-breakdown.js) on the real workbook material:
  words taken apart, the grammar named, the word order explained.
*/
"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const GD = require("./grammar-drill.js");
const GB = require("./grammar-breakdown.js");
const K = require("./korean-grammar.js");
const AB = require("./topik-i-guide-ab.js");
const BANK = require("./topik-vocab-topik-i.js").WORDS;

const ROOT = path.join(__dirname, "..");
let passed = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); passed += 1; };
const eq = (a, b, msg) => { assert.deepStrictEqual(a, b, msg); passed += 1; };

const data = GD.parse(fs.readFileSync(path.join(ROOT, "topik-i-complete-guide-grammar.html"), "utf8"));
const words = GD.parseWords(fs.readFileSync(path.join(ROOT, "topik-i-complete-guide-vocab.html"), "utf8"));
const B = GB.create({ words, bank: BANK, KoreanGrammar: K });

/* Words. */
const w = text => B.word(text);
eq([w("갔어요").head, w("갔어요").ending.name], ["가다", "-았/었어요"], "갔어요 = 가다 + -았/었어요");
ok(/가 \+ 았 → 갔/.test(w("갔어요").how), "and how they join: " + w("갔어요").how);
eq([w("추워요").head, w("추워요").ending.id], ["춥다", "pol"], "an ㅂ irregular: 추워요 = 춥다");
ok(/ㅂ irregular/.test(w("추워요").how), "named as one");
eq(w("몰라요").head, "모르다", "a 르 irregular: 몰라요 = 모르다");
eq(w("만드세요").head, "만들다", "ㄹ drops: 만드세요 = 만들다");
eq([w("동생과").head, w("동생과").particles.map(p => p.p)], ["동생", ["과"]], "동생과 = 동생 + 과, not a compound");
eq([w("학교에서는").head, w("학교에서는").particles.map(p => p.p)], ["학교", ["에서", "는"]], "two particles");
eq([w("아침부터").head, w("아침부터").particles.map(p => p.p)], ["아침", ["부터"]], "a listed phrase still splits");
eq([w("답장했어요").head, w("답장했어요").ending.id], ["답장하다", "past"], "a noun + 하다 verb");
eq([w("학생이에요").kind, w("학생이에요").head], ["copula", "학생"], "noun + 이에요");
eq(w("계세요").head, "계시다", "계세요");
ok(/^공부하 \+ 였 → 공부했; 하 \+ 여 becomes 해$/.test(w("공부했어요").how), "하다: " + w("공부했어요").how);
eq(B.sentence("모자를 언제 샀어요?").order.parts.map(p => p.role), ["object", "question word", "verb"], "a question word is its own phrase");

/* A sentence: grammar, words and order. */
{
  const s = B.sentence("기차표를 사러 역에 갔어요.");
  eq(s.words.map(x => x.head), ["기차표", "사다", "역", "가다"], "each word's head");
  eq(s.order.parts.map(p => p.role), ["object", "purpose", "where/when", "verb"], "each phrase's role, the verb last");
  ok(/verb comes last/.test(s.order.note), "the order explained");
}
eq(B.sentence("저는 통장을 만들고 싶어요").patterns.map(p => p.name), ["-고 싶다"], "a two-word pattern");
eq(B.sentence("다시 보내 주세요").patterns.map(p => p.name), ["-아/어 주다"], "-아/어 주다");
eq(B.sentence("저녁을 먹고 역 앞에서 헤어졌어요").order.parts[1].role, "clause ends (-고)", "a clause ending");

/* A question's explanation. */
{
  const unit = data.units[0];
  const items = GD.unitItems(unit, words, AB);
  const x = items.find(item => item.sec === "X" && item.point);
  const e = B.explain(x, { point: data.byId.get(x.point), unit, section: GD.SECTIONS.X.ko });
  ok(e.grammar[0].main && e.grammar[0].name === data.byId.get(x.point).title, "the question's own grammar point first");
  ok(e.source.includes("Unit 1") && e.source.includes(x.cue), "where it's from and its key go in the breakdown");
  const dl = items.find(item => item.sec === "DL");
  ok(!B.explain(dl, {}).sentence.includes("____"), "a dialogue's line is shown filled in");
  const f = items.find(item => item.sec === "F");
  ok(B.explain(f, {}).sentence.includes(f.answer), "an F question's sentence with its answer");
}

/* Coverage: nearly every word of every answer is recognised. */
{
  let total = 0;
  let other = 0;
  data.units.forEach(unit => GD.unitItems(unit, words, AB).forEach(item => {
    B.explain(item, {}).words.forEach(x => { total += 1; if (x.kind === "other") other += 1; });
  }));
  ok(other / total < 0.08, "words recognised: " + (100 - (100 * other) / total).toFixed(1) + "%");
}

console.log("grammar-breakdown: " + passed + " checks passed");
