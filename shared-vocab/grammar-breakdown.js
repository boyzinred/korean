/*
  grammar-breakdown.js
  ----------------------------------------------------------------------------
  Grammar Practice's answer breakdown: once a question is over, what its
  answer is made of: the grammar used, each word taken apart (a noun and its
  particle, a verb's dictionary form, its ending and how the two join), and
  why the words come in that order. No DOM — grammar-quiz.html renders it,
  shared-vocab/test-grammar-breakdown.js tests it.

    const B = GrammarBreakdown.create({ words, KoreanGrammar });
      words          the vocabulary page's GUIDE_WORDS (grammar-drill.js
                     parseWords): nouns, adverbs and the verbs and
                     adjectives whose forms are generated
      KoreanGrammar  shared-vocab/korean-grammar.js (conjugation)
    B.word("갔어요")      -> { word, kind, parts, gloss, ending, … } | null
    B.sentence("동생과 시장에 갔어요.")
                          -> { words: [analysis], patterns, order }
    B.explain(item, { point, unit, section })
                          -> { sentence, grammar, words, order, source }

  Words are recognised by generating them: every known verb and adjective
  conjugated with every ending below (korean-grammar.js handles the
  irregulars), so 추워요 is found as 춥다 + -아/어요 without guessing at
  stems. A noun is a known noun, alone or with particles; anything left is
  shown as it is.
*/
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.GrammarBreakdown = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  /* ---- particles ------------------------------------------------------------ */
  const PARTICLES = [
    ["에서부터", "starting from (a place)"],
    ["에게서", "from (someone)"],
    ["한테서", "from (someone)"],
    ["에서", "at/in (where an action happens), or from (a place)"],
    ["에게", "to (someone)"],
    ["한테", "to (someone, spoken)"],
    ["께서", "subject, honorific"],
    ["부터", "from (a time), starting with"],
    ["까지", "until, up to, as far as"],
    ["이랑", "with, and (spoken)"],
    ["으로", "by (means), toward, as"],
    ["보다", "than"],
    ["처럼", "like"],
    ["마다", "every"],
    ["하고", "with, and"],
    ["밖에", "only (with a negative verb)"],
    ["은", "topic: as for …"],
    ["는", "topic: as for …"],
    ["이", "subject"],
    ["가", "subject"],
    ["을", "object: what the verb acts on"],
    ["를", "object: what the verb acts on"],
    ["에", "to/at/in (a place, a time, a destination)"],
    ["께", "to (someone, honorific)"],
    ["과", "with, and"],
    ["와", "with, and"],
    ["랑", "with, and (spoken)"],
    ["로", "by (means), toward, as"],
    ["도", "also, too"],
    ["만", "only"],
    ["의", "'s, of"],
    ["들", "plural (more than one)"],
    ["요", "polite marker"]
  ];
  const PARTICLE_ROLE = {
    "은": "topic", "는": "topic", "이": "subject", "가": "subject", "께서": "subject",
    "을": "object", "를": "object", "에": "where/when", "에서": "where", "에게": "to whom", "한테": "to whom", "에게서": "from whom", "한테서": "from whom", "에서부터": "from where", "께": "to whom",
    "과": "with whom", "와": "with whom", "하고": "with whom", "이랑": "with whom", "랑": "with whom",
    "부터": "from when", "까지": "until", "으로": "how/toward", "로": "how/toward", "도": "also", "만": "only", "의": "whose"
  };

  /* Small words the vocabulary lists don't carry. */
  const SMALL = {
    "저": "I (humble)", "제": "my (humble)", "나": "I", "내": "my", "우리": "we, our", "저희": "we, our (humble)", "너": "you",
    "이": "this", "그": "that (just mentioned)", "저것": "that (over there)", "이것": "this (thing)", "그것": "that (thing)",
    "이거": "this (thing)", "그거": "that (thing)", "저거": "that (thing)", "여기": "here", "거기": "there", "저기": "over there",
    "누구": "who", "누가": "who (as subject)", "뭐": "what", "무엇": "what", "무슨": "what kind of", "어느": "which", "몇": "how many", "어떤": "what sort of",
    "언제": "when", "어디": "where", "왜": "why", "어떻게": "how",
    "안": "not (before the verb)", "못": "cannot (before the verb)", "네": "yes", "아니요": "no", "예": "yes",
    "거": "thing (것, spoken)", "것": "thing", "수": "ability (in -(으)ㄹ 수 있다)", "적": "experience (in -(으)ㄴ 적이 있다)",
    "때": "time, when", "전": "before", "후": "after", "다음": "next", "좀": "a little; please (softener)", "아주": "very", "너무": "too, very", "정말": "really",
    "게": "thing (것이, spoken)", "번째": "-th (order)", "위해": "for (the sake of)", "위해서": "for (the sake of)", "잠깐": "for a moment", "동안": "for (a length of time)",
    "같이": "together", "다": "all", "또": "again, also", "더": "more", "잘": "well", "많이": "a lot", "먼저": "first", "다시": "again"
  };

  /* ---- endings ------------------------------------------------------------- */
  /* Each: how to build it from a dictionary form, its name and what it does.
     `joins` names the build: "inf" (the 아/어 form), "past", "stem",
     "eu" ((으) endings). */
  function endings(K) {
    const stemOf = w => K.stemOf(w);
    const plain = (w, e) => K.plainStem(w, e) + e;
    return [
      { id: "pol", make: w => K.infinitive(w) + "요", name: "-아/어요", say: "present tense, polite", joins: "inf" },
      { id: "past", make: w => K.pastStem(w) + "어요", name: "-았/었어요", say: "past tense, polite", joins: "past" },
      { id: "formal", make: w => K.formalPresent(w), name: "-(스)ㅂ니다", say: "present tense, formal", joins: "stem" },
      { id: "formalQ", make: w => K.formalPresent(w).replace(/다$/, "까"), name: "-(스)ㅂ니까", say: "a formal question", joins: "stem" },
      { id: "formalPast", make: w => K.formalPast(w), name: "-았/었습니다", say: "past tense, formal", joins: "past" },
      { id: "go", make: w => plain(w, "고"), name: "-고", say: "and (links to what follows)", joins: "stem" },
      { id: "jiman", make: w => plain(w, "지만"), name: "-지만", say: "but", joins: "stem" },
      { id: "pastJiman", make: w => K.pastStem(w) + "지만", name: "-았/었지만", say: "but (past)", joins: "past" },
      { id: "seo", make: w => K.infinitive(w) + "서", name: "-아/어서", say: "so, because; or and then", joins: "inf" },
      { id: "myeon", make: w => K.attachEu(w, "(으)면"), name: "-(으)면", say: "if, when", joins: "eu" },
      { id: "reo", make: w => K.attachEu(w, "(으)러"), name: "-(으)러", say: "(go/come) to do", joins: "eu" },
      { id: "ryeogo", make: w => K.attachEu(w, "(으)려고"), name: "-(으)려고", say: "in order to, intending to", joins: "eu" },
      { id: "seyo", make: w => K.attachEu(w, "(으)세요"), name: "-(으)세요", say: "polite request, or honorific present", joins: "eu" },
      { id: "syeosseoyo", make: w => K.attachEu(w, "(으)셨어요"), name: "-(으)셨어요", say: "past tense, honorific", joins: "eu" },
      { id: "sipsio", make: w => K.attachEu(w, "(으)십시오"), name: "-(으)십시오", say: "formal request", joins: "eu" },
      { id: "nikka", make: w => K.attachEu(w, "(으)니까"), name: "-(으)니까", say: "because, since", joins: "eu" },
      { id: "myeonseo", make: w => K.attachEu(w, "(으)면서"), name: "-(으)면서", say: "while", joins: "eu" },
      { id: "lgeyo", make: w => K.attachEu(w, "(으)ㄹ게요"), name: "-(으)ㄹ게요", say: "I will (a promise)", joins: "eu" },
      { id: "lkkayo", make: w => K.attachEu(w, "(으)ㄹ까요"), name: "-(으)ㄹ까요", say: "shall we …? / do you think …?", joins: "eu" },
      { id: "pyeopsida", make: w => K.attachEu(w, "(으)ㅂ시다"), name: "-(으)ㅂ시다", say: "let's (formal)", joins: "eu" },
      { id: "modFut", make: w => K.attachEu(w, "(으)ㄹ"), name: "-(으)ㄹ", say: "describing form, future (before 거예요, 때, 수)", joins: "eu" },
      { id: "modPast", make: w => K.attachEu(w, "(으)ㄴ"), name: "-(으)ㄴ", say: "describing form: past for a verb, present for an adjective", joins: "eu" },
      { id: "modPres", make: w => K.modifier(w, { tense: "present" }), name: "-는", say: "describing form, present (a verb)", joins: "stem" },
      { id: "neunde", make: w => K.modifier(w, { tense: "present" }) + "데", name: "-는데", say: "background: and, but, so (a verb)", joins: "stem" },
      { id: "eunde", make: w => K.attachEu(w, "(으)ㄴ데"), name: "-(으)ㄴ데", say: "background: and, but, so (an adjective)", joins: "eu" },
      { id: "pastNeunde", make: w => K.pastStem(w) + "는데", name: "-았/었는데", say: "background, past", joins: "past" },
      { id: "ji", make: w => plain(w, "지"), name: "-지", say: "before 않다 (not), 못하다 (can't) or 마세요 (don't)", joins: "stem" },
      { id: "jiyo", make: w => plain(w, "지요"), name: "-지요", say: "…, right? (checking)", joins: "stem" },
      { id: "jyo", make: w => plain(w, "죠"), name: "-죠", say: "…, right? (checking)", joins: "stem" },
      { id: "gi", make: w => plain(w, "기"), name: "-기", say: "turns the verb into a noun (기 전에, 기 때문에)", joins: "stem" },
      { id: "neyo", make: w => plain(w, "네요"), name: "-네요", say: "oh, … (surprise, noticing)", joins: "stem" },
      { id: "gesseoyo", make: w => plain(w, "겠어요"), name: "-겠어요", say: "will; must be (a guess)", joins: "stem" },
      { id: "geona", make: w => plain(w, "거나"), name: "-거나", say: "or", joins: "stem" },
      { id: "daga", make: w => plain(w, "다가"), name: "-다가", say: "while doing …, then (a switch)", joins: "stem" },
      { id: "dorok", make: w => plain(w, "도록"), name: "-도록", say: "so that", joins: "stem" },
      { id: "a", make: w => K.infinitive(w), name: "-아/어", say: "the 아/어 form (before 주다, 보다, 있다), or casual speech", joins: "inf" },
      { id: "ado", make: w => K.infinitive(w) + "도", name: "-아/어도", say: "even if; with 되다: may", joins: "inf" },
      { id: "aya", make: w => K.infinitive(w) + "야", name: "-아/어야", say: "with 하다/되다: must", joins: "inf" },
      { id: "dict", make: w => w, name: "dictionary form", say: "the plain form", joins: "stem" },
      { id: "seoyo", make: w => K.infinitive(w) + "서요", name: "-아/어서요", say: "because … (an answer, polite)", joins: "inf" },
      { id: "goyo", make: w => plain(w, "고요"), name: "-고요", say: "and also … (polite)", joins: "stem" },
      { id: "neundeyo", make: w => K.modifier(w, { tense: "present" }) + "데요", name: "-는데요", say: "(soft statement, polite)", joins: "stem" },
      { id: "ge", make: w => plain(w, "게"), name: "-게", say: "turns an adjective into an adverb (…ly)", joins: "stem" },
      { id: "deon", make: w => plain(w, "던"), name: "-던", say: "describing form: used to, was …ing (recalled)", joins: "stem" },
      { id: "neunji", make: w => K.modifier(w, { tense: "present" }) + "지", name: "-는지", say: "whether, what/how … (a verb)", joins: "stem" },
      { id: "eunji", make: w => K.attachEu(w, "(으)ㄴ지"), name: "-(으)ㄴ지", say: "whether, what/how … (an adjective)", joins: "eu" },
      { id: "ni", make: w => K.attachEu(w, "(으)니"), name: "-(으)니", say: "when (… I found that)", joins: "eu" },
      { id: "ryeomyeon", make: w => K.attachEu(w, "(으)려면"), name: "-(으)려면", say: "if you want to, to …", joins: "eu" },
      { id: "gesseumnida", make: w => plain(w, "겠습니다"), name: "-겠습니다", say: "will (formal)", joins: "stem" },
      { id: "giReul", make: w => plain(w, "기를"), name: "-기를", say: "-기 (the verb as a noun) + 를", joins: "stem" },
      { id: "hSeun", make: w => K.attachEu(w, "(으)시는"), name: "-(으)시는", say: "honorific -(으)시- + describing form, present", joins: "eu" },
      { id: "hSyeoseo", make: w => K.attachEu(w, "(으)셔서"), name: "-(으)셔서", say: "honorific -(으)시- + -어서 (so, and then)", joins: "eu" },
      { id: "hSigesseoyo", make: w => K.attachEu(w, "(으)시겠어요"), name: "-(으)시겠어요", say: "honorific -(으)시- + -겠어요 (would you …?)", joins: "eu" },
      { id: "hSigi", make: w => K.attachEu(w, "(으)시기"), name: "-(으)시기", say: "honorific -(으)시- + -기 (as a noun)", joins: "eu" },
      { id: "hSin", make: w => K.attachEu(w, "(으)신"), name: "-(으)신", say: "honorific -(으)시- + describing form, past", joins: "eu" },
      { id: "hSil", make: w => K.attachEu(w, "(으)실"), name: "-(으)실", say: "honorific -(으)시- + describing form, future", joins: "eu" },
      { id: "hSigo", make: w => K.attachEu(w, "(으)시고"), name: "-(으)시고", say: "honorific -(으)시- + -고 (and)", joins: "eu" },
      { id: "hSimyeon", make: w => K.attachEu(w, "(으)시면"), name: "-(으)시면", say: "honorific -(으)시- + -면 (if)", joins: "eu" },
      { id: "hSeyo2", make: w => K.attachEu(w, "(으)셔요"), name: "-(으)셔요", say: "honorific, polite", joins: "eu" },
      { id: "lttaeyo", make: w => K.attachEu(w, "(으)ㄹ") + " 때요", name: "-(으)ㄹ 때요", say: "when … (an answer)", joins: "eu", spaced: true }
    ].filter(e => e.make && e.id && stemOf);
  }

  /* ---- copula: noun + 이다 ------------------------------------------------------ */
  const COPULA = [
    ["이에요", "is (polite)"], ["예요", "is (polite)"], ["이었어요", "was (polite)"], ["였어요", "was (polite)"],
    ["입니다", "is (formal)"], ["입니까", "is it? (formal)"], ["이세요", "is (honorific)"], ["이고", "is, and"], ["인데", "is, and/but"],
    ["이라서", "since it is"], ["이지만", "is, but"], ["지만", "is, but"], ["인지", "whether it is"], ["이라고", "called, (that) it is"], ["라고", "called, (that) it is"], ["라서", "since it is"], ["이요", "(polite, in a short answer)"], ["요", "(polite, in a short answer)"]
  ];

  /* How an ending joined: the stem, the vowel, and any contraction or
     irregular change, in words. */
  const IRREGULAR = {
    b: "ㅂ irregular: ㅂ becomes 우 before a vowel",
    d: "ㄷ irregular: ㄷ becomes ㄹ before a vowel",
    s: "ㅅ irregular: ㅅ drops before a vowel",
    h: "ㅎ irregular: ㅎ drops and the vowel becomes ㅐ",
    reu: "르 irregular: 르 becomes ㄹ라/ㄹ러",
    eu: "ㅡ drops before 아/어",
    l: "ㄹ drops before ㄴ, ㅂ, ㅅ"
  };

  function create(options) {
    const K = options.KoreanGrammar;
    const vocab = options.words || [];
    const ENDINGS = endings(K);
    const nouns = new Map();
    const adverbs = new Map();
    const verbs = new Map();
    /* The workbook's own words first, then the TOPIK I word bank's
       (topik-vocab-topik-i.js, hand-checked English) for the everyday
       words the workbook takes as known. */
    const add = (ko, en, pos) => {
      if (!ko || /^-/.test(ko)) return;
      const entry = { ko, en: en || "", pos: pos || "" };
      if (/^(verb|adjective|auxiliary verb|expression)$/.test(pos) && /다$/.test(ko)) { if (!verbs.has(ko)) verbs.set(ko, entry); }
      else if (pos === "adverb") { if (!adverbs.has(ko)) adverbs.set(ko, entry); }
      else if (pos !== "particle" && pos !== "expression" && pos !== "phrase" && !/다$/.test(ko)) { if (!nouns.has(ko)) nouns.set(ko, entry); }
    };
    const entries = vocab.map(word => [word.ko, word.en, word.pos])
      .concat((options.bank || []).map(word => [word.korean, word.meaning, word.partOfSpeech]));
    const phrases = [];
    entries.forEach(([ko, en, pos]) => {
      String(ko || "").split(/[\/,]/).forEach(form => {
        const bare = form.replace(/\([^)]*\)/g, "").trim();
        if (!bare) return;
        /* A set phrase (시간이 걸리다) lends its verb, glossed with the
           phrase — only for verbs no list has on their own. */
        if (/\s/.test(bare)) {
          const last = bare.split(/\s+/).pop();
          if (/다$/.test(last) && /^(verb|adjective|expression|phrase)$/.test(pos)) phrases.push([last, en + " (" + bare + ")"]);
          return;
        }
        add(bare, en, pos);
      });
    });
    /* Verbs every sentence leans on, whether or not a unit lists them. */
    [["가다", "to go"], ["오다", "to come"], ["하다", "to do"], ["있다", "to be, to have"], ["없다", "to not be, to not have"],
      ["싶다", "to want (after -고)"], ["주다", "to give; (after -아/어) for someone"], ["보다", "to see; (after -아/어) to try"],
      ["되다", "to become; (after -아/어도) may"], ["않다", "not (after -지)"], ["알다", "to know"], ["모르다", "to not know"],
      ["살다", "to live"], ["먹다", "to eat"], ["마시다", "to drink"], ["만나다", "to meet"], ["사다", "to buy"], ["자다", "to sleep"],
      ["좋다", "to be good"], ["많다", "to be many"], ["같다", "to be the same"], ["계시다", "to be (honorific)"], ["드리다", "to give (humble)"],
      ["말하다", "to speak"], ["괜찮다", "to be okay"], ["바라다", "to hope"], ["받다", "to receive"], ["쓰다", "to write; to use"],
      ["듣다", "to listen"], ["걷다", "to walk"], ["앉다", "to sit"], ["입다", "to wear"], ["타다", "to ride"], ["읽다", "to read"],
      ["쉬다", "to rest"], ["돕다", "to help"], ["춥다", "to be cold"], ["덥다", "to be hot"], ["크다", "to be big"], ["작다", "to be small"],
      ["바쁘다", "to be busy"], ["아프다", "to hurt, to be sick"], ["멀다", "to be far"], ["가깝다", "to be near"], ["그렇다", "to be so"],
      ["어떻다", "to be how"], ["이렇다", "to be like this"], ["못하다", "can't (after -지)"], ["말다", "don't (after -지)"],
      ["이용하다", "to use"], ["알리다", "to let know"], ["보내다", "to send"], ["찍다", "to take (a photo)"], ["나다", "to come out"]]
      .forEach(([ko, en]) => { if (!verbs.has(ko)) verbs.set(ko, { ko, en, pos: "verb" }); });
    phrases.forEach(([ko, en]) => { if (!verbs.has(ko)) verbs.set(ko, { ko, en, pos: "verb" }); });

    /* Every form of every verb: surface -> [{ verb, ending }]. */
    let forms = null;
    function formIndex() {
      if (forms) return forms;
      forms = new Map();
      verbs.forEach(verb => {
        ENDINGS.forEach(ending => {
          let surface;
          try { surface = ending.make(verb.ko); } catch (_) { return; }
          if (!surface || ending.spaced) return;
          const list = forms.get(surface) || forms.set(surface, []).get(surface);
          if (!list.some(held => held.verb.ko === verb.ko && held.ending.id === ending.id)) list.push({ verb, ending });
        });
      });
      /* -(으)시 + 어요 is said 세요: 계세요, 드세요 as well as 가세요. */
      [["계세요", "계시다"], ["드세요", "드시다"], ["주무세요", "주무시다"]].forEach(([surface, ko]) => {
        const verb = verbs.get(ko) || { ko, en: ko === "계시다" ? "to be, to stay (honorific)" : ko === "드시다" ? "to eat, to drink (honorific)" : "to sleep (honorific)", pos: "verb" };
        forms.set(surface, [{ verb, ending: ENDINGS.find(e => e.id === "seyo") }]);
      });
      return forms;
    }

    /* How the ending met the stem, in words. */
    function joinNote(verb, ending) {
      const stem = K.stemOf(verb.ko);
      const kind = K.irregularClass(verb.ko);
      if (ending.joins === "inf" || ending.joins === "past") {
        const inf = K.infinitive(verb.ko);
        const last = Array.from(stem).pop() || "";
        const code = last.charCodeAt(0) - 0xAC00;
        const jung = code >= 0 ? Math.floor((code % 588) / 28) : -1;
        const bright = jung === 0 || jung === 8;
        const vowel = /하$/.test(stem) ? "여" : bright ? "아" : "어";
        const parts = [];
        const pastVowel = { "아": "았", "어": "었", "여": "였" }[vowel];
        parts.push(stem + " + " + (ending.joins === "past" ? pastVowel : vowel) + " → " + (ending.joins === "past" ? K.pastStem(verb.ko) : inf));
        if (/하$/.test(stem)) parts.push("하 + 여 becomes 해");
        else if (kind && IRREGULAR[kind]) parts.push(IRREGULAR[kind]);
        else if (inf !== stem + vowel) parts.push("the vowels merge");
        if (!/하$/.test(stem)) parts.push(bright ? "ㅏ/ㅗ stems take 아" : "other stems take 어");
        return parts.filter(Boolean).join("; ");
      }
      if (kind === "l" && ending.make(verb.ko).indexOf(stem) !== 0) return IRREGULAR.l;
      if (ending.joins === "eu") {
        const lastJong = (() => { const ch = Array.from(stem).pop() || ""; const c = ch.charCodeAt(0) - 0xAC00; return c >= 0 ? c % 28 : 0; })();
        if (kind === "b" || kind === "d" || kind === "s" || kind === "h") return IRREGULAR[kind];
        return lastJong && kind !== "l" ? "a stem ending in a consonant adds 으" : "no 으 after a vowel (or ㄹ)";
      }
      return "";
    }

    function strip(word) { return String(word || "").normalize("NFC").replace(/[.,!?;:·…“”"'‘’()\[\]~]/g, ""); }

    /* A noun with up to two particles: 학교에서는 = 학교 + 에서 + 는. */
    function nounWithParticles(word) {
      const tryRest = (rest, taken) => {
        if (!rest) return null;
        if (taken.length && (nouns.has(rest) || SMALL[rest] || /^[0-9]+$/.test(rest))) return { head: rest, particles: taken };
        if (taken.length < 3) {
          for (const [p] of PARTICLES) {
            if (p === "요" || rest.length <= p.length || !rest.endsWith(p)) continue;
            const found = tryRest(rest.slice(0, -p.length), [p].concat(taken));
            if (found) return found;
          }
        }
        return taken.length && compound(rest) ? { head: rest, particles: taken } : null;
      };
      const found = tryRest(word, []);
      return found && found.particles.length ? found : null;
    }

    /* Two known nouns run together: 기차표 = 기차 + 표. */
    function compound(text) {
      const chars = Array.from(text);
      for (let i = 1; i < chars.length; i += 1) {
        const a = chars.slice(0, i).join("");
        const b = chars.slice(i).join("");
        if (nouns.has(a) && nouns.has(b) && (a.length > 1 || b.length > 1)) return { a, b };
      }
      return null;
    }
    const glossOf = head => {
      if (nouns.has(head)) return nouns.get(head).en;
      if (SMALL[head]) return SMALL[head];
      const c = compound(head);
      return c ? nouns.get(c.a).en + " + " + nouns.get(c.b).en : "";
    };
    /* A particle that only follows a noun: what's before it is a noun even
       when no list has it (벽에, 우편으로). */
    const NOUN_ONLY = ["에서", "에게", "한테", "께서", "부터", "까지", "으로", "를", "을", "이", "가", "은", "는", "에", "과", "와", "도", "의"];
    function unknownNoun(w) {
      for (const p of NOUN_ONLY) {
        if (!w.endsWith(p) || w.length - p.length < (p.length > 1 ? 1 : 2)) continue;
        const head = w.slice(0, -p.length);
        if (formIndex().has(w) || formIndex().has(head)) return null;
        return { head, particles: [p] };
      }
      return null;
    }

    const particleList = list => list.map(p => ({ p, say: (PARTICLES.find(([q]) => q === p) || [p, ""])[1] }));

    /* One word -> its analysis, or a bare { word, kind: "other" }. */
    function word(raw) {
      const w = strip(raw);
      if (!w) return null;
      /* A listed phrase that is a noun and its particle (아침부터) reads as
         the two. */
      const split = nounWithParticles(w);
      if (split && nouns.has(split.head) && nouns.has(w)) return { word: w, kind: "noun", head: split.head, gloss: glossOf(split.head), particles: particleList(split.particles) };
      if (nouns.has(w)) return { word: w, kind: "noun", head: w, gloss: nouns.get(w).en };
      if (adverbs.has(w)) return { word: w, kind: "adverb", head: w, gloss: adverbs.get(w).en };
      if (SMALL[w]) return { word: w, kind: "small", head: w, gloss: SMALL[w] };
      const hits = formIndex().get(w);
      if (hits && hits.length) {
        const hit = hits.slice().sort((a, b) => rank(a) - rank(b))[0];
        return {
          word: w, kind: hit.verb.pos === "adjective" ? "adjective" : "verb", head: hit.verb.ko, gloss: hit.verb.en,
          ending: { id: hit.ending.id, name: hit.ending.name, say: hit.ending.say }, how: joinNote(hit.verb, hit.ending)
        };
      }
      for (const [end, say] of COPULA) {
        if (w.length <= end.length || !w.endsWith(end)) continue;
        const head = w.slice(0, -end.length);
        if (nouns.has(head) || SMALL[head] || compound(head)) return { word: w, kind: "copula", head, gloss: glossOf(head), ending: { id: "copula", name: "noun + 이다 → " + end, say } };
        const np = nounWithParticles(head);
        if (np && end !== "요") return { word: w, kind: "copula", head: np.head, gloss: glossOf(np.head), particles: particleList(np.particles), ending: { id: "copula", name: "noun + 이다 → " + end, say } };
      }
      /* A noun + 하다 verb no list has: 답장했어요 = 답장 + 하다. */
      const hada = verbs.get("하다");
      for (const [surface, hits] of formIndex()) {
        if (!hits.some(hit => hit.verb === hada) || w.length <= surface.length || !w.endsWith(surface)) continue;
        const noun = w.slice(0, -surface.length);
        if (!nouns.has(noun) && Array.from(noun).length < 2) continue;
        const hit = hits.find(h => h.verb === hada);
        const verb = { ko: noun + "하다", en: (glossOf(noun) ? glossOf(noun) + " + " : "") + "하다 (do)", pos: "verb" };
        return { word: w, kind: "verb", head: verb.ko, gloss: verb.en, ending: { id: hit.ending.id, name: hit.ending.name, say: hit.ending.say }, how: joinNote(verb, hit.ending) };
      }
      const np = nounWithParticles(w);
      if (np) {
        return { word: w, kind: "noun", head: np.head, gloss: glossOf(np.head),
          particles: np.particles.map(p => ({ p, say: (PARTICLES.find(([q]) => q === p) || [p, ""])[1] })) };
      }
      if (compound(w)) return { word: w, kind: "noun", head: w, gloss: glossOf(w) };
      const guess = unknownNoun(w);
      if (guess) return { word: w, kind: "noun", head: guess.head, gloss: "", particles: guess.particles.map(p => ({ p, say: (PARTICLES.find(([q]) => q === p) || [p, ""])[1] })) };
      return { word: w, kind: "other", head: w, gloss: "" };
    }
    /* Prefer the plainer reading: a vocabulary verb, then the ending listed first. */
    function rank(hit) {
      return (vocab.length && hit.verb.pos ? 0 : 1) * 1000 + ENDINGS.indexOf(hit.ending) + (hit.ending.id === "a" || hit.ending.id === "dict" ? 500 : 0);
    }

    /* Two words that make one pattern. */
    const PAIRS = [
      { first: "go", next: ["싶다"], name: "-고 싶다", say: "want to …" },
      { first: "go", next: ["있다", "계시다"], name: "-고 있다", say: "is …ing (in progress)" },
      { first: "a", next: ["주다", "드리다"], name: "-아/어 주다", say: "do … for someone (주세요: please …)" },
      { first: "a", next: ["보다"], name: "-아/어 보다", say: "try …ing" },
      { first: "a", next: ["있다"], name: "-아/어 있다", say: "is in a state of …" },
      { first: "ji", next: ["않다"], name: "-지 않다", say: "not …" },
      { first: "ji", next: ["못하다"], name: "-지 못하다", say: "cannot …" },
      { first: "ji", next: ["말다"], name: "-지 마세요", say: "don't …" },
      { first: "ado", next: ["되다"], name: "-아/어도 되다", say: "may …, it's okay to …" },
      { first: "aya", next: ["하다", "되다"], name: "-아/어야 하다", say: "must …, have to …" },
      { first: "reo", next: ["가다", "오다"], name: "-(으)러 가다/오다", say: "go/come (somewhere) to do …" },
      { first: "modFut", next: ["거", "것"], name: "-(으)ㄹ 거예요", say: "will …, going to …" },
      { first: "modFut", next: ["수"], name: "-(으)ㄹ 수 있다/없다", say: "can / can't …" },
      { first: "modFut", next: ["때"], name: "-(으)ㄹ 때", say: "when …" },
      { first: "modPast", next: ["적"], name: "-(으)ㄴ 적이 있다/없다", say: "have (never) done … before" },
      { first: "modPast", next: ["후", "다음"], name: "-(으)ㄴ 후에", say: "after …" },
      { first: "gi", next: ["전"], name: "-기 전에", say: "before …" },
      { first: "ryeogo", next: ["하다"], name: "-(으)려고 하다", say: "plan to …, be about to …" }
    ];

    function sentence(text) {
      const raw = String(text || "").split(/\s+/).filter(Boolean);
      const words = raw.map(word).filter(Boolean);
      const patterns = [];
      words.forEach((w, i) => {
        const next = words[i + 1];
        if (!w.ending || !next) return;
        const pair = PAIRS.find(p => p.first === w.ending.id && p.next.includes(next.head));
        if (pair && !patterns.some(p => p.name === pair.name)) patterns.push({ name: pair.name, say: pair.say, at: [i, i + 1] });
      });
      return { words, patterns, order: order(words) };
    }

    /* Words that stand as a phrase of their own: time and question words. */
    const TIME_WORDS = /^(언제|어디|왜|어떻게|누구|뭐|무엇|오늘|어제|내일|모레|지금|요즘|매일|자주|항상|늘|가끔|보통|아까|방금|곧|나중에|먼저|다시|또|같이|함께|혼자|빨리|천천히|일찍|늦게|많이|조금|좀|잘|아주|너무|정말|바로)$/;
    /* The phrases in order, each with its role; the verb last. */
    function order(words) {
      if (words.length < 2) return null;
      const phrases = [];
      let phrase = [];
      words.forEach((w, i) => {
        phrase.push(w);
        const last = i === words.length - 1;
        const closes = last || (w.particles && w.particles.length) || w.kind === "adverb"
          || (w.ending && ["go", "seo", "jiman", "pastJiman", "myeon", "nikka", "neunde", "eunde", "pastNeunde", "myeonseo", "geona", "daga", "ryeogo", "reo"].includes(w.ending.id)
            && !(words[i + 1] && PAIRS.some(p => p.first === w.ending.id && p.next.includes(words[i + 1].head))))
          || (!w.particles && TIME_WORDS.test(w.word));
        if (!closes) return;
        phrases.push(phrase);
        phrase = [];
      });
      const roleOf = list => {
        const w = list[list.length - 1];
        if (w.particles && w.particles.length) {
          const p = w.particles.find(q => PARTICLE_ROLE[q.p]);
          return p ? PARTICLE_ROLE[p.p] : "";
        }
        if (w.ending && ["go", "seo", "jiman", "pastJiman", "myeon", "nikka", "neunde", "eunde", "pastNeunde", "myeonseo", "geona", "daga"].includes(w.ending.id)) return "clause ends (" + w.ending.name + ")";
        if (w.ending && ["reo", "ryeogo"].includes(w.ending.id)) return "purpose";
        if (TIME_WORDS.test(w.word)) return /^(언제|어디|왜|어떻게|누구|뭐|무엇)$/.test(w.word) ? "question word" : "when";
        if (w.kind === "adverb" || w.kind === "small") return "how/when";
        if (w.kind === "verb" || w.kind === "adjective" || w.kind === "copula") return "verb";
        return "";
      };
      const parts = phrases.map(list => ({ text: list.map(w => w.word).join(" "), role: roleOf(list) }));
      const clauses = parts.filter(p => /^clause ends/.test(p.role)).length;
      const note = clauses
        ? "Each clause ends in its own verb, and the clauses keep their order; inside a clause the particle-marked phrases can usually move, but the verb stays last."
        : "The verb comes last. The particles mark each phrase's job, so the phrases before the verb can usually move without changing the meaning.";
      return { parts, note };
    }

    /* The sentence a question's answer belongs to. */
    function answerSentence(item) {
      if (item.sec === "DL" && item.prompt) {
        const line = item.prompt.split("\n").find(l => l.includes("____")) || "";
        return line.replace(/^[AB]\.\s*/, "").replace("____", item.answer);
      }
      if (item.sec === "F" && /\(\s*\)/.test(item.prompt)) return item.prompt.split("→").pop().replace(/\(\s*\)/, item.answer).trim();
      if (item.sec === "C") return item.prompt;
      if (item.sec === "B" && item.ko) return item.ko;
      return item.answer;
    }

    /* Everything the feedback shows once a question is over. */
    function explain(item, context) {
      const ctx = context || {};
      const point = ctx.point || null;
      const text = answerSentence(item);
      const analysed = sentence(text);
      const grammar = [];
      const core = name => String(name).split("/")[0].replace(/\(으\)|[^가-힣ㄱ-ㅎ]/g, "");
      const covered = name => {
        const c = core(name);
        return c && grammar.some(g => core(g.name).includes(c));
      };
      if (point) grammar.push({ name: point.title, say: [point.meaning, point.form].filter(Boolean).join(" "), main: true });
      analysed.patterns.forEach(p => { if (!covered(p.name)) grammar.push({ name: p.name, say: p.say }); });
      const paired = new Set(analysed.patterns.flatMap(p => p.at.slice(0, 1)));
      analysed.words.forEach((w, i) => {
        if (w.ending && w.ending.id !== "dict" && !paired.has(i) && !covered(w.ending.name)) grammar.push({ name: w.ending.name, say: w.ending.say });
      });
      const source = [];
      if (ctx.unit) source.push("Unit " + (ctx.unit.index + 1) + " · " + ctx.unit.bookKo + " " + String(ctx.unit.n).padStart(2, "0") + ". " + ctx.unit.ko);
      if (ctx.section) source.push(ctx.section);
      if (item.cue) source.push("key: " + item.cue);
      return {
        sentence: text,
        grammar,
        words: analysed.words,
        order: analysed.order,
        why: item.why || "",
        source: source.join(" · ")
      };
    }

    return { word, sentence, explain, answerSentence, verbs, nouns };
  }

  return { create, PARTICLES };
});
