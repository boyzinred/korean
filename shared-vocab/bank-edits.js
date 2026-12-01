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
    mount(options)          the editing controls on a bank's page:
        bank       the bank id
        host       the element the bank's groups are drawn in
        groupItems (sectionId) -> the entries of the group drawn as
                   details[data-section-id]
        find       (id) -> the entry, as the page has it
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
      fields: [ko, en, { key: "sentence", label: "Example sentence", lang: "ko" }],
      reset: { sentence: "", shown: "", usage: "" }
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

  /* ---- the controls on a bank's page --------------------------------------- */
  const STYLE = `
.bank-edit-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin: 0 0 14px; }
.bank-edit-bar .bank-edit-count { font-size: .85rem; color: var(--subtle); }
.bank-edit-actions { display: none; gap: 4px; margin-left: 6px; vertical-align: middle; }
.bank-editing .bank-edit-actions { display: inline-flex; }
.bank-edit-actions button, .bank-edit-add button {
  font: inherit; font-size: .78rem; font-weight: 700; min-height: 30px; padding: 0 10px; border-radius: 999px;
  border: 1px solid var(--border); background: var(--surface-muted); color: var(--surface-text); cursor: pointer;
}
.bank-edit-actions button:hover, .bank-edit-add button:hover { border-color: var(--primary); }
.bank-edit-add { display: none; margin: 8px 0; }
.bank-editing .bank-edit-add { display: block; }
.bank-edit-mark { font-size: .7rem; font-weight: 800; padding: 1px 6px; border-radius: 999px; margin-left: 6px;
  background: var(--accent-soft, var(--muted)); color: var(--foreground); vertical-align: middle; }
dialog.bank-edit-dialog { width: min(560px, calc(100vw - 32px)); max-height: calc(100vh - 48px); overflow: auto;
  border: 1px solid var(--border); border-radius: 16px; padding: 20px; background: var(--surface); color: var(--surface-text); }
dialog.bank-edit-dialog::backdrop { background: rgba(0, 0, 0, .45); }
.bank-edit-dialog h2 { margin: 0 0 4px; font-size: 1.15rem; }
.bank-edit-dialog p.bank-edit-note { margin: 0 0 14px; font-size: .85rem; color: var(--subtle); }
.bank-edit-dialog label { display: grid; gap: 4px; margin: 0 0 12px; font-size: .85rem; font-weight: 700; }
.bank-edit-dialog input, .bank-edit-dialog textarea { font: inherit; font-weight: 400; font-size: 1rem; padding: 10px 12px;
  border-radius: 10px; border: 1px solid var(--border); background: var(--muted); color: var(--foreground); width: 100%; box-sizing: border-box; }
.bank-edit-dialog textarea { min-height: 72px; resize: vertical; }
.bank-edit-dialog .bank-edit-buttons { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; margin-top: 6px; }
.bank-edit-dialog .bank-edit-error { color: var(--accent); font-size: .85rem; min-height: 1.2em; margin: 0 0 6px; }
.bank-edit-list { list-style: none; margin: 0 0 12px; padding: 0; display: grid; gap: 8px; }
.bank-edit-list li { display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 8px 10px; border: 1px solid var(--border); border-radius: 10px; }
.bank-edit-list small { color: var(--subtle); display: block; }
`;

  function esc(value) {
    return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;").replaceAll("'", "&#039;");
  }

  function mount(options) {
    if (typeof document === "undefined") return null;
    const bank = options.bank;
    const spec = specOf(bank);
    const host = typeof options.host === "string" ? document.querySelector(options.host) : options.host;
    if (!host) return null;
    if (!document.getElementById("bank-edit-style")) {
      const style = document.createElement("style");
      style.id = "bank-edit-style";
      style.textContent = STYLE;
      document.head.appendChild(style);
    }
    const MODE_KEY = "korean.bankEdits.mode";
    const titleKey = spec.title || "ko";
    const subKey = spec.sub || "en";

    const bar = document.createElement("div");
    bar.className = "bank-edit-bar";
    bar.innerHTML = '<button class="btn secondary small" type="button" data-edit-toggle aria-pressed="false">Edit entries</button>'
      + '<button class="btn secondary small hidden" type="button" data-edit-changes>Your changes</button>'
      + '<span class="bank-edit-count" aria-live="polite"></span>';
    host.parentNode.insertBefore(bar, host);
    const toggle = bar.querySelector("[data-edit-toggle]");
    const changesButton = bar.querySelector("[data-edit-changes]");
    const count = bar.querySelector(".bank-edit-count");

    function paintBar() {
      const n = Object.keys(read(bank)).length;
      count.textContent = n ? n + (n === 1 ? " change" : " changes") + " of yours in this bank" : "";
      changesButton.classList.toggle("hidden", !n);
      changesButton.style.display = n ? "" : "none";
    }
    function setMode(on) {
      host.classList.toggle("bank-editing", on);
      toggle.setAttribute("aria-pressed", String(on));
      toggle.textContent = on ? "Done editing" : "Edit entries";
      try { sessionStorage.setItem(MODE_KEY, on ? bank : ""); } catch (_) {}
      if (on) decorate();
    }
    toggle.addEventListener("click", () => setMode(!host.classList.contains("bank-editing")));
    changesButton.addEventListener("click", showChanges);

    /* ---- the buttons on each entry and group ---------------------------- */
    function decorate() {
      host.querySelectorAll("[data-bank-entry]").forEach(row => {
        if (row.querySelector(":scope .bank-edit-actions")) return;
        const id = row.dataset.bankEntry;
        const entry = options.find(id);
        const actions = document.createElement("span");
        actions.className = "bank-edit-actions";
        actions.innerHTML = '<button type="button" data-act="edit" aria-label="Edit">✎ Edit</button>'
          + '<button type="button" data-act="remove" aria-label="Remove">✕ Remove</button>';
        const mark = entry && (entry.added || entry.edited)
          ? '<span class="bank-edit-mark">' + (entry.added ? "added" : "edited") + "</span>" : "";
        const target = row.matches("details") ? row.querySelector("summary") : (row.cells && row.cells[0]) || row;
        if (mark) target.insertAdjacentHTML("beforeend", mark);
        target.appendChild(actions);
        actions.addEventListener("click", event => {
          const button = event.target.closest("button[data-act]");
          if (!button) return;
          event.preventDefault();
          event.stopPropagation();
          const current = options.find(id);
          if (!current) return;
          if (button.dataset.act === "edit") openEditor(current, null);
          else confirmRemove(current);
        });
      });
      host.querySelectorAll("details[data-section-id]").forEach(section => {
        if (section.querySelector(":scope > .bank-edit-add")) return;
        const add = document.createElement("div");
        add.className = "bank-edit-add";
        add.innerHTML = '<button type="button">＋ Add a ' + esc(spec.noun) + " to this group</button>";
        const summary = section.querySelector(":scope > summary");
        if (summary) summary.insertAdjacentElement("afterend", add);
        else section.prepend(add);
        add.querySelector("button").addEventListener("click", () => {
          const items = options.groupItems(section.dataset.sectionId) || [];
          const template = items[items.length - 1];
          if (template) openEditor(null, template);
        });
      });
    }
    new MutationObserver(() => decorate()).observe(host, { childList: true, subtree: true });

    /* ---- the editor -------------------------------------------------------- */
    const dialog = document.createElement("dialog");
    dialog.className = "bank-edit-dialog";
    document.body.appendChild(dialog);
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

    function save(edits) {
      if (!write(bank, edits)) return false;
      /* The bank is drawn from the changes when the page loads, so the
         simplest true picture is a fresh one. */
      location.reload();
      return true;
    }

    function openEditor(entry, template) {
      const adding = !entry;
      dialog.innerHTML = '<form method="dialog">'
        + "<h2>" + (adding ? "Add a " + esc(spec.noun) : "Edit " + esc(getField(entry, titleKey))) + "</h2>"
        + '<p class="bank-edit-note">' + (adding
          ? "It goes in the same group as " + esc(getField(template, titleKey)) + ", and into quizzes and reviews over this bank."
          : "Your change shows here, in the review and in Today's Tasks. Its stars stay with it.") + "</p>"
        + spec.fields.map((field, i) => {
          const value = adding ? "" : getField(entry, field.key);
          const attrs = ' name="f' + i + '" lang="' + field.lang + '" data-answer-lang="' + field.lang + '" autocomplete="off" spellcheck="false"'
            + (field.required ? " required" : "");
          return "<label>" + esc(field.label)
            + (field.long || field.lines
              ? "<textarea" + attrs + ">" + esc(value) + "</textarea>"
              : '<input type="text"' + attrs + ' value="' + esc(value) + '">')
            + "</label>";
        }).join("")
        + '<p class="bank-edit-error" aria-live="polite"></p>'
        + '<div class="bank-edit-buttons">'
        + '<button class="btn secondary small" type="button" data-cancel>Cancel</button>'
        + '<button class="btn primary small" type="submit">' + (adding ? "Add" : "Save") + "</button></div></form>";
      const form = dialog.querySelector("form");
      dialog.querySelector("[data-cancel]").addEventListener("click", () => dialog.close());
      form.addEventListener("submit", event => {
        event.preventDefault();
        const data = {};
        spec.fields.forEach((field, i) => { data[field.key] = form.elements["f" + i].value.trim(); });
        const missing = spec.fields.find(field => field.required && !data[field.key]);
        if (missing) { dialog.querySelector(".bank-edit-error").textContent = missing.label + " can't be empty."; return; }
        const edits = read(bank);
        const at = new Date().toISOString();
        if (adding) {
          edits[newId()] = { op: "add", after: template.id, data, at };
        } else if (edits[entry.id] && edits[entry.id].op === "add") {
          edits[entry.id] = Object.assign({}, edits[entry.id], { data, at });
        } else {
          edits[entry.id] = { op: "edit", data, at };
        }
        if (!save(edits)) dialog.querySelector(".bank-edit-error").textContent = "Couldn't save on this browser.";
      });
      dialog.showModal();
      const first = form.querySelector("input, textarea");
      if (first) first.focus();
    }

    function confirmRemove(entry) {
      dialog.innerHTML = '<form method="dialog"><h2>Remove ' + esc(getField(entry, titleKey)) + "?</h2>"
        + '<p class="bank-edit-note">' + esc(getField(entry, subKey)) + "</p>"
        + '<p class="bank-edit-note">' + (entry.added
          ? "You added this one, so removing it deletes it."
          : "It leaves this page, the review and Today's Tasks. You can bring it back under Your changes.") + "</p>"
        + '<div class="bank-edit-buttons"><button class="btn secondary small" type="button" data-cancel>Cancel</button>'
        + '<button class="btn warning small" type="submit">Remove</button></div></form>';
      dialog.querySelector("[data-cancel]").addEventListener("click", () => dialog.close());
      dialog.querySelector("form").addEventListener("submit", event => {
        event.preventDefault();
        const edits = read(bank);
        if (entry.added) delete edits[entry.id];
        else edits[entry.id] = { op: "remove", at: new Date().toISOString() };
        save(edits);
      });
      dialog.showModal();
    }

    function showChanges() {
      const edits = read(bank);
      const removed = new Map(removedItems(bank).map(entry => [entry.id, entry]));
      const rows = Object.keys(edits).map(id => {
        const change = edits[id];
        const entry = options.find(id) || removed.get(id);
        const data = change.data || {};
        const name = data[titleKey] || (entry ? getField(entry, titleKey) : id);
        const sub = data[subKey] || (entry ? getField(entry, subKey) : "");
        const what = change.op === "add" ? "Added" : change.op === "remove" ? "Removed" : "Edited";
        const undo = change.op === "add" ? "Delete" : change.op === "remove" ? "Bring back" : "Undo edit";
        return "<li><span><strong lang=\"ko\">" + esc(name) + "</strong> · " + esc(what)
          + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</span>"
          + '<button class="btn secondary small" type="button" data-undo="' + esc(id) + '">' + undo + "</button></li>";
      });
      dialog.innerHTML = "<h2>Your changes</h2>"
        + '<p class="bank-edit-note">Kept beside the bank and synced like your stars.</p>'
        + '<ul class="bank-edit-list">' + rows.join("") + "</ul>"
        + '<div class="bank-edit-buttons"><button class="btn secondary small" type="button" data-cancel>Close</button></div>';
      dialog.querySelector("[data-cancel]").addEventListener("click", () => dialog.close());
      dialog.querySelectorAll("[data-undo]").forEach(button => button.addEventListener("click", () => {
        const next = read(bank);
        delete next[button.dataset.undo];
        save(next);
      }));
      dialog.showModal();
    }

    paintBar();
    let wasOn = false;
    try { wasOn = sessionStorage.getItem(MODE_KEY) === bank; } catch (_) {}
    setMode(wasOn);
    return { setMode };
  }

  const api = { apply, removedItems, mount, SPECS, keyOf, PREFIX, read };
  root.KoreanBankEdits = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
