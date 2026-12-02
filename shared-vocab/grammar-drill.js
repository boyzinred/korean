/*
  grammar-drill.js
  ----------------------------------------------------------------------------
  Today's Tasks' grammar quiz: the Complete Guide to the TOPIK I grammar
  (topik-i-complete-guide-grammar.html), drilled as short sentences. No DOM,
  no storage — index.html and grammar-quiz.html drive it, and
  shared-vocab/test-grammar-drill.js tests it.

  1. THE GRAMMAR — GrammarDrill.parse(html)
     The grammar page's own data (its `const DATA = {…};` line): eight
     workbooks of eight units, four grammar points a unit. The units are the
     vocabulary plan's units, in the same order (study-plan.js PLANS), so
     grammar unit k goes with vocabulary unit k.

  2. THE SCHEDULE — GrammarDrill.today(…)
     One grammar task a day, beside the vocabulary quizzes. The grammar
     started behind the vocabulary, so a day covers two grammar units until
     it has caught up with the vocabulary's unit for the day, then one, in
     step with it. A task's units are in its id, g<k>:grammar:<from>-<to>
     (unit indexes, `to` not included), so its record always points at the
     same grammar. A task finished today stays on show, ticked, until a
     later date; nothing piles up while you're away.

  3. THE QUESTIONS — GrammarDrill.buildItems(…)
     About 24 sentences: most on the day's new grammar points, the rest
     reviewing earlier points (the weaker a point, the likelier). Each
     sentence is either
       en>ko   the English, answered with the whole Korean sentence
       blank   the Korean with the grammar part blanked, its dictionary
               form as a cue, answered with the missing part
     Where a template fits the point (TEMPLATES below), the sentence is
     built from your own words — ones at two stars or more — conjugated by
     korean-grammar.js, so every answer is certain and each day's set is
     new. Other points (question words, set phrases, connectives) use the
     book's own example sentence. A task's sentences are picked once, from a
     seed, and kept in its record.

  4. THE GRADING — GrammarDrill.similarity(given, answer)
     Typed answers are compared letter by letter (jamo: 먹어요 against
     먹었어요 is one letter off, not a wrong word), ignoring punctuation;
     spacing only matters a little. 1 is the answer exactly; ≥ CLOSE is
     close; below that, a miss. Only an exact answer (or one marked correct)
     retires a sentence; anything else comes back three to five questions
     later. A point's record keeps its average score, which is what the
     review leans on.
*/
(function (root, factory) {
  const api = factory(typeof require === "function" ? require("./korean-grammar.js") : root.KoreanGrammar);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.GrammarDrill = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (G) {
  "use strict";

  const BOOK_ORDER = ["p1l", "p1r", "p2l", "p2r", "m1l", "m1r", "m2l", "m2r"];
  const TARGET_ITEMS = 24;
  const REVIEW_ITEMS = 6;
  /* The most sentences one new point gets in a day. */
  const PER_POINT = 9;
  const CLOSE = 0.85;
  /* A miss comes back this many questions later (at random in the range). */
  const REQUEUE = [3, 5];
  /* Asks in one quiz, misses included, so a bad day still ends. */
  const MAX_ASKS = 40;

  /* ---- 1. the grammar ------------------------------------------------------ */

  function parse(html) {
    const match = /const DATA = (\{.*\});\s*$/m.exec(String(html));
    if (!match) throw new Error("No grammar data found on the grammar page.");
    return shape(JSON.parse(match[1]));
  }

  /* -> { units: [{ index, id, book, n, ko, en, points: [point] }], byId }
     a point: { id, unit (index), title, meaning, form, ex: [ko, en], … } */
  function shape(data) {
    const units = [];
    const byId = new Map();
    const books = BOOK_ORDER.map(id => data.books.find(book => book.id === id)).filter(Boolean);
    books.forEach(book => {
      book.units.forEach(unit => {
        const index = units.length;
        const points = (book.bundles || []).filter(bundle => bundle.unit === unit.n)
          .map(bundle => Object.assign({}, bundle, { unitIndex: index }));
        points.forEach(point => byId.set(point.id, point));
        units.push({ index, id: "unit-" + book.id + "-" + unit.n, book: book.id, n: unit.n, ko: unit.ko, en: unit.en, bookKo: book.ko, points });
      });
    });
    return { units, byId };
  }

  /* ---- 2. the schedule ------------------------------------------------------ */

  const TASK_RE = /^g(\d+):grammar:(\d+)-(\d+)$/;

  function parseTaskId(id) {
    const match = TASK_RE.exec(String(id || ""));
    return match ? { k: Number(match[1]), from: Number(match[2]), to: Number(match[3]) } : null;
  }
  const taskIdOf = (k, from, to) => "g" + k + ":grammar:" + from + "-" + to;

  /* The grammar task to show today.
       unitCount   grammar units (64)
       records     the grammar plan's task records { id: record }
       vocabUnit   the vocabulary unit of today's study day (0-based)
       today       YYYY-MM-DD
     -> { task: { id, k, from, to, status, record, catchUp } | null,
          covered (units done), finished, waiting } */
  function today(options) {
    const unitCount = Math.max(0, options.unitCount | 0);
    const held = options.records || {};
    const list = Object.keys(held).map(id => {
      const parsed = parseTaskId(id);
      return parsed && held[id] ? Object.assign(parsed, { id, record: held[id] }) : null;
    }).filter(Boolean).sort((a, b) => a.k - b.k);
    const isDone = task => task.record && task.record.status === "done";
    const covered = list.filter(isDone).reduce((max, task) => Math.max(max, task.to), 0);
    const target = Math.min(unitCount, Math.max(0, (options.vocabUnit | 0) + 1));
    const shapeOf = (task, status) => Object.assign({}, task, { status, catchUp: task.to - task.from > 1 });
    /* One under way carries on, whatever day it is. */
    const open = list.find(task => !isDone(task));
    if (open) return { task: shapeOf(open, "in-progress"), covered, finished: false, waiting: false };
    const last = list.filter(isDone).pop();
    if (last && String(last.record.completedOn || "") >= options.today) {
      return { task: shapeOf(last, "completed"), covered, finished: false, waiting: false };
    }
    if (covered >= unitCount) return { task: null, covered, finished: true, waiting: false };
    const gap = target - covered;
    if (gap <= 0) return { task: null, covered, finished: false, waiting: true };
    const n = Math.min(2, gap);
    const k = list.length ? list[list.length - 1].k + 1 : 0;
    const task = { id: taskIdOf(k, covered, covered + n), k, from: covered, to: covered + n, record: null };
    return { task: shapeOf(task, "not-started"), covered, finished: false, waiting: false };
  }

  /* ---- 3. the questions ------------------------------------------------------ */

  /* A small seeded random (mulberry32 over a string hash), so a task's
     sentences come out the same wherever they are first picked. */
  function seeded(text) {
    let h = 1779033703 ^ String(text).length;
    for (let i = 0; i < String(text).length; i += 1) {
      h = Math.imul(h ^ String(text).charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    let a = h >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pickFrom = (list, rand) => list[Math.floor(rand() * list.length)];
  function shuffle(list, rand) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  /* The words a sentence can be built from: { id, ko, en, pos } → slots. */
  const SINGLE = /^[가-힣]+다$/;
  /* Not good subjects for these little sentences: 있다/없다 and the like
     conjugate oddly with most endings, 이다 is a copula. */
  const AWKWARD = new Set(["있다", "없다", "이다", "아니다", "계시다", "되다", "하다"]);
  /* Verbs that are not something you set out to do (happenings, states,
     changes: 끝나다, 생기다, -아/어지다, -되다), or are adjectives filed as
     verbs. They make odd requests, plans and invitations, so the sentences
     leave them out. */
  const NON_ACTION = new Set(["남다", "젖다", "끝나다", "생기다", "다치다", "잃어버리다", "잊어버리다", "태어나다", "모르다", "알다", "맞다",
    "뜨다", "가라앉다", "늘다", "줄다", "오랜만이다", "알겠다", "보이다", "빠지다", "끓다", "익다", "지다", "멋지다", "생각보다", "주말마다",
    "그립다", "상하다", "지나치다", "지각하다", "필요하다", "달다", "수고하다", "낫다", "못하다", "잘하다", "뵙다", "드리다", "계시다",
    "조퇴하다", "실례하다", "어울리다", "자라다", "부치다", "세다", "붓다", "운행하다", "영업하다", "거주하다"]);
  const isAction = ko => !NON_ACTION.has(ko) && !/(아|어|여|해|워)지다$/.test(ko) && !/되다$/.test(ko);

  function slotWords(words) {
    const out = { verb: [], adj: [] };
    (words || []).forEach(word => {
      const ko = String(word.ko || "").trim();
      if (!SINGLE.test(ko) || AWKWARD.has(ko) || !word.en) return;
      /* Honorific verbs (드시다, 주무시다) already carry -(으)시-: the
         endings here would double it. */
      if (/[^하]시다$/.test(ko) || ko === "시다") return;
      if (word.pos === "verb") { if (isAction(ko)) out.verb.push(word); }
      else if (word.pos === "adjective") out.adj.push(word);
    });
    return out;
  }

  /* English for a word: "make; create" → "make", "be inexpensive" →
     "inexpensive". */
  const english = word => G.baseEnglish({ english: String(word.en || "").replace(/\s*\([^)]*\)/g, "") });
  const VERB = word => english(word).replace(/^(?:to\s+)+/i, "");
  const ADJ = word => english(word).replace(/^(?:(?:to|be)\s+)+/i, "");
  /* A 하다 compound (공부하다): 못/안 go before 하다, so they are left out
     of the negation templates. */
  const isHadaCompound = ko => /하다$/.test(ko) && ko.length > 2;
  const isBIrregular = ko => G.irregularClass(ko) === "b";

  /* The templates. `match` is tested against a grammar point's title; a
     point can match more than one. build(slots) returns the sentence as
     parts — [text, kind] with kind 1 for the grammar (blanked in a gap
     question) and 0 for the rest — its English, and the cue shown with the
     gap. `ok` filters the words a slot will take. */
  const T = (match, needs, build, ok) => ({ match, needs, build, ok: ok || {} });
  const pol = G.politeEnding;
  const TEMPLATES = [
    T(/았\/었어요|-았\/었\b/, ["verb"], s => ({ parts: [["어제 ", 0], [G.pastPolite(s.verb.ko), 1], [".", 0]], en: "I " + G.pastEnglish(VERB(s.verb)) + " yesterday.", cue: s.verb.ko + " · past" })),
    T(/았\/었습니다|-았습니다/, ["verb"], s => ({ parts: [["어제 ", 0], [G.formalPast(s.verb.ko), 1], [".", 0]], en: "I " + G.pastEnglish(VERB(s.verb)) + " yesterday. (formal)", cue: s.verb.ko + " · formal past" })),
    T(/겠어요|V-겠습니다/, ["verb"], s => ({ parts: [["제가 ", 0], [G.plainStem(s.verb.ko, "겠") + "겠어요", 1], [".", 0]], en: "I will " + VERB(s.verb) + ".", cue: s.verb.ko + " · will (intention)" })),
    T(/^-습니다 \/ -ㅂ니다$/, ["verb"], s => ({ parts: [["저는 매일 ", 0], [G.formalPresent(s.verb.ko), 1], [".", 0]], en: "I " + VERB(s.verb) + " every day. (formal)", cue: s.verb.ko + " · formal" })),
    T(/고 싶다/, ["verb"], s => ({ parts: [["저도 ", 0], [G.plainStem(s.verb.ko, "고") + "고 싶어요", 1], [".", 0]], en: "I want to " + VERB(s.verb) + " too.", cue: s.verb.ko + " · want to" })),
    T(/기로 하다/, ["verb"], s => ({ parts: [["내일부터 ", 0], [G.plainStem(s.verb.ko, "기") + "기로 했어요", 1], [".", 0]], en: "I decided to " + VERB(s.verb) + " from tomorrow.", cue: s.verb.ko + " · decided to" })),
    T(/\(으\)러 가다/, ["verb"], s => ({ parts: [["친구하고 ", 0], [G.attachEu(s.verb.ko, "(으)러") + " 가요", 1], [".", 0]], en: "I'm going with a friend to " + VERB(s.verb) + ".", cue: s.verb.ko + " · go to (do)" })),
    T(/^-\(으\)세요$/, ["verb"], s => ({ parts: [["지금 ", 0], [G.attachEu(s.verb.ko, "(으)세요"), 1], [".", 0]], en: "Please " + VERB(s.verb) + " now.", cue: s.verb.ko + " · please (polite request)" })),
    T(/\(으\)십시오/, ["verb"], s => ({ parts: [["지금 ", 0], [G.attachEu(s.verb.ko, "(으)십시오"), 1], [".", 0]], en: "Please " + VERB(s.verb) + " now. (formal)", cue: s.verb.ko + " · formal request" })),
    T(/아\/어야 하다/, ["verb"], s => ({ parts: [["오늘 ", 0], [G.infinitive(s.verb.ko) + "야 해요", 1], [".", 0]], en: "I have to " + VERB(s.verb) + " today.", cue: s.verb.ko + " · have to" })),
    T(/\(으\)ㄹ 수 있다/, ["verb"], s => ({ parts: [["저는 ", 0], [G.attachEu(s.verb.ko, "(으)ㄹ") + " 수 있어요", 1], [".", 0]], en: "I can " + VERB(s.verb) + ".", cue: s.verb.ko + " · can" })),
    T(/\(으\)ㄹ 수 있다 \/ 없다/, ["verb"], s => ({ parts: [["오늘은 ", 0], [G.attachEu(s.verb.ko, "(으)ㄹ") + " 수 없어요", 1], [".", 0]], en: "I can't " + VERB(s.verb) + " today.", cue: s.verb.ko + " · cannot" })),
    T(/\(으\)ㄴ 적이 있다/, ["verb"], s => ({ parts: [["전에 ", 0], [G.attachEu(s.verb.ko, "(으)ㄴ") + " 적이 있어요", 1], [".", 0]], en: "I have tried " + G.gerund(VERB(s.verb)) + " before.", cue: s.verb.ko + " · have done before" })),
    T(/는 게 어때요/, ["verb"], s => ({ parts: [["오늘 ", 0], [G.plainStem(s.verb.ko, "는") + "는 게 어때요", 1], ["?", 0]], en: "How about " + G.gerund(VERB(s.verb)) + " today?", cue: s.verb.ko + " · how about" })),
    T(/V-고 있다(?! \/ V-아)|^V-고 있다$/, ["verb"], s => ({ parts: [["요즘 ", 0], [G.plainStem(s.verb.ko, "고") + "고 있어요", 1], [".", 0]], en: "I'm " + G.gerund(VERB(s.verb)) + " these days.", cue: s.verb.ko + " · be doing" })),
    T(/-아\/어 보다/, ["verb"], s => ({ parts: [["한번 ", 0], [G.infinitive(s.verb.ko) + " 보세요", 1], [".", 0]], en: "Try " + G.gerund(VERB(s.verb)) + " once.", cue: s.verb.ko + " · try doing" })),
    T(/아\/어 보시겠어요/, ["verb"], s => ({ parts: [["한번 ", 0], [G.infinitive(s.verb.ko) + " 보시겠어요", 1], ["?", 0]], en: "Would you like to try " + G.gerund(VERB(s.verb)) + "?", cue: s.verb.ko + " · would you like to try" })),
    T(/아\/어도 되다/, ["verb"], s => ({ parts: [["지금 ", 0], [G.infinitive(s.verb.ko) + "도 돼요", 1], ["?", 0]], en: "May I " + VERB(s.verb) + " now?", cue: s.verb.ko + " · may I" })),
    T(/\(으\)면 안 되다/, ["verb"], s => ({ parts: [["여기에서 ", 0], [G.attachEu(s.verb.ko, "(으)면") + " 안 돼요", 1], [".", 0]], en: "You must not " + VERB(s.verb) + " here.", cue: s.verb.ko + " · must not" })),
    T(/\(으\)려고 하다/, ["verb"], s => ({ parts: [["주말에 ", 0], [G.attachEu(s.verb.ko, "(으)려고") + " 해요", 1], [".", 0]], en: "I plan to " + VERB(s.verb) + " this weekend.", cue: s.verb.ko + " · plan to" })),
    T(/\(으\)려고 하는데/, ["verb"], s => ({ parts: [[G.attachEu(s.verb.ko, "(으)려고") + " 하는데", 1], [" 괜찮아요?", 0]], en: "I'm planning to " + VERB(s.verb) + " — is that okay?", cue: s.verb.ko + " · planning to, and…" })),
    T(/\(으\)려면/, ["verb"], s => ({ parts: [[G.attachEu(s.verb.ko, "(으)려면"), 1], [" 어떻게 해야 해요?", 0]], en: "What should I do to " + VERB(s.verb) + "?", cue: s.verb.ko + " · if you want to" })),
    T(/\(으\)면서/, ["verb", "verb2"], s => ({ parts: [[G.attachEu(s.verb.ko, "(으)면서"), 1], [" " + pol(s.verb2.ko) + ".", 0]], en: "I " + VERB(s.verb2) + " while " + G.gerund(VERB(s.verb)) + ".", cue: s.verb.ko + " · while" })),
    T(/기 전에/, ["verb", "verb2"], s => ({ parts: [[G.plainStem(s.verb.ko, "기") + "기 전에", 1], [" " + pol(s.verb2.ko) + ".", 0]], en: "Before " + G.gerund(VERB(s.verb)) + ", I " + VERB(s.verb2) + ".", cue: s.verb.ko + " · before" })),
    T(/V-\(으\)ㄴ 후에|ㄴ 후부터/, ["verb", "verb2"], s => ({ parts: [[G.attachEu(s.verb.ko, "(으)ㄴ") + " 후에", 1], [" " + pol(s.verb2.ko) + ".", 0]], en: "After " + G.gerund(VERB(s.verb)) + ", I " + VERB(s.verb2) + ".", cue: s.verb.ko + " · after" })),
    T(/고 나서/, ["verb", "verb2"], s => ({ parts: [[G.plainStem(s.verb.ko, "고") + "고 나서", 1], [" " + pol(s.verb2.ko) + ".", 0]], en: "After I " + VERB(s.verb) + ", I " + VERB(s.verb2) + ".", cue: s.verb.ko + " · after doing" })),
    T(/\(으\)ㄹ 때/, ["verb", "verb2"], s => ({ parts: [[G.attachEu(s.verb.ko, "(으)ㄹ") + " 때", 1], [" " + pol(s.verb2.ko) + ".", 0]], en: "When I " + VERB(s.verb) + ", I " + VERB(s.verb2) + ".", cue: s.verb.ko + " · when" })),
    T(/V-거나/, ["verb", "verb2"], s => ({ parts: [["주말에는 ", 0], [G.plainStem(s.verb.ko, "거나") + "거나", 1], [" " + pol(s.verb2.ko) + ".", 0]], en: "On weekends I " + VERB(s.verb) + " or " + VERB(s.verb2) + ".", cue: s.verb.ko + " · or" })),
    T(/자마자/, ["verb", "verb2"], s => ({ parts: [[G.plainStem(s.verb.ko, "자마자") + "자마자", 1], [" " + G.pastPolite(s.verb2.ko) + ".", 0]], en: "As soon as I " + G.pastEnglish(VERB(s.verb)) + ", I " + G.pastEnglish(VERB(s.verb2)) + ".", cue: s.verb.ko + " · as soon as" })),
    T(/기 시작하다/, ["verb"], s => ({ parts: [["어제부터 ", 0], [G.plainStem(s.verb.ko, "기") + "기 시작했어요", 1], [".", 0]], en: "I started " + G.gerund(VERB(s.verb)) + " yesterday.", cue: s.verb.ko + " · start doing" })),
    T(/기 위해서/, ["verb"], s => ({ parts: [[G.plainStem(s.verb.ko, "기") + "기 위해서", 1], [" 열심히 준비해요.", 0]], en: "I'm preparing hard in order to " + VERB(s.verb) + ".", cue: s.verb.ko + " · in order to" })),
    T(/V-게 되다/, ["verb"], s => ({ parts: [["그래서 ", 0], [G.plainStem(s.verb.ko, "게") + "게 됐어요", 1], [".", 0]], en: "So I ended up " + G.gerund(VERB(s.verb)) + ".", cue: s.verb.ko + " · came to, ended up" })),
    T(/\(으\)ㄴ 지/, ["verb"], s => ({ parts: [[G.attachEu(s.verb.ko, "(으)ㄴ") + " 지", 1], [" 두 달 됐어요.", 0]], en: "It's been two months since I " + G.pastEnglish(VERB(s.verb)) + ".", cue: s.verb.ko + " · since" })),
    T(/는 데\(에\) 시간이 걸리다/, ["verb"], s => ({ parts: [[G.plainStem(s.verb.ko, "는") + "는 데", 1], [" 한 시간 걸려요.", 0]], en: "It takes an hour to " + VERB(s.verb) + ".", cue: s.verb.ko + " · it takes (time) to" })),
    T(/는 데 도움이 되다/, ["verb"], s => ({ parts: [["이 책은 한국어를 ", 0], [G.plainStem(s.verb.ko, "는") + "는 데 도움이 돼요", 1], [".", 0]], en: "This book helps (me) " + VERB(s.verb) + " Korean.", cue: s.verb.ko + " · helps to" }), { verb: w => /^(배우다|공부하다|읽다|쓰다|말하다|듣다|이해하다|연습하다)$/.test(w.ko) }),
    T(/아\/어 주다|주세요/, ["verb"], s => ({ parts: [["잠깐 ", 0], [G.infinitive(s.verb.ko) + " 주세요", 1], [".", 0]], en: "Please " + VERB(s.verb) + " for me for a moment.", cue: s.verb.ko + " · do for me" })),
    T(/아\/어 드리다/, ["verb"], s => ({ parts: [["제가 ", 0], [G.infinitive(s.verb.ko) + " 드릴게요", 1], [".", 0]], en: "I'll " + VERB(s.verb) + " for you.", cue: s.verb.ko + " · do for (honorific)" })),
    T(/아\/어 주시기 바랍니다/, ["verb"], s => ({ parts: [["모두 ", 0], [G.infinitive(s.verb.ko) + " 주시기 바랍니다", 1], [".", 0]], en: "Everyone, please " + VERB(s.verb) + ". (formal notice)", cue: s.verb.ko + " · formal request" })),
    T(/지 마십시오/, ["verb"], s => ({ parts: [["여기에서 ", 0], [G.plainStem(s.verb.ko, "지") + "지 마십시오", 1], [".", 0]], en: "Please do not " + VERB(s.verb) + " here. (formal)", cue: s.verb.ko + " · do not (formal)" })),
    T(/아\/어 버리다/, ["verb"], s => ({ parts: [["벌써 ", 0], [G.infinitive(s.verb.ko) + " 버렸어요", 1], [".", 0]], en: "I've already gone and " + G.pastEnglish(VERB(s.verb)) + " (it's done).", cue: s.verb.ko + " · completely (done)" })),
    T(/\(으\)ㅂ시다/, ["verb"], s => ({ parts: [["같이 ", 0], [G.attachEu(s.verb.ko, "(으)ㅂ시다"), 1], [".", 0]], en: "Let's " + VERB(s.verb) + " together.", cue: s.verb.ko + " · let's" })),
    T(/을까요/, ["verb"], s => ({ parts: [["같이 ", 0], [G.attachEu(s.verb.ko, "(으)ㄹ까요"), 1], ["?", 0]], en: "Shall we " + VERB(s.verb) + " together?", cue: s.verb.ko + " · shall we" })),
    T(/같이 V-아요/, ["verb"], s => ({ parts: [["우리 같이 ", 0], [pol(s.verb.ko), 1], [".", 0]], en: "Let's " + VERB(s.verb) + " together.", cue: s.verb.ko + " · let's (casual polite)" })),
    T(/\(으\)시- \+ 과거/, ["verb"], s => ({ parts: [["선생님, 어제 ", 0], [G.attachEu(s.verb.ko, "(으)셨어요"), 1], ["?", 0]], en: "Teacher, did you " + VERB(s.verb) + " yesterday?", cue: s.verb.ko + " · honorific past" })),
    T(/\(으\)면 좋겠다/, ["verb"], s => ({ parts: [["내일은 ", 0], [G.attachEu(s.verb.ko, "(으)면") + " 좋겠어요", 1], [".", 0]], en: "I hope I can " + VERB(s.verb) + " tomorrow.", cue: s.verb.ko + " · I wish / hope" })),
    T(/^못 V \/ 안 V$/, ["verb"], s => ({ parts: [["오늘은 ", 0], ["못 " + pol(s.verb.ko), 1], [".", 0]], en: "I can't " + VERB(s.verb) + " today.", cue: s.verb.ko + " · cannot (못)" }), { verb: w => !isHadaCompound(w.ko) }),
    T(/안 V/, ["verb"], s => ({ parts: [["저는 ", 0], ["안 " + pol(s.verb.ko), 1], [".", 0]], en: "I don't " + VERB(s.verb) + ".", cue: s.verb.ko + " · don't (안)" }), { verb: w => !isHadaCompound(w.ko) }),
    T(/V-지 않다/, ["verb"], s => ({ parts: [["저는 ", 0], [G.plainStem(s.verb.ko, "지") + "지 않아요", 1], [".", 0]], en: "I don't " + VERB(s.verb) + ".", cue: s.verb.ko + " · don't (-지 않다)" })),
    T(/별로 \+ 부정/, ["verb"], s => ({ parts: [["저는 ", 0], ["별로 " + G.plainStem(s.verb.ko, "지") + "지 않아요", 1], [".", 0]], en: "I don't really " + VERB(s.verb) + " much.", cue: s.verb.ko + " · not really (별로)" })),
    /* Adjectives. */
    T(/A-아\/어요 \(ㅂ 불규칙\)/, ["adj"], s => ({ parts: [["오늘은 아주 ", 0], [pol(s.adj.ko), 1], [".", 0]], en: "It's very " + ADJ(s.adj) + " today.", cue: s.adj.ko + " · polite present (ㅂ irregular)" }), { adj: w => isBIrregular(w.ko) }),
    T(/-네요/, ["adj"], s => ({ parts: [["와, 정말 ", 0], [G.plainStem(s.adj.ko, "네") + "네요", 1], ["!", 0]], en: "Wow, it's really " + ADJ(s.adj) + "!", cue: s.adj.ko + " · (surprise) -네요" })),
    T(/아\/어지다/, ["adj"], s => ({ parts: [["요즘 많이 ", 0], [G.infinitive(s.adj.ko) + "졌어요", 1], [".", 0]], en: "It has become much more " + ADJ(s.adj) + " lately.", cue: s.adj.ko + " · become" })),
    T(/A-아\/어 보이다/, ["adj"], s => ({ parts: [["오늘 ", 0], [G.infinitive(s.adj.ko) + " 보여요", 1], [".", 0]], en: "You look " + ADJ(s.adj) + " today.", cue: s.adj.ko + " · look (adj)" })),
    T(/-지만/, ["adj"], s => ({ parts: [["조금 ", 0], [G.plainStem(s.adj.ko, "지만") + "지만", 1], [" 괜찮아요.", 0]], en: "It's a little " + ADJ(s.adj) + ", but it's okay.", cue: s.adj.ko + " · but" })),
    T(/-는데/, ["adj"], s => ({ parts: [["밖이 ", 0], [modifierEnding(s.adj.ko) + "데", 1], [" 괜찮아요?", 0]], en: "It's " + ADJ(s.adj) + " out — are you okay?", cue: s.adj.ko + " · background (-(으)ㄴ데)" })),
    T(/\(으\)니까/, ["adj"], s => ({ parts: [["오늘은 ", 0], [G.attachEu(s.adj.ko, "(으)니까"), 1], [" 내일 만나요.", 0]], en: "Since it's " + ADJ(s.adj) + " today, let's meet tomorrow.", cue: s.adj.ko + " · since, because" })),
    T(/-아서\/어서|-아\/어서/, ["adj"], s => ({ parts: [["오늘은 ", 0], [G.infinitive(s.adj.ko) + "서", 1], [" 집에 있어요.", 0]], en: "It's " + ADJ(s.adj) + " today, so I'm staying home.", cue: s.adj.ko + " · so, because" })),
    T(/기 때문에/, ["adj"], s => ({ parts: [["날씨가 ", 0], [G.plainStem(s.adj.ko, "기") + "기 때문에", 1], [" 집에 있어요.", 0]], en: "Because the weather is " + ADJ(s.adj) + ", I'm staying home.", cue: s.adj.ko + " · because" })),
    T(/-\(으\)면 \//, ["adj"], s => ({ parts: [["날씨가 ", 0], [G.attachEu(s.adj.ko, "(으)면"), 1], [" 집에 있을 거예요.", 0]], en: "If the weather is " + ADJ(s.adj) + ", I'll stay home.", cue: s.adj.ko + " · if" })),
    T(/^-아\/어도/, ["adj"], s => ({ parts: [["조금 ", 0], [G.infinitive(s.adj.ko) + "도", 1], [" 괜찮아요.", 0]], en: "Even if it's a little " + ADJ(s.adj) + ", it's okay.", cue: s.adj.ko + " · even if" }))
  ];

  /* An adjective's -(으)ㄴ form, for -(으)ㄴ데. */
  function modifierEnding(ko) {
    return G.modifier(ko, { adjective: true });
  }

  function templatesFor(point) {
    return TEMPLATES.filter(template => template.match.test(point.title));
  }

  /* Fill a template's slots from the words, different words for each slot. */
  function fill(template, pool, rand) {
    const used = new Set();
    const slots = {};
    for (const slot of template.needs) {
      const kind = slot.replace(/\d$/, "");
      const okFor = template.ok[slot] || template.ok[kind] || (() => true);
      const candidates = (pool[kind] || []).filter(word => !used.has(word.ko) && okFor(word));
      if (!candidates.length) return null;
      const word = pickFrom(candidates, rand);
      used.add(word.ko);
      slots[slot] = word;
    }
    return slots;
  }

  function fromTemplate(point, template, slots, kind) {
    const built = template.build(slots);
    const ko = built.parts.map(part => part[0]).join("");
    const grammar = built.parts.filter(part => part[1] === 1).map(part => part[0]).join(" ");
    const item = {
      point: point.id, kind, source: "template",
      en: built.en, ko,
      words: Object.values(slots).map(word => word.id)
    };
    if (kind === "blank") {
      item.prompt = built.parts.map(part => (part[1] === 1 ? "____" : part[0])).join("");
      item.cue = built.cue;
      item.answer = grammar;
    } else {
      item.prompt = built.en;
      item.answer = ko;
    }
    return item;
  }

  /* The book's example: English → Korean, and a gap where the grammar part
     can be found in it (gapOf). */
  function fromExample(point, kind) {
    const [ko, en] = point.ex || [];
    if (!ko || !en) return null;
    if (kind === "en>ko") return { point: point.id, kind, source: "book", en, ko, prompt: en, answer: ko };
    const gap = gapOf(point, ko);
    if (!gap) return null;
    return { point: point.id, kind, source: "book", en, ko, prompt: gap.prompt, cue: point.title.replace(/^-/, ""), answer: gap.answer };
  }

  /* The word in a book sentence that carries the grammar: the first piece of
     Hangul in each alternative of the title (V-(으)러 가다 → 러), found as
     part of a word of the sentence. */
  function markersOf(title) {
    const out = [];
    String(title).split(/\s*\/\s*/).forEach(alt => {
      const cleaned = alt
        .replace(/\(으\)|\(이\)|\(에\)/g, "")
        .replace(/^(?:Time\s+)?(?:V\/A|V|A|N)?-?\s*/, "")
        .replace(/[A-Z]+\s*\+?\s*/g, " ")
        .replace(/[()?]/g, " ");
      const run = /[가-힣]+/.exec(cleaned);
      if (!run) return;
      let marker = run[0];
      if (marker.length > 1 && marker.endsWith("다")) marker = marker.slice(0, -1);
      if (marker) out.push(marker);
    });
    return out;
  }
  function gapOf(point, ko) {
    const tokens = ko.split(" ");
    for (const marker of markersOf(point.title)) {
      const at = tokens.findIndex(token => token.replace(/[.,!?“”"']/g, "").includes(marker) && token.replace(/[.,!?“”"']/g, "") !== marker || token.replace(/[.,!?“”"']/g, "").endsWith(marker));
      if (at < 0) continue;
      const word = tokens[at].replace(/[.,!?“”"']+$/, "");
      const tail = tokens[at].slice(word.length);
      const prompt = tokens.map((token, i) => (i === at ? "____" + tail : token)).join(" ");
      return { prompt, answer: word };
    }
    return null;
  }

  /* Every sentence a point can give today: template sentences (new words
     each time), then the book's own. */
  function candidatesFor(point, pool, rand, want) {
    const out = [];
    const seen = new Set();
    const add = item => {
      if (!item || seen.has(item.kind + "|" + item.answer)) return;
      seen.add(item.kind + "|" + item.answer);
      out.push(item);
    };
    const templates = templatesFor(point);
    const kinds = ["en>ko", "blank"];
    let tries = 0;
    while (templates.length && out.length < want && tries < want * 6) {
      const template = templates[tries % templates.length];
      const slots = fill(template, pool, rand);
      const kind = kinds[(out.length + (rand() < 0.5 ? 0 : 1)) % 2];
      if (slots) {
        try { add(fromTemplate(point, template, slots, kind)); } catch (_) { /* a word the engine can't take */ }
      }
      tries += 1;
    }
    /* The book's sentence too: always once when there is room, and it is all
       a point without a template has. */
    add(fromExample(point, "en>ko"));
    add(fromExample(point, "blank"));
    return out;
  }

  /* A point's record: { n (measured answers), avg (their mean score), last }. */
  function weakness(record) {
    if (!record || !record.n) return 1;
    return Math.max(0.05, 1 - (Number(record.avg) || 0));
  }

  /* Today's sentences.
       newPoints     the task's grammar points
       reviewPoints  points from earlier tasks
       memory        { point id: record }
       words         [{ id, ko, en, pos }] the learner's words at two stars or
                     more (or what there is)
       seed          the task id
     -> [{ id, point, kind, source, prompt, cue?, answer, ko, en, words? }] */
  function buildItems(options) {
    const rand = seeded(options.seed || "grammar");
    const pool = slotWords(options.words);
    const fresh = options.newPoints || [];
    const review = options.reviewPoints || [];
    const target = options.target || TARGET_ITEMS;
    const plannedReview = review.length ? Math.min(REVIEW_ITEMS, review.length) : 0;
    const newCount = Math.max(fresh.length, target - plannedReview);
    const items = [];
    /* New points share their room evenly; what a point can't fill (one
       with only the book's sentence) goes to the ones that can, up to
       PER_POINT each. */
    const lists = fresh.map(point => candidatesFor(point, pool, rand, Math.min(PER_POINT, newCount)));
    const taken = lists.map(() => 0);
    let left = newCount;
    let progress = true;
    while (left > 0 && progress) {
      progress = false;
      lists.forEach((list, i) => {
        if (left <= 0 || taken[i] >= Math.min(list.length, PER_POINT)) return;
        items.push(list[taken[i]]);
        taken[i] += 1;
        left -= 1;
        progress = true;
      });
    }
    /* Review: the weaker a point, the likelier, one sentence each; more of
       them when the new points left room. */
    const reviewCount = Math.min(review.length, Math.max(plannedReview, target - items.length));
    const memory = options.memory || {};
    const ranked = review
      .map(point => ({ point, key: weakness(memory[point.id]) * (0.5 + rand()) }))
      .sort((a, b) => b.key - a.key)
      .slice(0, reviewCount);
    ranked.forEach(({ point }) => {
      const list = candidatesFor(point, pool, rand, 2);
      if (list.length) items.push(pickFrom(list, rand));
    });
    return shuffle(items, rand).map((item, i) => Object.assign({ id: "s" + i }, item));
  }

  /* ---- 4. grading ---------------------------------------------------------- */

  /* Hangul syllables → their letters (compatibility jamo), so a comparison
     counts one wrong letter, not one wrong syllable. */
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
  const JONG = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
  function jamo(text) {
    const out = [];
    for (const ch of String(text)) {
      const code = ch.charCodeAt(0) - 0xAC00;
      if (code >= 0 && code <= 11171) {
        out.push(CHO[Math.floor(code / 588)], JUNG[Math.floor((code % 588) / 28)]);
        if (code % 28) out.push(JONG[code % 28]);
      } else out.push(ch);
    }
    return out;
  }
  const normalize = text => String(text || "")
    .normalize("NFC")
    .replace(/[.,!?;:·…“”"'‘’()\[\]~]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  function distance(a, b) {
    const m = a.length;
    const n = b.length;
    if (!m) return n;
    if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i += 1) {
      const row = [i];
      for (let j = 1; j <= n; j += 1) {
        row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = row;
    }
    return prev[n];
  }

  /* -> { score 0–1, exact, spacing (right but for the spaces), close } */
  function similarity(given, answer) {
    const g = normalize(given);
    const a = normalize(answer);
    if (!g) return { score: 0, exact: false, spacing: false, close: false };
    if (g === a) return { score: 1, exact: true, spacing: false, close: false };
    const gs = g.replace(/ /g, "");
    const as = a.replace(/ /g, "");
    if (gs === as) return { score: 0.98, exact: false, spacing: true, close: true };
    const gj = jamo(gs);
    const aj = jamo(as);
    const letters = 1 - distance(gj, aj) / Math.max(gj.length, aj.length, 1);
    const score = Math.max(0, Math.min(0.99, letters));
    return { score, exact: false, spacing: false, close: score >= CLOSE };
  }

  /* A point's record after one measured answer. */
  function remember(record, score, on) {
    const n = (record && record.n) || 0;
    const avg = (record && Number(record.avg)) || 0;
    return { n: n + 1, avg: Math.round(((avg * n + score) / (n + 1)) * 1000) / 1000, last: on, seen: n + 1 };
  }

  return {
    BOOK_ORDER, TARGET_ITEMS, REVIEW_ITEMS, CLOSE, REQUEUE, MAX_ASKS,
    parse, shape, today, parseTaskId, taskIdOf,
    TEMPLATES, templatesFor, markersOf, gapOf, buildItems, slotWords, seeded,
    jamo, normalize, similarity, remember
  };
});
