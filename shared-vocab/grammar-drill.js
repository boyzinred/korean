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

  5. TODAY'S 30 — GrammarDrill.pickSession(…): SESSION questions of the
     task's, each exercise type its share. 6. PROGRESSIVE FEEDBACK —
     check / diagnose / hintText / choiceHints: three tries with hints, a
     spacing slip costs none, a word order Korean allows is right.

  4. THE GRADING — GrammarDrill.similarity(given, answer) (kept for scoring
     how close an answer is; the quiz itself grades with check)
     Typed answers are compared letter by letter (jamo: 먹어요 against
     먹었어요 is one letter off, not a wrong word), ignoring punctuation;
     spacing only matters a little. 1 is the answer exactly; ≥ CLOSE is
     close; below that, a miss. Only an exact answer (or one marked correct)
     retires a question; anything else comes back three to five questions
     later. A grammar point's record keeps its average score.
     (The quiz now uses section 6: right within two tries retires a
     question.)
*/
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.GrammarDrill = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  /* The plan store Grammar Practice keeps its tasks and records in
     (korean.studyPlan:<STORE>:v1). A new store started it over on
     2026-12-03, so runs of the earlier versions are left behind. */
  const STORE = "topik-i-guide-grammar-r3";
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
    return items.filter(item => item.type !== "choice" || (item.ans >= 0 && item.ans < item.choices.length && !englishChoices(item)));
  }
  /* A question answered in English (some of E's: 한국어 → English) is left
     out: Grammar Practice is answered in 한국어. */
  const englishChoices = item => item.choices.some(choice => /[A-Za-z]{2}/.test(choice));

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


  /* ---- 5. today's 30 ----------------------------------------------------------- */

  /* The questions a session asks: SESSION of the task's, each exercise type
     its share of them (largest remainders), within a type the ones asked
     least and done worst first, then a fixed shuffle by the task's id. Kept
     in the workbook's order.
       history  { questionId: { n, avg, last } } */
  const SESSION = 30;
  function hash(text) {
    let h = 2166136261;
    for (const ch of String(text)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function quotas(counts, size) {
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    const out = {};
    if (total <= size) { Object.keys(counts).forEach(sec => { out[sec] = counts[sec]; }); return out; }
    const rest = [];
    let given = 0;
    Object.keys(counts).forEach((sec, order) => {
      const exact = (counts[sec] * size) / total;
      out[sec] = Math.floor(exact);
      given += out[sec];
      rest.push({ sec, frac: exact - out[sec], order });
    });
    rest.sort((a, b) => b.frac - a.frac || a.order - b.order);
    for (let i = 0; given < size && i < rest.length; i += 1, given += 1) out[rest[i].sec] += 1;
    return out;
  }
  function pickSession(items, history, seed, size) {
    const want = size || SESSION;
    const held = history || {};
    const counts = {};
    items.forEach(item => { counts[item.sec] = (counts[item.sec] || 0) + 1; });
    const quota = quotas(counts, want);
    const chosen = new Set();
    Object.keys(quota).forEach(sec => {
      items.filter(item => item.sec === sec)
        .map(item => ({ item, h: held[item.id] || null }))
        .sort((a, b) => ((a.h && a.h.n) || 0) - ((b.h && b.h.n) || 0)
          || (a.h ? Number(a.h.avg) || 0 : 0) - (b.h ? Number(b.h.avg) || 0 : 0)
          || String((a.h && a.h.last) || "").localeCompare(String((b.h && b.h.last) || ""))
          || hash(seed + "|" + a.item.id) - hash(seed + "|" + b.item.id))
        .slice(0, quota[sec])
        .forEach(({ item }) => chosen.add(item.id));
    });
    return items.filter(item => chosen.has(item.id));
  }

  /* ---- 6. progressive feedback --------------------------------------------------- */

  /* A typed answer gets TRIES counted tries. A wrong one gets a hint drawn
     from how it differs (hint 1 names the kind of mistake and where, hint 2
     also shows the answer's shape); after the last, the answer. A question
     is done when it is right within KEEP_WITHIN tries; otherwise it comes
     back later in the session. Punctuation never counts; spacing does, but
     a spacing-only slip gets its own note and costs no try. Words in another
     order are right when Korean allows it (see reorderOk). */
  const TRIES = 3;
  const KEEP_WITHIN = 2;
  /* A question's measured score by the try it came right on (a miss is 0). */
  const TRY_SCORE = [0, 1, 0.6, 0.3];

  const PUNCT = /[.,!?;:·…“”"'‘’()\[\]~]/g;
  const clean = text => String(text || "").normalize("NFC").replace(PUNCT, " ").replace(/\s+/g, " ").trim().toLowerCase();
  const wordsOf = text => (clean(text) ? clean(text).split(" ") : []);
  const syllables = word => Array.from(word);

  /* Particles that only a noun takes, and those a verb form can end in too
     (찍은, 먹을, 아이): the second only count when what's before is a known
     word. */
  const PARTICLE_SURE = ["에서", "에게", "한테", "께서", "부터", "까지", "이랑", "으로", "보다", "처럼", "마다", "를", "께", "에"];
  const PARTICLE_SOFT = ["하고", "은", "는", "이", "가", "을", "과", "와", "도", "만", "랑", "로"];
  /* Endings that close a clause (가고 싶어서 → two clauses): words never
     cross them. */
  /* A purpose (사러, 만나려고) goes with its verb but moves with its object
     as one phrase: 기차표를 사러 역에 갔어요 = 역에 기차표를 사러 갔어요. */
  const PURPOSE = ["으러", "러", "으려고", "려고"];
  const CONNECTIVES = ["으면서", "면서", "으니까", "니까", "지만", "는데", "은데", "으려고", "려고", "다가", "도록", "거나", "으면", "면", "고", "서", "으러", "러"];
  /* Words that go before the noun they belong to. */
  const PRONOUNS = new Set(["저", "나", "제", "내", "우리", "저희", "너", "그", "이", "저것", "이것", "그것", "이거", "그거", "저거", "여기", "거기", "저기", "누구", "뭐", "무엇", "어디", "언제", "무슨", "어느", "몇", "어떤", "이런", "그런", "저런", "모든", "다른", "새", "한", "두", "세", "네"]);
  /* Words of time and manner that can sit anywhere before the verb. */
  const FREE = new Set(["어제", "오늘", "내일", "모레", "지금", "요즘", "매일", "자주", "항상", "늘", "가끔", "보통", "같이", "함께", "혼자", "먼저", "다시", "또", "벌써", "아직", "이미", "빨리", "천천히", "일찍", "늦게", "나중에", "아까", "이따가", "곧", "전부", "모두", "다", "많이", "조금", "좀", "주로", "보통", "가끔씩", "매주", "매달", "주말에", "아침에", "저녁에", "밤에"]);

  function endsWithOf(word, list) {
    return list.find(end => word.length > end.length && word.endsWith(end)) || "";
  }
  /* "free": a phrase that can move (a noun with its particle, a time word);
     "clause": the end of a clause; "glue": goes with the next word. */
  function roleOf(word, known) {
    const has = w => Boolean(known && known.has(w));
    if (FREE.has(word)) return "free";
    if (has(word) || PRONOUNS.has(word)) return "glue";
    const hago = word.length > 2 && word.endsWith("하고") ? word.slice(0, -2) : "";
    if (hago && has(hago) && !has(hago + "하다")) return "free";
    if (endsWithOf(word, PARTICLE_SURE)) return "free";
    if (endsWithOf(word, PURPOSE)) return "free";
    if (endsWithOf(word, CONNECTIVES)) return "clause";
    const soft = endsWithOf(word, PARTICLE_SOFT);
    if (soft) {
      const stem = word.slice(0, -soft.length);
      if (has(stem) || PRONOUNS.has(stem)) return "free";
    }
    return "glue";
  }
  /* A sentence's words as clauses of phrases. */
  function phrasesOf(words, known) {
    const clauses = [];
    let clause = [];
    let phrase = [];
    words.forEach((word, i) => {
      phrase.push(word);
      let role = i === words.length - 1 ? "clause" : roleOf(word, known);
      /* An object stays with the purpose after it. */
      if (role === "free" && /[을를]$/.test(word) && i + 1 < words.length - 1 && endsWithOf(words[i + 1], PURPOSE)) role = "glue";
      if (role === "glue") return;
      clause.push(phrase.join(" "));
      phrase = [];
      if (role === "clause") { clauses.push(clause); clause = []; }
    });
    return clauses;
  }
  const sorted = list => list.slice().sort().join("\u0001");
  /* The same words in another order are right when each clause keeps its
     verb last and its phrases whole — 친구를 어제 만났어요 for 어제 친구를
     만났어요 — and clauses keep their order. Anything else (a word torn
     from the noun it describes, the verb moved) is not. */
  function reorderOk(given, answer, known) {
    const g = Array.isArray(given) ? given : wordsOf(given);
    const a = Array.isArray(answer) ? answer : wordsOf(answer);
    if (sorted(g) !== sorted(a)) return false;
    const pg = phrasesOf(g, known);
    const pa = phrasesOf(a, known);
    if (pg.length !== pa.length) return false;
    return pa.every((clause, i) => {
      const other = pg[i];
      return other.length === clause.length && other[other.length - 1] === clause[clause.length - 1]
        && sorted(other.slice(0, -1)) === sorted(clause.slice(0, -1));
    });
  }

  /* Where only the spacing differs: what to change. */
  function spacingNote(g, a) {
    const cuts = list => {
      const out = new Map();
      let n = 0;
      list.forEach((word, i) => { n += syllables(word).length; if (i < list.length - 1) out.set(n, word); });
      return out;
    };
    const gc = cuts(g);
    const ac = cuts(a);
    const notes = [];
    ac.forEach((word, at) => { if (!gc.has(at)) notes.push("add a space after “" + word + "”"); });
    gc.forEach((word, at) => { if (!ac.has(at)) notes.push("no space after “" + word + "”"); });
    return notes.slice(0, 3);
  }

  const hasPast = word => syllables(word).some(ch => {
    const code = ch.charCodeAt(0) - 0xAC00;
    return code >= 0 && code <= 11171 && code % 28 === 20;
  });
  const particleOf = word => endsWithOf(word, PARTICLE_SURE) || endsWithOf(word, PARTICLE_SOFT);

  /* One word given for one word of the answer: what is wrong with it.
     -> { kind, shown (the part of the answer hint 2 may show) } */
  function wordIssue(given, answer) {
    const gs = syllables(given);
    const as = syllables(answer);
    let p = 0;
    while (p < gs.length && p < as.length && gs[p] === as[p]) p += 1;
    const letters = distance(jamo(given), jamo(answer));
    const start = Math.max(1, p);
    if (letters === 1) return { kind: "letter", shown: as.slice(0, start).join("") };
    if (p >= 1 && hasPast(answer) !== hasPast(given)) return { kind: hasPast(answer) ? "past" : "not-past", shown: as.slice(0, start).join("") };
    const particle = particleOf(answer);
    if (particle) {
      const stem = answer.slice(0, -particle.length);
      const rest = given.startsWith(stem) ? given.slice(stem.length) : null;
      if (rest !== null && (rest === "" || PARTICLE_SURE.includes(rest) || PARTICLE_SOFT.includes(rest))) return { kind: "particle", shown: stem };
    }
    if (p >= 1) return { kind: "ending", shown: as.slice(0, p).join("") };
    if (letters <= 2 && as.length >= 3) return { kind: "letters", shown: as[0] };
    return { kind: "word", shown: as[0] };
  }

  /* Word-level alignment (longest common subsequence). */
  function align(g, a) {
    const t = Array.from({ length: g.length + 1 }, () => new Array(a.length + 1).fill(0));
    for (let i = g.length - 1; i >= 0; i -= 1) {
      for (let j = a.length - 1; j >= 0; j -= 1) {
        t[i][j] = g[i] === a[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
      }
    }
    const ops = [];
    let i = 0;
    let j = 0;
    while (i < g.length && j < a.length) {
      if (g[i] === a[j]) { ops.push({ op: "same", g: i, a: j }); i += 1; j += 1; }
      else if (t[i + 1][j] >= t[i][j + 1]) { ops.push({ op: "del", g: i }); i += 1; }
      else { ops.push({ op: "ins", a: j }); j += 1; }
    }
    while (i < g.length) ops.push({ op: "del", g: i++ });
    while (j < a.length) ops.push({ op: "ins", a: j++ });
    return ops;
  }

  const ISSUE_TEXT = {
    letter: w => "“" + w + "” is one letter off.",
    letters: w => "“" + w + "” is nearly right: a couple of letters are off.",
    past: w => "“" + w + "” should be in the past tense.",
    "not-past": w => "“" + w + "” shouldn't be in the past tense.",
    particle: w => "“" + w + "”: the right word, but not the right particle.",
    ending: w => "“" + w + "” starts right; check its ending.",
    word: w => "“" + w + "” isn't the word here."
  };

  /* A wrong typed answer, analysed.
     -> { issues: [{ kind, text, at }], shape (the answer with its unfound
          parts hidden: hint 2) } */
  function diagnose(givenText, answerText) {
    const g = wordsOf(givenText);
    const a = wordsOf(answerText);
    const issues = [];
    const reveal = a.map(() => null);
    const hide = (word, shown) => {
      const keep = syllables(shown || "");
      const rest = Math.max(0, syllables(word).length - keep.length);
      return keep.join("") + "□".repeat(rest);
    };
    if (sorted(g) === sorted(a)) {
      issues.push({ kind: "order", text: "All the right words, but not in an order that works here: keep each clause's verb at its end and each word beside the one it goes with." });
      return { issues, shape: a.map((word, i) => (i === 0 ? word : hide(word, ""))).join(" "), hintOrder: true };
    }
    const ops = align(g, a);
    ops.forEach(op => { if (op.op === "same") reveal[op.a] = a[op.a]; });
    /* Words in both leftovers were only moved. */
    const dels = ops.filter(op => op.op === "del").map(op => op.g);
    const inss = ops.filter(op => op.op === "ins").map(op => op.a);
    const moved = [];
    inss.slice().forEach(j => {
      const k = dels.findIndex(i => g[i] === a[j]);
      if (k < 0) return;
      moved.push(a[j]);
      reveal[j] = a[j];
      dels.splice(k, 1);
      inss.splice(inss.indexOf(j), 1);
    });
    /* Pair what's left in order: a changed word; the rest is missing or extra. */
    const pairs = Math.min(dels.length, inss.length);
    for (let k = 0; k < pairs; k += 1) {
      const issue = wordIssue(g[dels[k]], a[inss[k]]);
      issues.push({ kind: issue.kind, text: ISSUE_TEXT[issue.kind](g[dels[k]]), at: inss[k] });
      reveal[inss[k]] = hide(a[inss[k]], issue.shown);
    }
    inss.slice(pairs).forEach(j => {
      const before = j > 0 ? a[j - 1] : "";
      issues.push({ kind: "missing", text: "A word is missing" + (j === 0 ? " at the start." : before && reveal[j - 1] === before ? " after “" + before + "”." : "."), at: j });
      reveal[j] = hide(a[j], syllables(a[j])[0]);
    });
    dels.slice(pairs).forEach(i => issues.push({ kind: "extra", text: "“" + g[i] + "” isn't needed.", at: a.length }));
    if (moved.length) issues.push({ kind: "order", text: "“" + moved[0] + "” is in the right sentence but in the wrong place.", at: a.indexOf(moved[0]) });
    issues.sort((x, y) => x.at - y.at);
    /* The same note twice ("A word is missing.") becomes one with a count. */
    const merged = [];
    issues.forEach(issue => {
      const same = merged.find(held => held.text === issue.text);
      if (same) same.count += 1;
      else merged.push(Object.assign({ count: 1 }, issue));
    });
    merged.forEach(issue => {
      if (issue.count > 1 && issue.kind === "missing") issue.text = issue.count + " words are missing" + issue.text.slice("A word is missing".length);
    });
    return { issues: merged, shape: reveal.map((word, i) => word || hide(a[i], "")).join(" ") };
  }

  /* A typed try.
     -> { verdict: "right" | "spacing" | "wrong", reordered, note (spacing),
          issues, shape } */
  function check(givenText, answerText, known) {
    const g = wordsOf(givenText);
    const a = wordsOf(answerText);
    if (!g.length) return { verdict: "wrong", issues: [{ kind: "empty", text: "Nothing was written." }], shape: a.map(w => "□".repeat(syllables(w).length)).join(" ") };
    if (g.join(" ") === a.join(" ")) return { verdict: "right", reordered: false };
    if (g.join("") === a.join("")) return { verdict: "spacing", note: spacingNote(g, a) };
    if (reorderOk(g, a, known)) return { verdict: "right", reordered: true };
    /* The same words in an order that works, the spacing aside. */
    return Object.assign({ verdict: "wrong" }, diagnose(givenText, answerText));
  }

  /* The text of hint `level` (1 or 2) for a wrong try. */
  function hintText(result, level) {
    const lines = result.issues.slice(0, 3).map(issue => issue.text);
    if (level >= 2 && result.shape) lines.push("The answer's shape: " + result.shape);
    return lines;
  }

  /* A choice question's hints, weakest first. */
  function choiceHints(item, point) {
    const out = [];
    const mask = text => {
      let masked = String(text || "");
      [item.answer, String(item.answer).replace(/[.?!]$/, "")].filter(Boolean).forEach(part => { masked = masked.split(part).join("____"); });
      return masked;
    };
    if (item.sec === "A") {
      out.push("It has " + syllables(item.answer).length + " syllables.");
      out.push("It starts with “" + syllables(item.answer)[0] + "”.");
      return out;
    }
    if (item.sec === "G" && item.passageEn) out.push("The passage in English: " + mask(item.passageEn));
    if (point && (point.title || point.meaning)) out.push(mask("This is about " + [point.title, point.meaning].filter(Boolean).join(": ") + "."));
    if (item.why) out.push(mask(item.why));
    if (!out.length) out.push("Rule out the choices that don't fit the sentence.");
    return out.slice(0, 2);
  }

  /* A question's record after a session: { n, avg, last, tries }. */
  function rememberQuestion(record, tries, right, on) {
    const score = right ? TRY_SCORE[Math.min(tries, TRIES)] : 0;
    return Object.assign(remember(record, score, on), { tries: right ? tries : 0 });
  }

  return {
    STORE, BOOK_ORDER, CATCH_UP, CLOSE, REQUEUE, RUNNING_LOW, SECTIONS, SESSION, TRIES, KEEP_WITHIN, TRY_SCORE,
    pickSession, quotas, wordsOf, clean, roleOf, phrasesOf, reorderOk, spacingNote, wordIssue, diagnose, check, hintText, choiceHints, rememberQuestion,
    parse, shape, parseWords, today, parseTaskId, taskIdOf,
    markersOf, gapOf, dialogueGap, unitItems, practiceItems, maxAsks,
    jamo, normalize, similarity, remember
  };
});
