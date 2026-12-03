/*
  grammar-drill.js
  ----------------------------------------------------------------------------
  Today's Tasks' Grammar Practice: the Complete Guide to the TOPIK I One-Week
  Workbooks, unit by unit — every example and every written exercise. No
  DOM, no storage — index.html and grammar-quiz.html drive it, and
  shared-vocab/test-grammar-drill.js tests it.

  1. THE MATERIAL
     GrammarDrill.parse(grammarHtml)  the grammar page's data (its
       `const DATA = {…};` line): eight workbooks of eight units, each with
       four grammar points (example, A/B dialogue) and exercises C–G.
     GrammarDrill.parseWords(vocabHtml)  the vocabulary page's GUIDE_WORDS:
       each core word's example sentence.
     shared-vocab/topik-i-guide-ab.js  exercises A and B, which only the
       PDFs had.
     The units are the vocabulary plan's units, in the same order
     (study-plan.js PLANS), so unit k of each goes with unit k of the other.

  2. THE SCHEDULE — GrammarDrill.today(…)
     One Grammar Practice task a day, beside the vocabulary quizzes. It
     started (2026-12-03) behind the vocabulary, so a day covers two units
     until it has caught up with the vocabulary's unit for the day, then
     one, in step with it. A task's id names the vocabulary study day it
     belongs to and its units, p<k>:d<day>:<from>-<to> (unit indexes, `to`
     not included), so its record always points at the same material. A
     task finished today stays on show, ticked, until a later date — or
     until the vocabulary moves on to its next study day early (Today's
     Tasks' "Move on"); nothing piles up while you're away. (The earlier
     template sentences' tasks, g<k>:grammar:…, are not read any more.)

  3. THE QUESTIONS — GrammarDrill.unitItems(…) / practiceItems(…)
     A unit, in the workbook's order, its question types kept:
       V   each core word's example        English → 한국어, typed
       X   each grammar point's example    English → 한국어, typed
       DL  each grammar point's dialogue   the grammar part blanked, typed
       A   뜻이 같은 말을 고르십시오         the English → pick from the bank
       B   알맞게 바꾸어 쓰십시오             complete the sentence, typed
       C   밑줄 친 표현의 의미               choose ①–④
       D   알맞은 형태를 쓰십시오             typed
       E   뜻이 같은 문장                    choose ①–④
       F   알맞은 것을 고르십시오             choose ①–④ (the reason is shown
                                           afterwards, not written: answers
                                           stay checkable)
       G   다음 글을 읽고                    the passage, choose ①–④
     (The workbooks' listening pages, H–J and dictation, need their audio,
     which isn't available, so they are left out.)

  4. THE GRADING — GrammarDrill.similarity(given, answer)
     Typed answers are compared letter by letter (jamo: 먹어요 against
     먹었어요 is one letter off, not a wrong word), ignoring punctuation;
     spacing only matters a little. 1 is the answer exactly; ≥ CLOSE is
     close; below that, a miss. Only an exact answer (or one marked correct)
     retires a question; anything else comes back three to five questions
     later. A grammar point's record keeps its average score.
*/
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.GrammarDrill = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const BOOK_ORDER = ["p1l", "p1r", "p2l", "p2r", "m1l", "m1r", "m2l", "m2r"];
  /* Units a day while catching up with the vocabulary. */
  const CATCH_UP = 2;
  const CLOSE = 0.85;
  /* A miss comes back this many questions later (at random in the range). */
  const REQUEUE = [3, 5];
  /* Asks in one quiz, misses included, as a multiple of its questions, so a
     bad day still ends. */
  const MAX_ASK_FACTOR = 2;
  /* Today's Tasks warns when this few units are left to learn. */
  const RUNNING_LOW = 5;

  /* ---- 1. the material -------------------------------------------------------- */

  function parse(html) {
    const match = /const DATA = (\{.*\});\s*$/m.exec(String(html));
    if (!match) throw new Error("No grammar data found on the grammar page.");
    return shape(JSON.parse(match[1]));
  }

  /* -> { units: [{ index, id, book, n, ko, en, bookKo, points, exercises }], byId }
     a point: { id, unit, title, meaning, form, ex: [ko, en], dialogue, … } */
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
        const ex = (book.units_ex || []).find(entry => entry.unit === unit.n);
        units.push({
          index, id: "unit-" + book.id + "-" + unit.n, book: book.id, n: unit.n, ko: unit.ko, en: unit.en, bookKo: book.ko,
          points, exercises: ex ? ex.questions : []
        });
      });
    });
    return { units, byId };
  }

  /* The vocabulary page's words: `const GUIDE_WORDS = [ {…}, … ];`. */
  function parseWords(html) {
    const text = String(html);
    const start = text.indexOf("const GUIDE_WORDS = [");
    if (start < 0) throw new Error("No word data found on the vocabulary page.");
    const open = text.indexOf("[", start);
    const close = text.indexOf("\n    ];", open);
    const body = text.slice(open + 1, close < 0 ? text.indexOf("];", open) : close).trim().replace(/,\s*$/, "");
    return JSON.parse("[" + body + "]");
  }

  /* ---- 2. the schedule -------------------------------------------------------- */

  const TASK_RE = /^p(\d+):d(\d+):(\d+)-(\d+)$/;

  function parseTaskId(id) {
    const match = TASK_RE.exec(String(id || ""));
    return match ? { k: Number(match[1]), day: Number(match[2]), from: Number(match[3]), to: Number(match[4]) } : null;
  }
  const taskIdOf = (k, day, from, to) => "p" + k + ":d" + day + ":" + from + "-" + to;

  /* The Grammar Practice task to show today.
       unitCount   units (64)
       records     the grammar plan's task records { id: record }
       vocabDay    the vocabulary's study day (0-based); its unit is the same
                   index while there are units
       today       YYYY-MM-DD
     -> { task: { id, k, day, from, to, status, record, catchUp } | null,
          covered (units done), left (units not yet given), finished, waiting } */
  function today(options) {
    const unitCount = Math.max(0, options.unitCount | 0);
    const vocabDay = Math.max(0, options.vocabDay | 0);
    const held = options.records || {};
    const list = Object.keys(held).map(id => {
      const parsed = parseTaskId(id);
      return parsed && held[id] ? Object.assign(parsed, { id, record: held[id] }) : null;
    }).filter(Boolean).sort((a, b) => a.k - b.k);
    const isDone = task => task.record && task.record.status === "done";
    const covered = list.filter(isDone).reduce((max, task) => Math.max(max, task.to), 0);
    const left = Math.max(0, unitCount - covered);
    const target = Math.min(unitCount, Math.min(vocabDay, unitCount - 1) + 1);
    const shapeOf = (task, status) => Object.assign({}, task, { status, catchUp: task.to - task.from > 1 });
    const base = { covered, left };
    /* One under way carries on, whatever day it is. */
    const open = list.find(task => !isDone(task));
    if (open) return Object.assign(base, { task: shapeOf(open, "in-progress"), finished: false, waiting: false });
    /* Finished today, for this study day: stays on show. */
    const last = list.filter(isDone).pop();
    if (last && String(last.record.completedOn || "") >= options.today && last.day >= vocabDay) {
      return Object.assign(base, { task: shapeOf(last, "completed"), finished: false, waiting: false });
    }
    if (covered >= unitCount) return Object.assign(base, { task: null, finished: true, waiting: false });
    const gap = target - covered;
    if (gap <= 0) return Object.assign(base, { task: null, finished: false, waiting: true });
    const n = Math.min(CATCH_UP, gap);
    const k = list.length ? list[list.length - 1].k + 1 : 0;
    const task = { id: taskIdOf(k, vocabDay, covered, covered + n), k, day: vocabDay, from: covered, to: covered + n, record: null };
    return Object.assign(base, { task: shapeOf(task, "not-started"), finished: false, waiting: false });
  }

  /* ---- 3. the questions ------------------------------------------------------- */

  const SECTIONS = {
    V: { ko: "어휘 예문", en: "Vocabulary example · English → 한국어" },
    X: { ko: "문법 예문", en: "Grammar example · English → 한국어" },
    DL: { ko: "대화", en: "Dialogue · fill in the blank" },
    A: { ko: "A. 뜻이 같은 말을 고르십시오.", en: "Pick the word with this meaning" },
    B: { ko: "B. 알맞게 바꾸어 쓰십시오.", en: "Complete the sentence (each word once)" },
    C: { ko: "C. 밑줄 친 표현의 의미를 고르십시오.", en: "What does the underlined part mean?" },
    D: { ko: "D. 알맞은 형태를 쓰십시오.", en: "Write the form" },
    E: { ko: "E. 뜻이 같은 문장을 고르십시오.", en: "Pick the sentence with the same meaning" },
    F: { ko: "F. 알맞은 것을 고르십시오.", en: "Pick the form that fits" },
    G: { ko: "G. 다음 글을 읽고 물음에 답하십시오.", en: "Read and answer" }
  };

  /* The word in a sentence that carries a grammar point: the first piece of
     Hangul in each alternative of its title (V-(으)러 가다 → 러), found as
     part of a word of the sentence — not just its first letter (아 in 아주). */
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
  const bare = token => token.replace(/[.,!?“”"']/g, "");
  function carries(token, marker) {
    const word = bare(token);
    if (word === marker) return true;
    const at = word.lastIndexOf(marker);
    return at > 0 || (at === 0 && marker.length > 1);
  }
  function gapOf(point, ko) {
    const tokens = ko.split(" ");
    for (const marker of markersOf(point.title)) {
      const at = tokens.findIndex(token => carries(token, marker));
      if (at < 0) continue;
      const word = tokens[at].replace(/[.,!?“”"']+$/, "");
      const tail = tokens[at].slice(word.length);
      const prompt = tokens.map((token, i) => (i === at ? "____" + tail : token)).join(" ");
      return { prompt, answer: word };
    }
    return null;
  }

  /* Dialogue lines whose grammar the markers can't find, with the part to
     blank, set by hand. */
  const DIALOGUE_GAPS = {
    "네, 지난주에 샀어요.": "샀어요",
    "시장에 가요.": "시장에",
    "네, 먼저 다시 보내야 해요.": "보내야 해요",
    "신발을 바꾼 적 있어요?": "바꾼 적",
    "아니요, 몰라요.": "몰라요",
    "저녁 여섯 시까지요.": "시까지요",
    "가방을 사고 싶어서 해요.": "싶어서",
    "아니요. 하나는 뜨지만 하나는 가라앉아요.": "뜨지만",
    "네, 계세요.": "계세요",
    "어제 찍은 거예요.": "찍은",
    "두 달 전에 이사했어요.": "이사했어요",
    "역에서 가까워서요.": "가까워서요",
    "친구가 준 초대장이에요.": "준",
    "고기 삼 인분 주세요.": "삼 인분",
    "파란 가방을 골랐어요.": "파란",
    "그 시간에는 문자로 보내 주세요.": "보내 주세요",
    "일찍 자면 좀 나을 거예요.": "나을 거예요",
    "고양이는 어땠어요?": null,
    "네, 아주 추워요.": "추워요",
    "스물한 살이에요.": "살이에요",
    "꽃을 사 드릴 거예요.": "사 드릴",
    "집에 돌아올 때요.": "돌아올 때요",
    "신발을 신고 들어가도 돼요?": "들어가도 돼요",
    "오른쪽 문을 이용해 주시기 바랍니다.": "이용해 주시기 바랍니다",
    "제가 장소를 알려 줄게요.": "알려 줄게요"
  };

  /* A dialogue as a gap question: { prompt (both lines, one with ____),
     answer, ko (both lines) }. */
  function dialogueGap(point) {
    const lines = (point.dialogue || []).map(line => String(line).trim()).filter(Boolean);
    if (!lines.length) return null;
    const speech = lines.map(line => line.replace(/^[AB]\.\s*/, ""));
    const tryLine = (i, answer) => {
      const text = speech[i];
      const at = answer ? text.indexOf(answer) : -1;
      if (at < 0) return null;
      const prompt = lines.map((line, j) => (j === i ? line.replace(text, text.slice(0, at) + "____" + text.slice(at + answer.length)) : line));
      return { prompt: prompt.join("\n"), answer, ko: lines.join("\n") };
    };
    /* Hand-set first, B's reply before A's line. */
    for (const i of [1, 0]) {
      if (speech[i] !== undefined && Object.prototype.hasOwnProperty.call(DIALOGUE_GAPS, speech[i])) {
        const answer = DIALOGUE_GAPS[speech[i]];
        if (answer) return tryLine(i, answer);
      }
    }
    for (const i of [1, 0]) {
      if (speech[i] === undefined || DIALOGUE_GAPS[speech[i]] === null) continue;
      const gap = gapOf(point, speech[i]);
      if (gap) return tryLine(i, gap.answer);
    }
    return null;
  }

  const LETTERS = "ABCDEFGHIJKL";

  /* One unit's questions, in the workbook's order.
       unit   a parse() unit
       words  parseWords() — the unit's core words give V
       ab     topik-i-guide-ab.js
     -> [{ id, unit, sec, type: "typed"|"choice", prompt, … }] */
  function unitItems(unit, words, ab) {
    const items = [];
    const base = unit.book + "-" + unit.n + "-";
    const add = item => items.push(Object.assign({ unit: unit.index }, item));
    /* V: the vocabulary bank's examples. */
    (words || []).filter(word => word.book === unit.book && word.unit === unit.n && word.list === "core" && Array.isArray(word.ex) && word.ex[0] && word.ex[1])
      .forEach(word => add({
        id: base + "V-" + word.id, sec: "V", type: "typed", prompt: word.ex[1], cue: word.ko, answer: word.ex[0], ko: word.ex[0], en: word.ex[1]
      }));
    /* X and DL: each grammar point's example and dialogue. */
    unit.points.forEach(point => {
      const [ko, en] = point.ex || [];
      if (ko && en) add({ id: base + "X-" + point.id, sec: "X", type: "typed", point: point.id, prompt: en, cue: point.title, answer: ko, ko, en });
      const gap = dialogueGap(point);
      if (gap) add({ id: base + "DL-" + point.id, sec: "DL", type: "typed", point: point.id, prompt: gap.prompt, cue: point.title, answer: gap.answer, ko: gap.ko, en: point.meaning || "" });
    });
    /* A and B: from the PDFs. */
    const sheet = ((ab || {})[unit.book] || []).find(entry => entry.unit === unit.n);
    if (sheet) {
      sheet.a.forEach(([en, answer], i) => add({
        id: base + "A" + (i + 1), sec: "A", type: "choice", prompt: en, choices: sheet.bank.slice(), keys: LETTERS.slice(0, sheet.bank.length).split(""),
        ans: sheet.bank.indexOf(answer), answer, en
      }));
      sheet.b.forEach(([q, answer], i) => add({
        id: base + "B" + (i + 1), sec: "B", type: "typed", prompt: q, bank: sheet.bbank.slice(), answer, ko: q.replace("____", answer)
      }));
    }
    /* C–G: the grammar page's exercises. */
    ["C", "D", "E", "F", "G"].forEach(sec => {
      unit.exercises.filter(q => q.kind === sec).forEach(q => {
        const item = { id: q.id, sec, point: q.bundle || undefined, prompt: q.q, why: q.why || "" };
        if (sec === "D") Object.assign(item, { type: "typed", answer: q.answer });
        else Object.assign(item, { type: "choice", choices: q.opts.slice(), keys: ["1", "2", "3", "4"], ans: q.ans - 1, answer: q.opts[q.ans - 1] });
        if (q.under) item.under = q.under;
        if (q.passage) Object.assign(item, { passage: q.passage, passageEn: q.passageEn || "" });
        add(item);
      });
    });
    return items.filter(item => item.type !== "choice" || (item.ans >= 0 && item.ans < item.choices.length));
  }

  /* The questions of a run of units, unit after unit. */
  function practiceItems(grammar, from, to, words, ab) {
    return grammar.units.slice(from, to).flatMap(unit => unitItems(unit, words, ab));
  }
  const maxAsks = count => Math.max(10, Math.ceil(count * MAX_ASK_FACTOR));

  /* ---- 4. grading ------------------------------------------------------------ */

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
    BOOK_ORDER, CATCH_UP, CLOSE, REQUEUE, RUNNING_LOW, SECTIONS,
    parse, shape, parseWords, today, parseTaskId, taskIdOf,
    markersOf, gapOf, dialogueGap, unitItems, practiceItems, maxAsks,
    jamo, normalize, similarity, remember
  };
});
