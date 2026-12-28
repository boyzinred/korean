/*
  grammar-translate-gen.js
  ----------------------------------------------------------------------------
  Dynamic Easy / Hard translation exercise generator for all grammar quizzes
  (moon-korean.html, topik-i-complete-guide-grammar.html,
  topik-ii-workbook-grammar.html).

  - Easy mode: translate ONLY the grammar particle / form + word(s) attached
    to it (English -> 한국어, typed).
  - Hard mode: translate a full dynamically-assembled sentence using that
    grammar point (English -> 한국어, typed).
  - Never uses fixed pre-written Q&A pairs: every run plugs fresh random words
    of the appropriate word class (N, V, A, Place, Time, Person, Counter) from
    TopikVocab + book pools and conjugates them with KoreanGrammar.
  - Returns base-form `vocab` pairs [[ko, en], ...] excluding the target
    grammar particle/ending itself, and renders a collapsed vocab box whose
    individual words are also collapsed so translations aren't all spoiled at
    once.
*/
(function (root, factory) {
  const api = factory(
    root.KoreanGrammar || (typeof require === "function" ? require("./korean-grammar.js") : null),
    root.TopikVocab || (typeof require === "function" ? require("./topik-vocab-topik-i.js") : null)
  );
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.GrammarTranslateGen = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (KG, TV) {
  "use strict";

  const pick = list => list[Math.floor(Math.random() * list.length)];
  const pickTwo = list => {
    if (list.length < 2) return [list[0], list[0]];
    const a = pick(list);
    let b = pick(list);
    for (let i = 0; i < 8 && b.ko === a.ko; i++) b = pick(list);
    return [a, b];
  };

  /* ---- Clean vocabulary pools built from TopikVocab + book basics ---------- */
  function cleanEn(raw) {
    return String(raw || "")
      .replace(/\([^)]*\)/g, " ")
      .split(/[/;,]|\s{2,}/)[0]
      .replace(/\s+/g, " ")
      .trim();
  }

  function isSimpleHangul(ko) {
    return /^[가-힣]{1,5}$/.test(ko);
  }

  const rawTopik = (TV && (TV.WORDS || TV)) || [];
  const POOLS = (() => {
    const nouns = [];
    const places = [];
    const people = [];
    const times = [];
    const verbs = [];
    const adjs = [];
    const seen = new Set();

    const add = (arr, ko, en) => {
      const k = String(ko || "").trim();
      const e = cleanEn(en);
      if (!k || !e || !isSimpleHangul(k)) return;
      const key = arr === verbs ? "v:" + k : arr === adjs ? "a:" + k : "n:" + k;
      if (seen.has(key)) return;
      seen.add(key);
      arr.push({ ko: k, en: e });
    };

    /* Seed core everyday words from Unit 3 & TOPIK I so every semantic slot
       has clean, unambiguous entries even if TopikVocab isn't loaded. */
    [
      ["사과", "apple"], ["수박", "watermelon"], ["딸기", "strawberry"], ["빵", "bread"],
      ["우유", "milk"], ["커피", "coffee"], ["물", "water"], ["주스", "juice"],
      ["책", "book"], ["신문", "newspaper"], ["가방", "bag"], ["모자", "hat"],
      ["우산", "umbrella"], ["시계", "watch"], ["선물", "gift"], ["편지", "letter"],
      ["영화", "movie"], ["음악", "music"], ["노래", "song"], ["사진", "photo"],
      ["옷", "clothes"], ["구두", "dress shoes"], ["바지", "pants"], ["꽃", "flower"],
      ["과일", "fruit"], ["음식", "food"], ["밥", "rice"], ["고기", "meat"],
      ["지갑", "wallet"], ["책상", "desk"], ["의자", "chair"], ["종이", "paper"]
    ].forEach(([ko, en]) => add(nouns, ko, en));

    [
      ["학교", "school"], ["집", "house"], ["도서관", "library"], ["회사", "company"],
      ["시장", "market"], ["백화점", "department store"], ["은행", "bank"], ["병원", "hospital"],
      ["식당", "restaurant"], ["공원", "park"], ["서점", "bookstore"], ["우체국", "post office"],
      ["극장", "theater"], ["공항", "airport"], ["교실", "classroom"], ["카페", "cafe"],
      ["약국", "pharmacy"], ["바다", "sea"], ["산", "mountain"], ["서울", "Seoul"], ["부산", "Busan"]
    ].forEach(([ko, en]) => add(places, ko, en));

    [
      ["친구", "friend"], ["동생", "younger sibling"], ["선생님", "teacher"],
      ["어머니", "mother"], ["아버지", "father"], ["학생", "student"],
      ["언니", "older sister"], ["형", "older brother"], ["아이", "child"],
      ["가족", "family"], ["가수", "singer"], ["할아버지", "grandfather"]
    ].forEach(([ko, en]) => add(people, ko, en));

    [
      ["아침", "morning"], ["저녁", "evening"], ["주말", "weekend"], ["월요일", "Monday"],
      ["토요일", "Saturday"], ["일요일", "Sunday"], ["봄", "spring"], ["여름", "summer"],
      ["가을", "autumn"], ["겨울", "winter"], ["오후", "afternoon"], ["오전", "morning"],
      ["방학", "vacation"], ["생일", "birthday"]
    ].forEach(([ko, en]) => add(times, ko, en));

    [
      ["먹다", "to eat"], ["마시다", "to drink"], ["읽다", "to read"], ["보다", "to watch"],
      ["사다", "to buy"], ["만들다", "to make"], ["공부하다", "to study"], ["운동하다", "to exercise"],
      ["배우다", "to learn"], ["가르치다", "to teach"], ["쓰다", "to write"], ["만나다", "to meet"],
      ["기다리다", "to wait"], ["보내다", "to send"], ["주다", "to give"], ["받다", "to receive"],
      ["가다", "to go"], ["오다", "to come"], ["살다", "to live"], ["일하다", "to work"],
      ["자다", "to sleep"], ["쉬다", "to rest"], ["앉다", "to sit"], ["열다", "to open"],
      ["닫다", "to close"], ["걷다", "to walk"], ["듣다", "to listen"], ["부르다", "to sing"]
    ].forEach(([ko, en]) => add(verbs, ko, en));

    [
      ["좋다", "to be good"], ["크다", "to be big"], ["작다", "to be small"],
      ["많다", "to be many"], ["적다", "to be few"], ["비싸다", "to be expensive"],
      ["싸다", "to be cheap"], ["맛있다", "to be delicious"], ["재미있다", "to be interesting"],
      ["어렵다", "to be difficult"], ["쉽다", "to be easy"], ["덥다", "to be hot"],
      ["춥다", "to be cold"], ["따뜻하다", "to be warm"], ["바쁘다", "to be busy"],
      ["예쁘다", "to be pretty"], ["빠르다", "to be fast"], ["멀다", "to be far"],
      ["가깝다", "to be close"], ["친절하다", "to be kind"], ["복잡하다", "to be crowded"],
      ["아프다", "to be sick"], ["피곤하다", "to be tired"], ["조용하다", "to be quiet"]
    ].forEach(([ko, en]) => add(adjs, ko, en));

    /* Supplement dynamically from TopikVocab (TOPIK I 1,358 words). */
    const SKIP_TIME = new Set([
      "어제", "오늘", "내일", "모레", "그제", "언제", "지금", "요즘",
      "이번", "다음", "지난", "올해", "작년", "내년", "전", "후", "동안", "때", "당시", "순간", "미래", "과거", "현재", "최근", "평소"
    ]);
    const SKIP_VERB = new Set(["하다", "되다", "이다", "아니다", "있다", "없다", "모르다", "알다", "못하다", "잘하다"]);
    rawTopik.forEach(w => {
      if (!w || !isSimpleHangul(w.korean)) return;
      const pos = w.partOfSpeech;
      const en = cleanEn(w.meaning);
      if (!en || en.length > 22) return;
      if (pos === "noun") {
        if (w.topic === "places") add(places, w.korean, en);
        else if (w.topic === "people" || w.topic === "family") add(people, w.korean, en);
        else if (w.topic === "time" && !SKIP_TIME.has(w.korean)) add(times, w.korean, en);
        else if (w.topic === "food" || w.topic === "daily-life" || w.topic === "culture-leisure" || w.topic === "shopping-money") {
          add(nouns, w.korean, en);
        }
      } else if (pos === "verb" && /다$/.test(w.korean) && !SKIP_VERB.has(w.korean)) {
        add(verbs, w.korean, /^to /i.test(en) ? en : "to " + en);
      } else if (pos === "adjective" && /다$/.test(w.korean) && !SKIP_VERB.has(w.korean)) {
        add(adjs, w.korean, /^to be /i.test(en) ? en : "to be " + en.replace(/^to\s+/i, ""));
      }
    });

    const transports = [
      { ko: "버스", en: "bus" }, { ko: "기차", en: "train" }, { ko: "지하철", en: "subway" },
      { ko: "비행기", en: "airplane" }, { ko: "자전거", en: "bicycle" }, { ko: "배", en: "ship" },
      { ko: "택시", en: "taxi" }, { ko: "자동차", en: "car" }
    ];
    const tools = [
      { ko: "가위", en: "scissors" }, { ko: "칼", en: "knife" },
      { ko: "숟가락", en: "spoon" }, { ko: "젓가락", en: "chopsticks" },
      { ko: "연필", en: "pencil" }, { ko: "볼펜", en: "pen" }
    ];
    const directions = [
      { ko: "오른쪽", en: "right" }, { ko: "왼쪽", en: "left" },
      { ko: "앞", en: "front" }, { ko: "뒤", en: "back" }
    ];
    const counters = [
      { ko: "개", en: "item", nKo: "두", nEn: "two" },
      { ko: "개", en: "item", nKo: "세", nEn: "three" },
      { ko: "개", en: "item", nKo: "열", nEn: "ten" },
      { ko: "명", en: "person", nKo: "다섯", nEn: "five" },
      { ko: "시간", en: "hour", nKo: "두", nEn: "two" },
      { ko: "시간", en: "hour", nKo: "세", nEn: "three" },
      { ko: "분", en: "minute", nKo: "10", nEn: "10" },
      { ko: "분", en: "minute", nKo: "30", nEn: "30" },
      { ko: "번", en: "time", nKo: "다섯", nEn: "five" },
      { ko: "권", en: "book", nKo: "두", nEn: "two" },
      { ko: "잔", en: "cup", nKo: "세", nEn: "three" },
      { ko: "병", en: "bottle", nKo: "두", nEn: "two" }
    ];
    const transitive = [
      { ko: "먹다", en: "to eat" }, { ko: "사다", en: "to buy" }, { ko: "보다", en: "to watch" },
      { ko: "읽다", en: "to read" }, { ko: "만들다", en: "to make" }, { ko: "좋아하다", en: "to like" },
      { ko: "받다", en: "to receive" }, { ko: "보내다", en: "to send" }, { ko: "찾다", en: "to look for" }
    ];
    const motion = [
      { ko: "가다", en: "to go" }, { ko: "오다", en: "to come" }, { ko: "다니다", en: "to attend" }
    ];

    return { nouns, places, people, times, verbs, adjs, transports, tools, directions, counters, transitive, motion };
  })();

  /* ---- English helpers ----------------------------------------------------- */
  const vBase = v => KG.verbEnglish({ english: v.en });
  const aBase = a => KG.adjectiveEnglish({ english: a.en });
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  const dedupeVocab = pairs => {
    const out = [];
    const seen = new Set();
    pairs.forEach(p => {
      if (!p || !p[0] || seen.has(p[0])) return;
      seen.add(p[0]);
      out.push([p[0], p[1]]);
    });
    return out;
  };
  const iOrGa = n => KG.subject(n.ko);
  const eunOrNeun = n => KG.topic(n.ko);
  const eulOrReul = n => KG.object(n.ko);
  const waOrGwa = n => KG.and(n.ko);
  const irang = n => n.ko + (KG.hasBatchim(n.ko) ? "이랑" : "랑");
  const ina = n => n.ko + (KG.hasBatchim(n.ko) ? "이나" : "나");
  const euro = n => KG.instrumental(n.ko);
  const subjAlts = (p, rest) => [KG.subject(p.ko) + " " + rest, KG.topic(p.ko) + " " + rest];

  /* ---- Grammar-point generators -------------------------------------------
     Each entry returns { prompt, answer, alts?, vocab, why } for mode "easy"
     (grammar + attached word(s)) or "hard" (full sentence).
  -------------------------------------------------------------------------- */
  const RULES = [
    /* 01 N이/가 */
    {
      match: b => b.id === "u3-01" || /^N?이\/가\b/.test(b.title),
      gen: (mode) => {
        const n = pick(POOLS.nouns);
        const a = pick(POOLS.adjs);
        if (mode === "easy") {
          return {
            prompt: "the " + n.en + " (subject)",
            answer: iOrGa(n),
            vocab: [[n.ko, n.en]],
            why: "Subject particle 이/가: " + n.ko + " → " + iOrGa(n)
          };
        }
        return {
          prompt: cap("the " + n.en + " is " + aBase(a) + "."),
          answer: iOrGa(n) + " " + KG.politeEnding(a.ko) + ".",
          vocab: dedupeVocab([[n.ko, n.en], [a.ko, a.en]]),
          why: iOrGa(n) + " (subject) + " + KG.politeEnding(a.ko)
        };
      }
    },
    /* 02 N은/는 */
    {
      match: b => b.id === "u3-02" || /^N?은\/는\b/.test(b.title),
      gen: (mode) => {
        const n = pick(POOLS.nouns);
        const a = pick(POOLS.adjs);
        if (mode === "easy") {
          return {
            prompt: "as for the " + n.en + " (topic)",
            answer: eunOrNeun(n),
            vocab: [[n.ko, n.en]],
            why: "Topic particle 은/는: " + n.ko + " → " + eunOrNeun(n)
          };
        }
        return {
          prompt: cap("as for the " + n.en + ", it is " + aBase(a) + "."),
          answer: eunOrNeun(n) + " " + KG.politeEnding(a.ko) + ".",
          vocab: dedupeVocab([[n.ko, n.en], [a.ko, a.en]]),
          why: eunOrNeun(n) + " (topic) + " + KG.politeEnding(a.ko)
        };
      }
    },
    /* 03 N을/를 */
    {
      match: b => b.id === "u3-03" || /^N?을\/를\b/.test(b.title),
      gen: (mode) => {
        const p = pick(POOLS.people);
        const n = pick(POOLS.nouns);
        const v = pick(POOLS.transitive);
        if (mode === "easy") {
          return {
            prompt: "the " + n.en + " (object)",
            answer: eulOrReul(n),
            vocab: [[n.ko, n.en]],
            why: "Object particle 을/를: " + n.ko + " → " + eulOrReul(n)
          };
        }
        const rest = eulOrReul(n) + " " + KG.politeEnding(v.ko) + ".";
        return {
          prompt: cap("the " + p.en + " " + KG.thirdPerson(vBase(v)) + " the " + n.en + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [n.ko, n.en], [v.ko, v.en]]),
          why: eulOrReul(n) + " marks the direct object of " + v.ko
        };
      }
    },
    /* 04 N와/과, N(이)랑, N하고 */
    {
      match: b => b.id === "u3-04" || /와\/과|\(이\)랑|하고/.test(b.title),
      gen: (mode) => {
        const [n1, n2] = pickTwo(POOLS.nouns);
        const v = pick(POOLS.transitive);
        if (mode === "easy") {
          return {
            prompt: n1.en + " and " + n2.en,
            answer: waOrGwa(n1) + " " + n2.ko,
            alts: [irang(n1) + " " + n2.ko, n1.ko + "하고 " + n2.ko],
            vocab: dedupeVocab([[n1.ko, n1.en], [n2.ko, n2.en]]),
            why: "와/과, (이)랑, or 하고: " + waOrGwa(n1) + " " + n2.ko + " / " + irang(n1) + " " + n2.ko + " / " + n1.ko + "하고 " + n2.ko
          };
        }
        const p = pick(POOLS.people);
        const tail = eulOrReul(n2) + " " + KG.politeEnding(v.ko) + ".";
        const forms = [waOrGwa(n1), irang(n1), n1.ko + "하고"];
        const alts = forms.flatMap(f => subjAlts(p, f + " " + tail));
        return {
          prompt: cap("the " + p.en + " " + KG.thirdPerson(vBase(v)) + " " + n1.en + " and " + n2.en + "."),
          answer: iOrGa(p) + " " + waOrGwa(n1) + " " + tail,
          alts,
          vocab: dedupeVocab([[p.ko, p.en], [n1.ko, n1.en], [n2.ko, n2.en], [v.ko, v.en]]),
          why: "와/과, (이)랑, or 하고 joins " + n1.ko + " and " + n2.ko
        };
      }
    },
    /* 05 N의 */
    {
      match: b => b.id === "u3-05" || /^N?의\b/.test(b.title),
      gen: (mode) => {
        const p = pick(POOLS.people);
        const n = pick(POOLS.nouns);
        const a = pick(POOLS.adjs);
        if (mode === "easy") {
          return {
            prompt: "the " + p.en + "'s " + n.en,
            answer: p.ko + "의 " + n.ko,
            vocab: dedupeVocab([[p.ko, p.en], [n.ko, n.en]]),
            why: "Possessive 의: " + p.ko + "의 " + n.ko
          };
        }
        const rest = KG.politeEnding(a.ko) + ".";
        return {
          prompt: cap("the " + p.en + "'s " + n.en + " is " + aBase(a) + "."),
          answer: p.ko + "의 " + iOrGa(n) + " " + rest,
          alts: [p.ko + "의 " + eunOrNeun(n) + " " + rest],
          vocab: dedupeVocab([[p.ko, p.en], [n.ko, n.en], [a.ko, a.en]]),
          why: p.ko + "의 " + n.ko + " (possessive)"
        };
      }
    },
    /* 06 N에 ① (destination / location) */
    {
      match: b => b.id === "u3-06" || /^N?에 ①/.test(b.title) || /장소에\b/.test(b.title),
      gen: (mode) => {
        const pl = pick(POOLS.places);
        const p = pick(POOLS.people);
        const v = pick(POOLS.motion);
        if (mode === "easy") {
          return {
            prompt: "to the " + pl.en,
            answer: pl.ko + "에",
            vocab: [[pl.ko, pl.en]],
            why: "Destination particle 에: " + pl.ko + "에"
          };
        }
        const rest = pl.ko + "에 " + KG.politeEnding(v.ko) + ".";
        return {
          prompt: cap("the " + p.en + " " + KG.thirdPerson(vBase(v)) + " to the " + pl.en + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [pl.ko, pl.en], [v.ko, v.en]]),
          why: pl.ko + "에 marks the destination with " + v.ko
        };
      }
    },
    /* 07 N에 ② (time) */
    {
      match: b => b.id === "u3-07" || /^N?에 ②/.test(b.title),
      gen: (mode) => {
        const t = pick(POOLS.times);
        const p = pick(POOLS.people);
        const v = pick(POOLS.verbs);
        if (mode === "easy") {
          return {
            prompt: "in/on " + t.en + " (time)",
            answer: t.ko + "에",
            vocab: [[t.ko, t.en]],
            why: "Time particle 에: " + t.ko + "에"
          };
        }
        const rest = t.ko + "에 " + KG.politeEnding(v.ko) + ".";
        return {
          prompt: cap("the " + p.en + " " + KG.thirdPerson(vBase(v)) + " on/in " + t.en + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest).concat([t.ko + "에 " + iOrGa(p) + " " + KG.politeEnding(v.ko) + "."]),
          vocab: dedupeVocab([[p.ko, p.en], [t.ko, t.en], [v.ko, v.en]]),
          why: t.ko + "에 marks when the action occurs"
        };
      }
    },
    /* 08 N에서 */
    {
      match: b => b.id === "u3-08" || /^N?에서$/.test(b.title) || /장소에서/.test(b.title),
      gen: (mode) => {
        const pl = pick(POOLS.places);
        const p = pick(POOLS.people);
        const v = pick(POOLS.verbs.filter(x => x.ko !== "가다" && x.ko !== "오다"));
        if (mode === "easy") {
          return {
            prompt: "at the " + pl.en + " (action location)",
            answer: pl.ko + "에서",
            vocab: [[pl.ko, pl.en]],
            why: "Action-location particle 에서: " + pl.ko + "에서"
          };
        }
        const rest = pl.ko + "에서 " + KG.politeEnding(v.ko) + ".";
        return {
          prompt: cap("the " + p.en + " " + KG.thirdPerson(vBase(v)) + " at the " + pl.en + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest).concat([pl.ko + "에서 " + iOrGa(p) + " " + KG.politeEnding(v.ko) + "."]),
          vocab: dedupeVocab([[p.ko, p.en], [pl.ko, pl.en], [v.ko, v.en]]),
          why: pl.ko + "에서 marks where the action happens"
        };
      }
    },
    /* 09 N에서 N까지, N부터 N까지 */
    {
      match: b => b.id === "u3-09" || /부터.*까지|에서.*까지/.test(b.title),
      gen: (mode) => {
        const useTime = Math.random() < 0.5;
        if (useTime) {
          const [t1, t2] = pickTwo(POOLS.times);
          const v = pick(POOLS.verbs);
          const phrase = t1.ko + "부터 " + t2.ko + "까지";
          if (mode === "easy") {
            return {
              prompt: "from " + t1.en + " until " + t2.en,
              answer: phrase,
              alts: [t1.ko + "에서 " + t2.ko + "까지"],
              vocab: dedupeVocab([[t1.ko, t1.en], [t2.ko, t2.en]]),
              why: "Time range 부터 ~ 까지: " + phrase
            };
          }
          const p = pick(POOLS.people);
          const rest = phrase + " " + KG.politeEnding(v.ko) + ".";
          return {
            prompt: cap("the " + p.en + " " + KG.thirdPerson(vBase(v)) + " from " + t1.en + " until " + t2.en + "."),
            answer: iOrGa(p) + " " + rest,
            alts: subjAlts(p, rest),
            vocab: dedupeVocab([[p.ko, p.en], [t1.ko, t1.en], [t2.ko, t2.en], [v.ko, v.en]]),
            why: phrase + " marks the time span"
          };
        }
        const [p1, p2] = pickTwo(POOLS.places);
        const phrase = p1.ko + "에서 " + p2.ko + "까지";
        if (mode === "easy") {
          return {
            prompt: "from the " + p1.en + " to the " + p2.en,
            answer: phrase,
            alts: [p1.ko + "부터 " + p2.ko + "까지"],
            vocab: dedupeVocab([[p1.ko, p1.en], [p2.ko, p2.en]]),
            why: "Place range 에서 ~ 까지: " + phrase
          };
        }
        const person = pick(POOLS.people);
        const rest = phrase + " 가요.";
        return {
          prompt: cap("the " + person.en + " goes from the " + p1.en + " to the " + p2.en + "."),
          answer: iOrGa(person) + " " + rest,
          alts: subjAlts(person, rest),
          vocab: dedupeVocab([[person.ko, person.en], [p1.ko, p1.en], [p2.ko, p2.en], ["가다", "to go"]]),
          why: phrase + " marks the spatial range"
        };
      }
    },
    /* 10 N에게/한테 */
    {
      match: b => b.id === "u3-10" || /에게|한테/.test(b.title),
      gen: (mode) => {
        const [p1, p2] = pickTwo(POOLS.people);
        const n = pick(POOLS.nouns);
        if (mode === "easy") {
          return {
            prompt: "to the " + p2.en + " (recipient)",
            answer: p2.ko + "에게",
            alts: [p2.ko + "한테"],
            vocab: [[p2.ko, p2.en]],
            why: "Recipient particle 에게/한테: " + p2.ko + "에게 / " + p2.ko + "한테"
          };
        }
        const tail = eulOrReul(n) + " 줘요.";
        return {
          prompt: cap("the " + p1.en + " gives " + KG.article(n.en) + " to the " + p2.en + "."),
          answer: iOrGa(p1) + " " + p2.ko + "에게 " + tail,
          alts: subjAlts(p1, p2.ko + "에게 " + tail).concat(subjAlts(p1, p2.ko + "한테 " + tail)),
          vocab: dedupeVocab([[p1.ko, p1.en], [p2.ko, p2.en], [n.ko, n.en], ["주다", "to give"]]),
          why: p2.ko + "에게/한테 marks the recipient"
        };
      }
    },
    /* 11 N도 */
    {
      match: b => b.id === "u3-11" || /^N?도\b/.test(b.title),
      gen: (mode) => {
        const n = pick(POOLS.nouns);
        const a = pick(POOLS.adjs);
        if (mode === "easy") {
          return {
            prompt: "the " + n.en + " too / also",
            answer: n.ko + "도",
            vocab: [[n.ko, n.en]],
            why: "도 replaces 이/가, 은/는, 을/를 → " + n.ko + "도"
          };
        }
        return {
          prompt: cap("the " + n.en + " is also " + aBase(a) + "."),
          answer: n.ko + "도 " + KG.politeEnding(a.ko) + ".",
          vocab: dedupeVocab([[n.ko, n.en], [a.ko, a.en]]),
          why: n.ko + "도 ('also') + " + KG.politeEnding(a.ko)
        };
      }
    },
    /* 12 N만 */
    {
      match: b => b.id === "u3-12" || /^N?만\b/.test(b.title) || /\/ N만$/.test(b.title),
      gen: (mode) => {
        const p = pick(POOLS.people);
        const n = pick(POOLS.nouns);
        const v = pick(POOLS.transitive);
        if (mode === "easy") {
          return {
            prompt: "only " + n.en,
            answer: n.ko + "만",
            vocab: [[n.ko, n.en]],
            why: "만 ('only'): " + n.ko + "만"
          };
        }
        const rest = n.ko + "만 " + KG.politeEnding(v.ko) + ".";
        return {
          prompt: cap("the " + p.en + " " + KG.thirdPerson(vBase(v)) + " only " + n.en + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [n.ko, n.en], [v.ko, v.en]]),
          why: n.ko + "만 restricts to " + n.en + " alone"
        };
      }
    },
    /* 13 N밖에 */
    {
      match: b => b.id === "u3-13" || /밖에/.test(b.title),
      gen: (mode) => {
        const n = pick(POOLS.nouns);
        const pl = pick(POOLS.places);
        if (mode === "easy") {
          return {
            prompt: "nothing but " + n.en + " (particle + noun)",
            answer: n.ko + "밖에",
            vocab: [[n.ko, n.en]],
            why: "밖에 (always paired with a negative predicate): " + n.ko + "밖에"
          };
        }
        return {
          prompt: cap("there is nothing but " + n.en + " at the " + pl.en + "."),
          answer: pl.ko + "에 " + n.ko + "밖에 없어요.",
          alts: [n.ko + "밖에 " + pl.ko + "에 없어요."],
          vocab: dedupeVocab([[pl.ko, pl.en], [n.ko, n.en], ["없다", "to not exist / not have"]]),
          why: n.ko + "밖에 없어요 (밖에 requires a negative verb)"
        };
      }
    },
    /* 14 N(으)로 */
    {
      match: b => b.id === "u3-14" || /\(으\)로\b/.test(b.title),
      gen: (mode) => {
        const kind = Math.floor(Math.random() * 3);
        if (kind === 0) {
          const tr = pick(POOLS.transports);
          const pl = pick(POOLS.places);
          if (mode === "easy") {
            return {
              prompt: "by " + tr.en,
              answer: euro(tr),
              vocab: [[tr.ko, tr.en]],
              why: "(으)로 (vowel/ㄹ + 로, other consonant + 으로): " + euro(tr)
            };
          }
          const p = pick(POOLS.people);
          const rest = pl.ko + "에 " + euro(tr) + " 가요.";
          return {
            prompt: cap("the " + p.en + " goes to the " + pl.en + " by " + tr.en + "."),
            answer: iOrGa(p) + " " + rest,
            alts: subjAlts(p, rest).concat(subjAlts(p, euro(tr) + " " + pl.ko + "에 가요.")),
            vocab: dedupeVocab([[p.ko, p.en], [pl.ko, pl.en], [tr.ko, tr.en], ["가다", "to go"]]),
            why: euro(tr) + " marks means of transport"
          };
        }
        if (kind === 1) {
          const d = pick(POOLS.directions);
          if (mode === "easy") {
            return {
              prompt: "toward the " + d.en,
              answer: euro(d),
              vocab: [[d.ko, d.en]],
              why: "Direction (으)로: " + euro(d)
            };
          }
          return {
            prompt: "Please go toward the " + d.en + ".",
            answer: euro(d) + " 가세요.",
            vocab: dedupeVocab([[d.ko, d.en], ["가다", "to go"]]),
            why: euro(d) + " 가세요 (direction + polite request)"
          };
        }
        const tool = pick(POOLS.tools);
        const n = pick(POOLS.nouns);
        if (mode === "easy") {
          return {
            prompt: "with " + KG.article(tool.en) + " (tool)",
            answer: euro(tool),
            vocab: [[tool.ko, tool.en]],
            why: "Instrument/tool (으)로: " + euro(tool)
          };
        }
        const p = pick(POOLS.people);
        const rest = euro(tool) + " " + eulOrReul(n) + " 먹어요.";
        return {
          prompt: cap("the " + p.en + " eats " + n.en + " with " + KG.article(tool.en) + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [tool.ko, tool.en], [n.ko, n.en], ["먹다", "to eat"]]),
          why: euro(tool) + " marks the tool used"
        };
      }
    },
    /* 15 N(이)나 ① (or) */
    {
      match: b => b.id === "u3-15" || /\(이\)나 ①/.test(b.title),
      gen: (mode) => {
        const [n1, n2] = pickTwo(POOLS.nouns);
        const v = pick(POOLS.transitive);
        if (mode === "easy") {
          return {
            prompt: n1.en + " or " + n2.en,
            answer: ina(n1) + " " + n2.ko,
            vocab: dedupeVocab([[n1.ko, n1.en], [n2.ko, n2.en]]),
            why: "Noun 'or' (이)나: " + ina(n1) + " " + n2.ko
          };
        }
        const p = pick(POOLS.people);
        const rest = ina(n1) + " " + eulOrReul(n2) + " " + KG.politeEnding(v.ko) + ".";
        return {
          prompt: cap("the " + p.en + " " + KG.thirdPerson(vBase(v)) + " " + n1.en + " or " + n2.en + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [n1.ko, n1.en], [n2.ko, n2.en], [v.ko, v.en]]),
          why: ina(n1) + " " + eulOrReul(n2) + " connects two noun choices"
        };
      }
    },
    /* 16 N(이)나 ② (as many as) */
    {
      match: b => b.id === "u3-16" || /\(이\)나 ②/.test(b.title),
      gen: (mode) => {
        const c = pick(POOLS.counters);
        const phrase = c.nKo + (c.ko === "분" ? "" : " ") + c.ko;
        const ans = phrase + (KG.hasBatchim(c.ko) ? "이나" : "나");
        if (mode === "easy") {
          return {
            prompt: "as many as " + c.nEn + " " + c.en + "s",
            answer: ans,
            vocab: [[c.nKo + (c.ko === "분" ? "" : " ") + c.ko, c.nEn + " " + c.en + "s"]],
            why: "N(이)나 ② ('as many as'): " + ans
          };
        }
        const p = pick(POOLS.people);
        const v = pick(POOLS.verbs);
        const rest = ans + " " + KG.pastPolite(v.ko) + ".";
        return {
          prompt: cap("the " + p.en + " " + KG.pastEnglish(vBase(v)) + " for/as many as " + c.nEn + " " + c.en + "s."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [phrase, c.nEn + " " + c.en + "s"], [v.ko, v.en]]),
          why: ans + " emphasizes a larger-than-expected amount"
        };
      }
    },
    /* 17 N쯤 */
    {
      match: b => b.id === "u3-17" || /쯤/.test(b.title),
      gen: (mode) => {
        const c = pick(POOLS.counters);
        const phrase = c.nKo + (c.ko === "분" ? "" : " ") + c.ko;
        if (mode === "easy") {
          return {
            prompt: "about " + c.nEn + " " + c.en + "s",
            answer: phrase + "쯤",
            vocab: [[phrase, c.nEn + " " + c.en + "s"]],
            why: "Approximation 쯤: " + phrase + "쯤"
          };
        }
        const p = pick(POOLS.people);
        const v = pick(POOLS.verbs);
        const rest = phrase + "쯤 " + KG.pastPolite(v.ko) + ".";
        return {
          prompt: cap("the " + p.en + " " + KG.pastEnglish(vBase(v)) + " about " + c.nEn + " " + c.en + "s."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [phrase, c.nEn + " " + c.en + "s"], [v.ko, v.en]]),
          why: phrase + "쯤 expresses approximation ('about')"
        };
      }
    },
    /* 18 N처럼, N같이 */
    {
      match: b => b.id === "u3-18" || /처럼|N같이/.test(b.title),
      gen: (mode) => {
        const [p1, p2] = pickTwo(POOLS.people);
        const a = pick(POOLS.adjs);
        if (mode === "easy") {
          return {
            prompt: "like " + KG.article(p2.en),
            answer: p2.ko + "처럼",
            alts: [p2.ko + "같이"],
            vocab: [[p2.ko, p2.en]],
            why: "Similarity 처럼/같이: " + p2.ko + "처럼 / " + p2.ko + "같이"
          };
        }
        const tail = KG.politeEnding(a.ko) + ".";
        return {
          prompt: cap("the " + p1.en + " is " + aBase(a) + " like " + KG.article(p2.en) + "."),
          answer: iOrGa(p1) + " " + p2.ko + "처럼 " + tail,
          alts: subjAlts(p1, p2.ko + "처럼 " + tail).concat(subjAlts(p1, p2.ko + "같이 " + tail)),
          vocab: dedupeVocab([[p1.ko, p1.en], [p2.ko, p2.en], [a.ko, a.en]]),
          why: p2.ko + "처럼/같이 ('like / as … as')"
        };
      }
    },
    /* 19 N보다 */
    {
      match: b => b.id === "u3-19" || /보다/.test(b.title),
      gen: (mode) => {
        const [n1, n2] = pickTwo(POOLS.nouns);
        const a = pick(POOLS.adjs);
        if (mode === "easy") {
          return {
            prompt: "than the " + n2.en,
            answer: n2.ko + "보다",
            vocab: [[n2.ko, n2.en]],
            why: "Comparison particle 보다: " + n2.ko + "보다"
          };
        }
        const end = KG.politeEnding(a.ko) + ".";
        return {
          prompt: cap("the " + n1.en + " is more " + aBase(a) + " than the " + n2.en + "."),
          answer: iOrGa(n1) + " " + n2.ko + "보다 더 " + end,
          alts: [
            iOrGa(n1) + " " + n2.ko + "보다 " + end,
            eunOrNeun(n1) + " " + n2.ko + "보다 더 " + end,
            eunOrNeun(n1) + " " + n2.ko + "보다 " + end,
            n2.ko + "보다 " + iOrGa(n1) + " 더 " + end,
            n2.ko + "보다 " + iOrGa(n1) + " " + end
          ],
          vocab: dedupeVocab([[n1.ko, n1.en], [n2.ko, n2.en], [a.ko, a.en], ["더", "more"]]),
          why: n2.ko + "보다 marks the comparison standard"
        };
      }
    },
    /* 20 N마다 */
    {
      match: b => b.id === "u3-20" || /마다/.test(b.title),
      gen: (mode) => {
        const t = pick(POOLS.times);
        const p = pick(POOLS.people);
        const v = pick(POOLS.verbs);
        if (mode === "easy") {
          return {
            prompt: "every " + t.en,
            answer: t.ko + "마다",
            vocab: [[t.ko, t.en]],
            why: "마다 ('every'): " + t.ko + "마다"
          };
        }
        const rest = t.ko + "마다 " + KG.politeEnding(v.ko) + ".";
        return {
          prompt: cap("the " + p.en + " " + KG.thirdPerson(vBase(v)) + " every " + t.en + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest).concat([t.ko + "마다 " + iOrGa(p) + " " + KG.politeEnding(v.ko) + "."]),
          vocab: dedupeVocab([[p.ko, p.en], [t.ko, t.en], [v.ko, v.en]]),
          why: t.ko + "마다 expresses regular repetition"
        };
      }
    },

    /* ---- TOPIK I & II verbal / adjectival grammar families ---------------- */
    {
      match: b => /-고 싶/.test(b.title),
      gen: (mode) => {
        const v = pick(POOLS.transitive);
        const n = pick(POOLS.nouns);
        const p = pick(POOLS.people);
        const form = KG.stemOf(v.ko) + "고 싶어요";
        if (mode === "easy") {
          return { prompt: "want to " + vBase(v), answer: form, vocab: [[v.ko, v.en]], why: "V-고 싶어요: " + form };
        }
        const rest = eulOrReul(n) + " " + form + ".";
        return {
          prompt: cap("the " + p.en + " wants to " + vBase(v) + " " + KG.article(n.en) + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [n.ko, n.en], [v.ko, v.en]]),
          why: form + " expresses desire"
        };
      }
    },
    {
      match: b => /-\(으\)ㄹ 수 있/.test(b.title),
      gen: (mode) => {
        const v = pick(POOLS.verbs);
        const p = pick(POOLS.people);
        const form = KG.attachEu(v.ko, "(으)ㄹ") + " 수 있어요";
        if (mode === "easy") {
          return { prompt: "can " + vBase(v), answer: form, vocab: [[v.ko, v.en]], why: "V-(으)ㄹ 수 있어요: " + form };
        }
        const rest = form + ".";
        return {
          prompt: cap("the " + p.en + " can " + vBase(v) + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [v.ko, v.en]]),
          why: form + " expresses ability/possibility"
        };
      }
    },
    {
      match: b => /-\(으\)세요/.test(b.title),
      gen: (mode) => {
        const v = pick(POOLS.verbs);
        const pl = pick(POOLS.places);
        const form = KG.attachEu(v.ko, "(으)세요");
        if (mode === "easy") {
          return { prompt: "please " + vBase(v), answer: form, vocab: [[v.ko, v.en]], why: "V-(으)세요: " + form };
        }
        return {
          prompt: "Please " + vBase(v) + " at the " + pl.en + ".",
          answer: pl.ko + "에서 " + form + ".",
          vocab: dedupeVocab([[pl.ko, pl.en], [v.ko, v.en]]),
          why: form + " makes a polite request"
        };
      }
    },
    {
      match: b => /-았\/었/.test(b.title),
      gen: (mode) => {
        const v = pick(POOLS.verbs);
        const p = pick(POOLS.people);
        const form = KG.pastPolite(v.ko);
        if (mode === "easy") {
          return { prompt: KG.pastEnglish(vBase(v)) + " (past)", answer: form, vocab: [[v.ko, v.en]], why: "Past tense -았/었어요: " + form };
        }
        const rest = form + ".";
        return {
          prompt: cap("the " + p.en + " " + KG.pastEnglish(vBase(v)) + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [v.ko, v.en]]),
          why: form + " marks a completed past action"
        };
      }
    },
    {
      match: b => /-아\/어서/.test(b.title),
      gen: (mode) => {
        const a = pick(POOLS.adjs);
        const v = pick(POOLS.verbs);
        const form = KG.infinitive(a.ko) + "서";
        if (mode === "easy") {
          return { prompt: "because it is " + aBase(a), answer: form, vocab: [[a.ko, a.en]], why: "-아/어서: " + form };
        }
        const n = pick(POOLS.nouns);
        return {
          prompt: cap("because the " + n.en + " is " + aBase(a) + ", I " + vBase(v) + "."),
          answer: iOrGa(n) + " " + form + " " + KG.politeEnding(v.ko) + ".",
          vocab: dedupeVocab([[n.ko, n.en], [a.ko, a.en], [v.ko, v.en]]),
          why: form + " gives the reason"
        };
      }
    },
    {
      match: b => /-지만/.test(b.title),
      gen: (mode) => {
        const [a1, a2] = pickTwo(POOLS.adjs);
        const n = pick(POOLS.nouns);
        const form = KG.stemOf(a1.ko) + "지만";
        if (mode === "easy") {
          return { prompt: aBase(a1) + ", but…", answer: form, vocab: [[a1.ko, a1.en]], why: "-지만: " + form };
        }
        return {
          prompt: cap("the " + n.en + " is " + aBase(a1) + ", but " + aBase(a2) + "."),
          answer: iOrGa(n) + " " + form + " " + KG.politeEnding(a2.ko) + ".",
          alts: [eunOrNeun(n) + " " + form + " " + KG.politeEnding(a2.ko) + "."],
          vocab: dedupeVocab([[n.ko, n.en], [a1.ko, a1.en], [a2.ko, a2.en]]),
          why: form + " marks contrast"
        };
      }
    },
    {
      match: b => /-고 있/.test(b.title),
      gen: (mode) => {
        const v = pick(POOLS.verbs);
        const p = pick(POOLS.people);
        const form = KG.stemOf(v.ko) + "고 있어요";
        if (mode === "easy") {
          return { prompt: "is " + KG.gerund(vBase(v)), answer: form, vocab: [[v.ko, v.en]], why: "V-고 있어요: " + form };
        }
        const rest = form + ".";
        return {
          prompt: cap("the " + p.en + " is " + KG.gerund(vBase(v)) + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [v.ko, v.en]]),
          why: form + " marks an ongoing action"
        };
      }
    },
    {
      match: b => /-\(으\)러/.test(b.title),
      gen: (mode) => {
        const v = pick(POOLS.verbs.filter(x => x.ko !== "가다" && x.ko !== "오다"));
        const pl = pick(POOLS.places);
        const form = KG.attachEu(v.ko, "(으)러");
        if (mode === "easy") {
          return { prompt: "in order to " + vBase(v), answer: form, vocab: [[v.ko, v.en]], why: "V-(으)러: " + form };
        }
        const p = pick(POOLS.people);
        const rest = pl.ko + "에 " + form + " 가요.";
        return {
          prompt: cap("the " + p.en + " goes to the " + pl.en + " to " + vBase(v) + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest).concat(subjAlts(p, form + " " + pl.ko + "에 가요.")),
          vocab: dedupeVocab([[p.ko, p.en], [pl.ko, pl.en], [v.ko, v.en], ["가다", "to go"]]),
          why: form + " gives the purpose of movement"
        };
      }
    },
    {
      match: b => /-아\/어야 (하|되)/.test(b.title),
      gen: (mode) => {
        const v = pick(POOLS.verbs);
        const p = pick(POOLS.people);
        const form = KG.infinitive(v.ko) + "야 해요";
        const altForm = KG.infinitive(v.ko) + "야 돼요";
        if (mode === "easy") {
          return { prompt: "must " + vBase(v), answer: form, alts: [altForm], vocab: [[v.ko, v.en]], why: "V-아/어야 해요: " + form };
        }
        return {
          prompt: cap("the " + p.en + " must " + vBase(v) + "."),
          answer: iOrGa(p) + " " + form + ".",
          alts: subjAlts(p, form + ".").concat(subjAlts(p, altForm + ".")),
          vocab: dedupeVocab([[p.ko, p.en], [v.ko, v.en]]),
          why: form + " states obligation"
        };
      }
    },
    {
      match: b => /-게 되/.test(b.title),
      gen: (mode) => {
        const v = pick(POOLS.verbs);
        const p = pick(POOLS.people);
        const form = KG.stemOf(v.ko) + "게 됐어요";
        const altForm = KG.stemOf(v.ko) + "게 되었어요";
        if (mode === "easy") {
          return { prompt: "came to " + vBase(v), answer: form, alts: [altForm], vocab: [[v.ko, v.en]], why: "V-게 됐어요: " + form };
        }
        return {
          prompt: cap("the " + p.en + " came to " + vBase(v) + "."),
          answer: iOrGa(p) + " " + form + ".",
          alts: subjAlts(p, form + ".").concat(subjAlts(p, altForm + ".")),
          vocab: dedupeVocab([[p.ko, p.en], [v.ko, v.en]]),
          why: form + " expresses a resulting change"
        };
      }
    },
    {
      match: b => /-\(으\)ㄴ 적/.test(b.title),
      gen: (mode) => {
        const v = pick(POOLS.verbs);
        const p = pick(POOLS.people);
        const form = KG.attachEu(v.ko, "(으)ㄴ") + " 적이 있어요";
        if (mode === "easy") {
          return { prompt: "have " + KG.pastEnglish(vBase(v)) + " before", answer: form, vocab: [[v.ko, v.en]], why: "V-(으)ㄴ 적이 있어요: " + form };
        }
        const rest = form + ".";
        return {
          prompt: cap("the " + p.en + " has " + KG.pastEnglish(vBase(v)) + " before."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [v.ko, v.en]]),
          why: form + " expresses past experience"
        };
      }
    },
    {
      match: b => /-고 나서/.test(b.title),
      gen: (mode) => {
        const [v1, v2] = pickTwo(POOLS.verbs);
        const form = KG.stemOf(v1.ko) + "고 나서";
        if (mode === "easy") {
          return { prompt: "after " + KG.gerund(vBase(v1)), answer: form, vocab: [[v1.ko, v1.en]], why: "V-고 나서: " + form };
        }
        const p = pick(POOLS.people);
        const rest = form + " " + KG.politeEnding(v2.ko) + ".";
        return {
          prompt: cap("after " + KG.gerund(vBase(v1)) + ", the " + p.en + " " + KG.thirdPerson(vBase(v2)) + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest).concat([form + " " + iOrGa(p) + " " + KG.politeEnding(v2.ko) + "."]),
          vocab: dedupeVocab([[p.ko, p.en], [v1.ko, v1.en], [v2.ko, v2.en]]),
          why: form + " sequences two actions"
        };
      }
    },
    {
      match: b => /못\s*V|안\s*V/.test(b.title),
      gen: (mode) => {
        const v = pick(POOLS.verbs);
        const p = pick(POOLS.people);
        const useMot = /못/.test(b.title);
        const form = useMot ? KG.inability(v.ko) : KG.shortNegative(v.ko);
        if (mode === "easy") {
          return { prompt: (useMot ? "cannot " : "do not ") + vBase(v), answer: form, vocab: [[v.ko, v.en]], why: form };
        }
        const rest = form + ".";
        return {
          prompt: cap("the " + p.en + (useMot ? " cannot " : " does not ") + vBase(v) + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [v.ko, v.en]]),
          why: form + (useMot ? " expresses inability" : " expresses negation")
        };
      }
    },
    {
      match: b => /이에요|예요/.test(b.title),
      gen: (mode) => {
        const n = pick(POOLS.nouns);
        const form = KG.copula(n.ko);
        if (mode === "easy") {
          return { prompt: "is " + KG.article(n.en), answer: form, vocab: [[n.ko, n.en]], why: "N이에요/예요: " + form };
        }
        return {
          prompt: "This is " + KG.article(n.en) + ".",
          answer: "이것은 " + form + ".",
          alts: ["이건 " + form + "."],
          vocab: dedupeVocab([["이것", "this"], [n.ko, n.en]]),
          why: form + " identifies a noun"
        };
      }
    },
    {
      match: b => /-\(으\)면\b/.test(b.title),
      gen: (mode) => {
        const v = pick(POOLS.verbs);
        const v2 = pick(POOLS.verbs.filter(x => x.ko !== v.ko));
        const form = KG.attachEu(v.ko, "(으)면");
        if (mode === "easy") {
          return { prompt: "if [you] " + vBase(v), answer: form, vocab: [[v.ko, v.en]], why: "-(으)면: " + form };
        }
        return {
          prompt: cap("if you " + vBase(v) + ", you " + vBase(v2) + "."),
          answer: form + " " + KG.politeEnding(v2.ko) + ".",
          vocab: dedupeVocab([[v.ko, v.en], [v2.ko, v2.en]]),
          why: form + " marks a condition"
        };
      }
    },
    {
      match: b => /-\(으\)니까/.test(b.title),
      gen: (mode) => {
        const a = pick(POOLS.adjs);
        const v = pick(POOLS.verbs);
        const form = KG.attachEu(a.ko, "(으)니까");
        if (mode === "easy") {
          return { prompt: "because it is " + aBase(a), answer: form, vocab: [[a.ko, a.en]], why: "-(으)니까: " + form };
        }
        return {
          prompt: cap("because it is " + aBase(a) + ", please " + vBase(v) + "."),
          answer: form + " " + KG.attachEu(v.ko, "(으)세요") + ".",
          vocab: dedupeVocab([[a.ko, a.en], [v.ko, v.en]]),
          why: form + " gives a reason (works with imperatives)"
        };
      }
    },
    {
      match: b => /-네요/.test(b.title),
      gen: (mode) => {
        const a = pick(POOLS.adjs);
        const n = pick(POOLS.nouns);
        const form = KG.plainStem(a.ko, "네요") + "네요";
        if (mode === "easy") {
          return { prompt: "(oh!) it is " + aBase(a), answer: form, vocab: [[a.ko, a.en]], why: "-네요: " + form };
        }
        return {
          prompt: cap("oh, the " + n.en + " is " + aBase(a) + "!"),
          answer: iOrGa(n) + " " + form + ".",
          vocab: dedupeVocab([[n.ko, n.en], [a.ko, a.en]]),
          why: form + " expresses noticing/surprise"
        };
      }
    },
    {
      match: b => /-는데/.test(b.title),
      gen: (mode) => {
        const v = pick(POOLS.verbs);
        const v2 = pick(POOLS.verbs.filter(x => x.ko !== v.ko));
        const form = KG.plainStem(v.ko, "는데") + "는데";
        if (mode === "easy") {
          return { prompt: vBase(v) + " (background clause)", answer: form, vocab: [[v.ko, v.en]], why: "-는데: " + form };
        }
        const p = pick(POOLS.people);
        const rest = form + " " + KG.politeEnding(v2.ko) + ".";
        return {
          prompt: cap("the " + p.en + " " + KG.thirdPerson(vBase(v)) + ", and " + KG.thirdPerson(vBase(v2)) + "."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [v.ko, v.en], [v2.ko, v2.en]]),
          why: form + " sets background context"
        };
      }
    }
  ];

  /* Generic fallback for any TOPIK I / II bundle whose pattern isn't in RULES:
     inspects the bundle's title for N / V / A attachment and conjugates a
     randomly drawn word from the matching TOPIK pool! */
  function genericFallback(bundle, mode) {
    const title = String(bundle.title || "");
    const first = title.split(/\s*\/\s*/)[0].trim();
    const m = /^(A\/V|V\/A|V|A|N)\s*-?\s*(.+)$/.exec(first) || /^()-\s*(.+)$/.exec(first);
    const meaning = String(bundle.meaning || "").replace(/\.$/, "");
    if (m) {
      const slot = m[1] || "V";
      const suffix = m[2].replace(/^[-\s]+/, "");
      if (slot === "N") {
        const n = pick(POOLS.nouns);
        const attached = n.ko + suffix;
        if (mode === "easy") {
          return {
            prompt: n.en + " + [" + meaning + "]",
            answer: attached,
            vocab: [[n.ko, n.en]],
            why: bundle.title + " (" + meaning + ") → " + attached
          };
        }
        const p = pick(POOLS.people);
        const v = pick(POOLS.verbs);
        const rest = attached + " " + KG.politeEnding(v.ko) + ".";
        return {
          prompt: cap("the " + p.en + " " + KG.thirdPerson(vBase(v)) + " (" + n.en + " — " + meaning + ")."),
          answer: iOrGa(p) + " " + rest,
          alts: subjAlts(p, rest),
          vocab: dedupeVocab([[p.ko, p.en], [n.ko, n.en], [v.ko, v.en]]),
          why: bundle.title + " → " + attached
        };
      }
      const word = slot === "A" ? pick(POOLS.adjs) : pick(POOLS.verbs);
      let attached = "";
      if (/^\(으\)/.test(suffix)) attached = KG.attachEu(word.ko, suffix);
      else if (/^아\/어/.test(suffix)) attached = KG.infinitive(word.ko) + suffix.slice(3);
      else attached = KG.plainStem(word.ko, suffix) + suffix;
      const engWord = slot === "A" ? aBase(word) : vBase(word);
      if (mode === "easy") {
        return {
          prompt: engWord + " (" + meaning + ")",
          answer: attached,
          vocab: [[word.ko, word.en]],
          why: bundle.title + " → " + attached
        };
      }
      const p = pick(POOLS.people);
      const rest = attached + (/[요다]$/.test(attached) ? "." : " " + KG.politeEnding(pick(POOLS.verbs).ko) + ".");
      return {
        prompt: cap("the " + p.en + ": " + engWord + " (" + meaning + ")."),
        answer: iOrGa(p) + " " + rest,
        alts: subjAlts(p, rest),
        vocab: dedupeVocab([[p.ko, p.en], [word.ko, word.en]]),
        why: bundle.title + " → " + attached
      };
    }
    /* Last-resort fallback using a freshly picked verb/noun sentence. */
    const n = pick(POOLS.nouns);
    const v = pick(POOLS.transitive);
    const ex = bundle.ex && bundle.ex[0] ? bundle.ex : [eulOrReul(n) + " " + KG.politeEnding(v.ko) + ".", vBase(v) + " " + n.en];
    return {
      prompt: ex[1] || meaning,
      answer: ex[0],
      vocab: dedupeVocab([[n.ko, n.en], [v.ko, v.en]]),
      why: bundle.title + " — " + meaning
    };
  }

  function generate(bundle, mode) {
    if (!KG) throw new Error("KoreanGrammar is required for GrammarTranslateGen.");
    const rule = RULES.find(r => r.match(bundle));
    const item = rule ? rule.gen(mode, bundle) : genericFallback(bundle, mode);
    return {
      label: mode === "easy"
        ? "Easy · Translate the grammar phrase into 한국어"
        : "Hard · Translate the full sentence into 한국어",
      prompt: item.prompt,
      typed: true,
      answer: item.answer,
      alts: item.alts || [],
      vocab: item.vocab || [],
      enToKo: true,
      why: item.why || (bundle.title + " — " + (bundle.meaning || ""))
    };
  }

  function buildPool(bundles, mode) {
    return (bundles || []).map((bundle, idx) => ({
      id: "gen|" + mode + "|" + bundle.id + "|" + idx,
      kind: mode === "easy" ? "tr-easy" : "tr-hard",
      bundle,
      unitId: bundle.unitId,
      unitLabel: bundle.unitLabel || "",
      book: bundle.book,
      unit: bundle.unit,
      year: bundle.year,
      generated: true,
      mode
    }));
  }

  const loose = text => String(text || "").replace(/[\s.。!?,]+/g, "").replace(/되었/g, "됐").replace(/하였/g, "했");
  function check(answer, given, alts) {
    const got = loose(given);
    if (!got) return false;
    if (got === loose(answer)) return true;
    return (alts || []).some(a => got === loose(a));
  }

  function esc(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  /* Renders the collapsed vocab box where EVERY individual word is ALSO
     collapsed (<details class="gq-vocab-word">), so opening the vocab bank
     does not spoil all translations at once. */
  function renderVocabBox(boxEl, vocab, opts) {
    if (!boxEl) return;
    const listEl = boxEl.querySelector(".gq-vocab-list");
    const summaryEl = boxEl.querySelector(":scope > summary");
    boxEl.open = false;
    if (!vocab || !vocab.length) {
      boxEl.classList.add("hidden");
      if (listEl) listEl.innerHTML = "";
      return;
    }
    const enToKo = Boolean(opts && opts.enToKo);
    boxEl.classList.remove("hidden");
    if (summaryEl) {
      summaryEl.textContent = "Vocabulary (" + vocab.length + " " + (vocab.length === 1 ? "word" : "words") + ")";
    }
    if (listEl) {
      listEl.innerHTML = vocab.map(pair => {
        const front = enToKo ? pair[1] : pair[0];
        const back = enToKo ? pair[0] : pair[1];
        const frontLang = enToKo ? "" : ' lang="ko"';
        const backLang = enToKo ? ' lang="ko"' : "";
        return '<li class="gq-vocab-item"><details class="gq-vocab-word">'
          + '<summary' + frontLang + '>' + esc(front) + '</summary>'
          + '<span class="gq-vocab-reveal"' + backLang + '>' + esc(back) + '</span>'
          + '</details></li>';
      }).join("");
    }
  }

  return { generate, buildPool, check, renderVocabBox, POOLS };
});
