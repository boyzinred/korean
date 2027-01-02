/*
  bank-edits.js
  ----------------------------------------------------------------------------
  Your own changes to a word or grammar bank: add an entry, edit one, remove
  one. The banks themselves stay as the books and classes gave them; what you
  change is kept beside them and laid over them wherever the bank is read — on
  its own page, in progress-review.html and in Today's Tasks — so a word you
  fix is fixed everywhere, and a word you remove is no longer quizzed.

  Storage
    korean.bankEdits:<bank id>:v1   { "<entry id>": change }, synced between
                                    devices by cloud-sync.js like the stars
      change  { op: "edit", data, at }            fields changed on an entry
              { op: "add", data, after, at }      a new entry, filed beside
                                                  `after` (its group comes
                                                  from that entry)
              { op: "remove", at }

  An entry keeps its id through an edit, so its stars stay with it. A new one
  gets an id of its own ("u-…"). Removing an entry you added deletes it;
  undoing a change deletes the change.

  API (window.KoreanBankEdits)
    apply(bank, list)       lay the changes over a bank's entry list, in
                            place. Called inside each page's review-bank block,
                            so it must not touch the DOM.
    removedItems(bank)      the entries the last apply() took out, for a quiz
                            already under way that still asks one
    mount(options)          on a bank's page, signed in: an "Edit entries" link
                            to manage-entries.html?bank=<id>, where entries are
                            added, edited and removed (islands/manage/)
        bank       the bank id
        host       the element the link goes above
    read(bank) / write(bank, edits)   the changes, as stored
    getField(entry, key)    a field's value ("ex.0" reaches into an array)
    newId()                 an id for a new entry
    SPECS                   what can be edited, bank by bank
*/
(function (root) {
  "use strict";

  const PREFIX = "korean.bankEdits:";
  const keyOf = bank => PREFIX + bank + ":v1";

  /* What each bank lets you edit, what a new entry starts with besides the
     group it is filed in (`reset`: the fields of the entry it was copied
     from that belong to that entry alone), and what follows from an edit
     (`derive`). Field keys may reach into an array: "ex.0". */
  const ko = { key: "ko", label: "한국어", lang: "ko", required: true };
  const en = { key: "en", label: "English", lang: "en", required: true };
  const SPECS = {
    "tue-wed": {
      noun: "word",
      fields: [ko, en,
        { key: "sentence", label: "Example sentence", lang: "ko" },
        { key: "sentenceEn", label: "Example translation", lang: "en" }],
      reset: { sentence: "", sentenceEn: "", shown: "", usage: "" },
      derive: (entry, changed) => {
        if (changed.includes("sentence") && !changed.includes("sentenceEn")) entry.sentenceEn = "";
      }
    },
    "moon-korean": {
      noun: "word",
      fields: [ko, en,
        { key: "sentence", label: "Example sentence", lang: "ko" },
        { key: "sentenceEn", label: "Example translation", lang: "en" }],
      reset: { sentence: "", sentenceEn: "", shown: "", usage: "" },
      derive: (entry, changed) => {
        if (changed.includes("sentence") && !changed.includes("sentenceEn")) entry.sentenceEn = "";
      }
    },
    moon: {
      noun: "word",
      fields: [ko, en],
      reset: { parts: [], example: null, usage: "" }
    },
    kang: {
      noun: "word",
      fields: [ko, en, { key: "meaning", label: "뜻 (Korean definition)", lang: "ko" }],
      reset: { symbol: "", meaning: "", reading: "", usage: "" },
      derive: entry => { entry.usage = entry.meaning || ""; }
    },
    engineering: {
      noun: "word",
      fields: [ko, en],
      reset: { parts: [], usage: "" }
    },
    "yonsei-beginner": {
      noun: "word",
      fields: [ko, en],
      reset: { senses: [], usage: "" },
      derive: (entry, changed, added) => { if (added || changed.includes("ko")) entry.pron = entry.ko; }
    },
    "topik-i-guide-vocab": {
      noun: "word",
      fields: [ko, en,
        { key: "expr", label: "표현 (expression)", lang: "ko" },
        { key: "ex.0", label: "Example sentence", lang: "ko" },
        { key: "ex.1", label: "Example translation", lang: "en" }],
      reset: { expr: "", ex: ["", ""], blank: "", usage: "" },
      derive: (entry, changed, added) => {
        if (!added && !changed.includes("ko") && !changed.includes("ex.0")) return;
        const sentence = (entry.ex && entry.ex[0]) || "";
        /* The fill-the-blank question needs the word in its sentence as
           written; a sentence that conjugates it gets no blank. */
        entry.blank = sentence && entry.ko && sentence.includes(entry.ko) ? sentence.replace(entry.ko, "____") : "";
        entry.usage = sentence;
      }
    },
    "topik-i-guide-grammar": {
      noun: "grammar point",
      title: "title",
      sub: "meaning",
      fields: [
        { key: "title", label: "Grammar (form)", lang: "ko", required: true },
        { key: "meaning", label: "의미 · Meaning", lang: "en", required: true, long: true },
        { key: "form", label: "형태 · Form", lang: "en", long: true },
        { key: "ex.0", label: "Example", lang: "ko" },
        { key: "ex.1", label: "Example translation", lang: "en" },
        { key: "dialogue", label: "Dialogue (one line each)", lang: "ko", lines: true },
        { key: "compare", label: "비교 · Comparison", lang: "en", long: true }],
      reset: { meaning: "", form: "", ex: ["", ""], dialogue: [], compare: "", src: "" }
    }
  };
  const DEFAULT_SPEC = { noun: "entry", fields: [ko, en], reset: {} };
  const specOf = bank => SPECS[bank] || DEFAULT_SPEC;

  function storage() {
    try { return root.localStorage || null; } catch (_) { return null; }
  }
  function read(bank) {
    const store = storage();
    if (!store) return {};
    try { return JSON.parse(store.getItem(keyOf(bank)) || "{}") || {}; } catch (_) { return {}; }
  }
  function write(bank, edits) {
    const store = storage();
    if (!store) return false;
    try {
      if (Object.keys(edits).length) store.setItem(keyOf(bank), JSON.stringify(edits));
      else store.removeItem(keyOf(bank));
      return true;
    } catch (_) { return false; }
  }

  function getField(entry, key) {
    const [name, index] = key.split(".");
    const value = entry[name];
    if (index !== undefined) return Array.isArray(value) ? value[Number(index)] ?? "" : "";
    return Array.isArray(value) ? value.join("\n") : value ?? "";
  }
  function setField(entry, field, value) {
    const [name, index] = field.key.split(".");
    if (index !== undefined) {
      if (!Array.isArray(entry[name])) entry[name] = [];
      entry[name][Number(index)] = value;
    } else if (field.lines) {
      entry[name] = String(value).split("\n").map(line => line.trim()).filter(Boolean);
    } else entry[name] = value;
  }

  function fill(entry, data, spec) {
    const changed = [];
    spec.fields.forEach(field => {
      if (!(field.key in data)) return;
      if (String(getField(entry, field.key)) === String(data[field.key])) return;
      setField(entry, field, data[field.key]);
      changed.push(field.key);
    });
    return changed;
  }

  const stash = {};

  function apply(bank, list) {
    stash[bank] = [];
    const edits = read(bank);
    const ids = Object.keys(edits);
    if (!ids.length || !Array.isArray(list)) return list;
    const spec = specOf(bank);

    list.forEach(entry => {
      const change = edits[entry.id];
      if (!change || change.op !== "edit") return;
      const changed = fill(entry, change.data || {}, spec);
      if (changed.length) {
        entry.edited = true;
        if (spec.derive) spec.derive(entry, changed, false);
      }
    });

    const gone = new Map();
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const change = edits[list[i].id];
      if (change && change.op === "remove") {
        gone.set(list[i].id, list[i]);
        stash[bank].unshift(list[i]);
        list.splice(i, 1);
      }
    }

    ids.filter(id => edits[id].op === "add")
      .sort((a, b) => String(edits[a].at || "").localeCompare(String(edits[b].at || "")))
      .forEach(id => {
        const change = edits[id];
        if (list.some(entry => entry.id === id)) return;
        const template = list.find(entry => entry.id === change.after) || gone.get(change.after) || list[list.length - 1];
        if (!template) return;
        const entry = JSON.parse(JSON.stringify(template));
        Object.assign(entry, JSON.parse(JSON.stringify(spec.reset || {})));
        ["edited", "ro", "shownRomanization"].forEach(key => { delete entry[key]; });
        entry.id = id;
        entry.added = true;
        fill(entry, change.data || {}, spec);
        if (spec.derive) spec.derive(entry, spec.fields.map(field => field.key), true);
        /* Filed after its template and the entries already added after it. */
        let at = list.indexOf(template);
        if (at < 0) at = list.length - 1;
        while (at + 1 < list.length && list[at + 1].added && list[at + 1].after === change.after) at += 1;
        entry.after = change.after;
        if (typeof template.order === "number") entry.order = template.order + 0.001 * (at - list.indexOf(template) + 1);
        list.splice(at + 1, 0, entry);
      });
    return list;
  }

  function removedItems(bank) { return (stash[bank] || []).slice(); }

  function newId() {
    return "u-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  /* ---- on a bank's page ------------------------------------------------------
     Entries are edited on manage-entries.html, not on the bank's own page.
     Signed in, the page shows a link there, opened on this bank; signed out
     it shows nothing. mount() keeps its old signature so the pages that call
     it need no change. */
  const STYLE = `
.bank-edit-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin: 0 0 14px; }
.bank-edit-bar .bank-edit-count { font-size: .85rem; color: var(--subtle); }
.bank-edit-bar a.btn { text-decoration: none; }
`;

  function signedIn() {
    const cloud = root.KoreanCloud;
    return Boolean(cloud && cloud.configured && cloud.hasSavedSession());
  }

  function mount(options) {
    if (typeof document === "undefined") return null;
    const bank = options.bank;
    const host = typeof options.host === "string" ? document.querySelector(options.host) : options.host;
    /* Signed out, the link still shows while this browser holds changes
       (made when the pages edited in place), so they can be reverted. */
    const n = host ? Object.keys(read(bank)).length : 0;
    if (!host || (!signedIn() && !n)) return null;
    if (!document.getElementById("bank-edit-style")) {
      const style = document.createElement("style");
      style.id = "bank-edit-style";
      style.textContent = STYLE;
      document.head.appendChild(style);
    }
    const bar = document.createElement("div");
    bar.className = "bank-edit-bar";
    bar.innerHTML = '<a class="btn small edit-entries" href="./manage-entries.html?bank=' + encodeURIComponent(bank) + '">'
      + (signedIn() ? "Edit entries" : "Your changes") + "</a>"
      + '<span class="bank-edit-count">' + (n ? n + (n === 1 ? " change" : " changes") + " of yours in this bank" : "") + "</span>";
    /* In the bank's own toolbar (the Group by row just above it) when there
       is one, else on its own line above the bank. */
    let toolbar = null;
    for (let node = host.previousElementSibling; node && !toolbar; node = node.previousElementSibling) {
      if (node.classList && node.classList.contains("ref-toolbar")) toolbar = node;
      else if (node.querySelector) toolbar = node.querySelector(".ref-toolbar");
    }
    if (toolbar) toolbar.appendChild(bar);
    else host.parentNode.insertBefore(bar, host);
    return { setMode() {} };
  }

  const api = { apply, removedItems, mount, SPECS, keyOf, PREFIX, read, write, getField, newId };
  root.KoreanBankEdits = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
