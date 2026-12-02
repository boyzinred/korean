/*
  test-auto-keyboard.js — node shared-vocab/test-auto-keyboard.js

  Drives auto-keyboard.js's keydown handler the way a browser does: a shifted
  letter arrives as a "Shift" keydown and then the capital letter's keydown.
  Every key of the 2-set layout is typed, alone and inside syllables, and the
  box must read what the system Korean keyboard would have typed.
*/
"use strict";
const assert = require("assert");
const path = require("path");

const listeners = {};
global.document = {
  addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); }
};
global.localStorage = { getItem: () => null };
global.window = global;
require(path.join(__dirname, "auto-keyboard.js"));
const AK = global.AutoKeyboard;

function makeBox() {
  return {
    value: "", selectionStart: 0, selectionEnd: 0, readOnly: false, disabled: false,
    dataset: { answerLang: "ko" },
    matches: sel => sel.includes("data-answer-lang"),
    setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; },
    dispatchEvent() {}
  };
}

function fire(box, type, init) {
  const event = Object.assign({ target: box, isComposing: false, keyCode: 0, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, defaultPrevented: false }, init);
  event.preventDefault = () => { event.defaultPrevented = true; };
  (listeners[type] || []).forEach(fn => fn(event));
  return event;
}

/* Type a string of 2-set keys; a capital is Shift + that key. */
function type(keys) {
  const box = makeBox();
  fire(box, "focusin", {});
  for (const k of keys) {
    if (k === "\b") { fire(box, "keydown", { key: "Backspace" }); continue; }
    if (k === " ") {
      const e = fire(box, "keydown", { key: " " });
      if (!e.defaultPrevented) { box.value = box.value.slice(0, box.selectionStart) + " " + box.value.slice(box.selectionEnd); box.setSelectionRange(box.selectionStart + 1, box.selectionStart + 1); }
      continue;
    }
    const shift = k !== k.toLowerCase();
    if (shift) fire(box, "keydown", { key: "Shift", shiftKey: true });
    fire(box, "keydown", { key: k, shiftKey: shift });
  }
  return box.value;
}

let passed = 0;
const check = (keys, want) => { assert.strictEqual(type(keys), want, `${JSON.stringify(keys)} → ${want}`); passed++; };

/* The reported cases. */
check("rP", "계");
check("rp", "게");
check("R", "ㄲ");
check("Rk", "까");
check("qkR", "밖");
check("dkRk", "아까");
check("dlTek", "있다");
check("Qkd", "빵");
check("Wkd", "짱");
check("Ekf", "딸");
check("TkR", "싺");
check("dO", "얘");
check("rOs", "걘");
check("dPdi", "예야");

/* Every key, shifted and not, after a consonant and before a vowel. */
const KEYS = "qwertyuiopasdfghjklzxcvbnm";
for (const key of KEYS) {
  for (const k of [key, key.toUpperCase()]) {
    const jamo = AK.toHangul(k);
    if ("ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅛㅜㅠㅡㅣ".includes(jamo)) {
      /* A vowel joins the consonant typed before it. */
      check("r" + k, AK.compose(["ㄱ", jamo]));
      check("d" + k + "s", AK.compose(["ㅇ", jamo, "ㄴ"]));
    } else {
      /* A consonant starts a syllable, and ends one if it can be a final. */
      check(k + "k", AK.compose([jamo, "ㅏ"]));
      check("dk" + k, AK.compose(["ㅇ", "ㅏ", jamo]));
      check("dk" + k + "k", AK.compose(["ㅇ", "ㅏ", jamo, "ㅏ"]));
    }
  }
}

/* Compound vowels and clusters still build; Backspace takes off one letter. */
check("dhk", "와");
check("rnjs", "권");
check("dlfr", "읽");
check("qkfq", "밟");
check("rP\b", "ㄱ");
check("rP\bp", "게");
check("rp rP", "게 계");

console.log(`auto-keyboard: ${passed} checks passed`);
