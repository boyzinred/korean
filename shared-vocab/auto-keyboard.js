/*
  auto-keyboard.js
  ----------------------------------------------------------------------------
  Types in the language the question wants, whatever the keyboard is set to.

  A web page cannot switch the operating system's input source, so this does
  the next best thing: it is a small 두벌식 (2-set) Korean keyboard of its own.
  An answer box marked data-answer-lang="ko" turns the keys of an English
  layout into Hangul as you type — r k → 가, Shift+R → ㄲ — composing
  syllables the way the system's Korean keyboard does, Backspace taking off one
  letter at a time. With the system's Korean keyboard already on, it stays out
  of the way. A box marked "en" or "ro" does the opposite: Hangul typed with the
  Korean keyboard still on comes out as the English letters on those keys.

  Pages mark their typed-answer boxes with data-answer-lang (the language of
  the answer: "ko", "en" or "ro"); boxes without it are left alone.
  localStorage korean.autoKeyboard = "off" turns it off on this browser.

  API (window.AutoKeyboard): { toHangul(text), toLatin(text), compose(units),
  units(text), enabled() } — the pure parts, for tests.
*/
(function (root) {
  "use strict";

  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
  const JONG = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
  const VOWEL_PAIRS = { "ㅗㅏ": "ㅘ", "ㅗㅐ": "ㅙ", "ㅗㅣ": "ㅚ", "ㅜㅓ": "ㅝ", "ㅜㅔ": "ㅞ", "ㅜㅣ": "ㅟ", "ㅡㅣ": "ㅢ" };
  const FINAL_PAIRS = { "ㄱㅅ": "ㄳ", "ㄴㅈ": "ㄵ", "ㄴㅎ": "ㄶ", "ㄹㄱ": "ㄺ", "ㄹㅁ": "ㄻ", "ㄹㅂ": "ㄼ", "ㄹㅅ": "ㄽ", "ㄹㅌ": "ㄾ", "ㄹㅍ": "ㄿ", "ㄹㅎ": "ㅀ", "ㅂㅅ": "ㅄ" };
  const SPLIT = {};
  Object.entries(VOWEL_PAIRS).forEach(([pair, one]) => { SPLIT[one] = [...pair]; });
  Object.entries(FINAL_PAIRS).forEach(([pair, one]) => { SPLIT[one] = [...pair]; });

  /* The 2-set layout. Shift doubles five consonants and two vowels; every
     other letter is the same with or without it. */
  const KEYS = {
    q: "ㅂ", w: "ㅈ", e: "ㄷ", r: "ㄱ", t: "ㅅ", y: "ㅛ", u: "ㅕ", i: "ㅑ", o: "ㅐ", p: "ㅔ",
    a: "ㅁ", s: "ㄴ", d: "ㅇ", f: "ㄹ", g: "ㅎ", h: "ㅗ", j: "ㅓ", k: "ㅏ", l: "ㅣ",
    z: "ㅋ", x: "ㅌ", c: "ㅊ", v: "ㅍ", b: "ㅠ", n: "ㅜ", m: "ㅡ"
  };
  const SHIFTED = { q: "ㅃ", w: "ㅉ", e: "ㄸ", r: "ㄲ", t: "ㅆ", o: "ㅒ", p: "ㅖ" };
  const KEY_OF = {};
  Object.entries(KEYS).forEach(([key, jamo]) => { KEY_OF[jamo] = key; });
  Object.entries(SHIFTED).forEach(([key, jamo]) => { KEY_OF[jamo] = key.toUpperCase(); });

  const isConsonant = ch => CHO.includes(ch) || (ch !== "" && JONG.includes(ch));
  const isVowel = ch => JUNG.includes(ch);
  const isSyllable = ch => ch >= "가" && ch <= "힣";

  function jamoFor(letter, shift) {
    const base = letter.toLowerCase();
    if (shift && SHIFTED[base]) return SHIFTED[base];
    return KEYS[base] || letter;
  }

  /* Text → the keystrokes that would type it: every syllable taken apart,
     compound vowels and final clusters split into their two keys. Anything
     that is not Hangul passes through as one unit. */
  function units(text) {
    const out = [];
    const push = ch => { if (SPLIT[ch]) out.push(...SPLIT[ch]); else out.push(ch); };
    for (const ch of String(text || "")) {
      if (isSyllable(ch)) {
        const code = ch.charCodeAt(0) - 0xAC00;
        push(CHO[Math.floor(code / 588)]);
        push(JUNG[Math.floor((code % 588) / 28)]);
        const jong = JONG[code % 28];
        if (jong) push(jong);
      } else push(ch);
    }
    return out;
  }

  /* Keystrokes → text, the way a 2-set keyboard composes them. */
  function compose(list) {
    let out = "";
    let cho = "";
    let jung = "";
    let jong = "";
    const flush = () => {
      if (cho && jung) {
        out += String.fromCharCode(0xAC00 + CHO.indexOf(cho) * 588 + JUNG.indexOf(jung) * 28 + JONG.indexOf(jong));
      } else out += cho + jung;
      cho = ""; jung = ""; jong = "";
    };
    list.forEach(unit => {
      if (isVowel(unit)) {
        if (jong) {
          /* A vowel after a final consonant takes it (or the second half of a
             cluster) as the next syllable's first: 갑 + ㅣ → 가비, 값 + ㅣ → 갑시. */
          const parts = SPLIT[jong] || [jong];
          const moved = parts[parts.length - 1];
          jong = parts.length > 1 ? parts[0] : "";
          flush();
          cho = moved;
          jung = unit;
        } else if (jung) {
          const pair = VOWEL_PAIRS[jung + unit];
          if (pair) jung = pair;
          else { flush(); jung = unit; }
        } else jung = unit;
        return;
      }
      if (isConsonant(unit)) {
        if (cho && jung && !jong) {
          if (JONG.includes(unit)) jong = unit;
          else { flush(); cho = unit; }
        } else if (cho && jung && jong) {
          const pair = FINAL_PAIRS[jong + unit];
          if (pair) jong = pair;
          else { flush(); cho = unit; }
        } else {
          flush();
          cho = unit;
        }
        return;
      }
      flush();
      out += unit;
    });
    flush();
    return out;
  }

  /* Latin letters typed into a Korean answer → Hangul (by case: a capital is
     the shifted key). */
  function toHangul(text) {
    if (!/[A-Za-z]/.test(text)) return text;
    const list = [];
    units(text).forEach(unit => {
      if (/^[A-Za-z]$/.test(unit)) list.push(jamoFor(unit, unit !== unit.toLowerCase()));
      else list.push(unit);
    });
    return compose(list);
  }

  /* Hangul typed into an English answer → the letters on those keys. */
  function toLatin(text) {
    if (!/[ᄀ-ᇿㄱ-ㆎ가-힣]/.test(text)) return text;
    return units(text).map(unit => KEY_OF[unit] || unit).join("");
  }

  function enabled() {
    try { return localStorage.getItem("korean.autoKeyboard") !== "off"; } catch (_) { return true; }
  }

  const api = { toHangul, toLatin, compose, units, enabled };
  root.AutoKeyboard = api;
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;

  /* ---- the answer boxes -------------------------------------------------- */
  const langOf = el => (el && el.matches && el.matches("input[data-answer-lang], textarea[data-answer-lang]") && !el.readOnly && !el.disabled)
    ? el.dataset.answerLang : "";

  /* Where the last letter this keyboard composed ended, per box: Backspace
     right there takes off one letter, as a Korean keyboard does, instead of
     the whole syllable. */
  const composing = new WeakMap();
  const MODIFIERS = new Set(["Shift", "CapsLock", "Control", "Alt", "AltGraph", "Meta", "OS", "Fn", "FnLock", "Hyper", "Super", "Symbol", "SymbolLock", "NumLock", "ScrollLock", "Dead", "Unidentified", "Process", "HangulMode", "HanjaMode", "KanaMode"]);

  function replacePrefix(input, prefix) {
    const end = input.selectionEnd;
    const suffix = input.value.slice(end);
    input.value = prefix + suffix;
    input.setSelectionRange(prefix.length, prefix.length);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  /* Only the run of Hangul just before the caret is recomposed: what came
     before a space or a mark is finished. */
  function splitTail(prefix) {
    const match = /[ㄱ-ㆎ가-힣]*$/.exec(prefix);
    return [prefix.slice(0, match.index), match[0]];
  }

  document.addEventListener("keydown", event => {
    const input = event.target;
    const lang = langOf(input);
    if (lang !== "ko" || !enabled()) return;
    if (event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    if (start === null) return;
    /* Shift, Caps Lock and the like only change the next key: they must not
       end the syllable being typed (Shift+P for ㅖ, Shift+R for ㄲ). */
    if (MODIFIERS.has(event.key)) return;
    if (event.key === "Backspace") {
      if (start !== end || composing.get(input) !== start) return;
      const [head, tail] = splitTail(input.value.slice(0, start));
      if (!tail) return;
      event.preventDefault();
      const list = units(tail);
      list.pop();
      const prefix = head + compose(list);
      replacePrefix(input, prefix);
      composing.set(input, prefix.length);
      return;
    }
    if (!/^[A-Za-z]$/.test(event.key)) {
      composing.delete(input);
      return;
    }
    event.preventDefault();
    const jamo = jamoFor(event.key, event.shiftKey);
    const before = input.value.slice(0, start);
    /* A fresh letter typed after the caret was moved starts a new syllable
       rather than joining the one before it. */
    const [head, tail] = composing.get(input) === start ? splitTail(before) : [before, ""];
    const prefix = head + compose(units(tail).concat([jamo]));
    input.value = input.value.slice(0, start) + input.value.slice(end);
    input.setSelectionRange(start, start);
    replacePrefix(input, prefix);
    composing.set(input, prefix.length);
  }, true);

  ["mousedown", "focusin"].forEach(type => document.addEventListener(type, event => {
    if (event.target && event.target.matches && event.target.matches("[data-answer-lang]")) composing.delete(event.target);
  }, true));

  /* Phones and anything else that does not send real key events: convert
     the value after the fact. */
  function convertValue(input) {
    const lang = langOf(input);
    if (!lang || !enabled()) return;
    const caret = input.selectionEnd;
    const value = input.value;
    const change = lang === "ko" ? toHangul : toLatin;
    const prefix = change(value.slice(0, caret));
    const suffix = change(value.slice(caret));
    if (prefix + suffix === value) return;
    input.value = prefix + suffix;
    input.setSelectionRange(prefix.length, prefix.length);
    if (lang === "ko") composing.set(input, prefix.length);
  }
  document.addEventListener("input", event => {
    if (event.isComposing || !langOf(event.target)) return;
    convertValue(event.target);
  }, true);
  document.addEventListener("compositionend", event => {
    if (!langOf(event.target)) return;
    setTimeout(() => convertValue(event.target), 0);
  }, true);
})(typeof window !== "undefined" ? window : globalThis);
