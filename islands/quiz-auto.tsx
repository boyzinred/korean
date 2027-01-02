import { pointToPicker } from "./menu-advanced";
import type { Root } from "react-dom/client";
import { quizMotion } from "./settings";
import { fly, particle, receipt, snapshot, wireDecks } from "./quiz";

/* The quiz pieces every page gets without changing its own script. The
   pages share one quiz markup (.live with .prompt, .zone, .feedback and a
   Next button; .finish with .summary-grid; .confirm-stars), so the islands
   read that markup instead of being called:

     wrapCards      the question block becomes a card on a Throw Deck
     watchThrows    a Next (click or Enter) that clears the feedback throws
                    the answered card off and raises the next one
     foldPickers    "What to test" folds to one line: how many are picked
     autoReceipts   the results' tiles print on a Receipt Printer
     autoParticles  "Confirm these changes" saves with a Particle Button
     diffAnswers    a miss shows what you typed against the answer, as a diff
     emptyPickers   "What to test" starts with nothing picked; the start
                    buttons wait until something is
     addDontKnow    an "I don't know" button on every typed answer

   Each runs on every DOM change (main.tsx), skipping what it has done. */

/* ---- the card -------------------------------------------------------------- */

const CARD_START = (el: Element) => el.matches(".prompt-label, .prompt");

export function wrapCards(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>(".prompt").forEach((prompt) => {
    const box = prompt.parentElement;
    if (!box || box.closest(".quiz-card") || box.closest(".finish, .finish-panel")) return;
    const kids = Array.from(box.children);
    if (!kids.some((el) => el.matches(".feedback"))) return;
    let start = kids.indexOf(prompt);
    while (start > 0 && CARD_START(kids[start - 1])) start -= 1;
    let end = kids.findIndex((el) => el.matches(".feedback"));
    /* The Next row (or button) and anything up to it belongs on the card. */
    for (let i = end + 1; i < kids.length; i += 1) {
      const el = kids[i];
      if (el.matches(".next-row, [data-next], .next") || el.querySelector(".next, [data-next]")) end = i;
      if (el.matches(".finish, .finish-panel, .runtime-bar")) break;
    }
    const card = document.createElement("div");
    card.className = "quiz-card";
    card.dataset.uiDeck = "";
    box.insertBefore(card, kids[start]);
    for (const el of kids.slice(start, end + 1)) card.appendChild(el);
  });
  wireDecks(root);
}

/* ---- throwing it ----------------------------------------------------------- */

function missed(feedback: HTMLElement) {
  if (feedback.classList.contains("bad")) return true;
  if (feedback.classList.contains("good")) return false;
  return /아니에요|Marked as missed|Here it is|Not quite/.test(feedback.textContent || "");
}

function armThrow(card: HTMLElement | null) {
  /* A popped-out quiz fills the screen: no deck there, the card just changes. */
  if (!card || card.closest(".is-popout") || !quizMotion()) return;
  const feedback = card.querySelector<HTMLElement>(".feedback");
  if (!feedback || !(feedback.textContent || "").trim()) return;
  const dir = missed(feedback) ? -1 : 1;
  const snap = snapshot(card);
  if (!snap) return;
  /* After the page's own handlers: only a new question clears the feedback. */
  window.setTimeout(() => {
    if (!card.isConnected || card.offsetParent === null) return;
    if ((feedback.textContent || "").trim()) return;
    fly(snap, card, dir);
  }, 0);
}

export function watchThrows() {
  document.addEventListener(
    "click",
    (event) => {
      const button = (event.target as Element | null)?.closest?.("button.next, button[data-next]");
      if (!button) return;
      const card = button.closest<HTMLElement>(".quiz-card") ?? button.closest(".live")?.querySelector<HTMLElement>(".quiz-card") ?? null;
      armThrow(card);
    },
    true
  );
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Enter" || event.repeat) return;
      const active = document.activeElement;
      const card =
        active?.closest?.<HTMLElement>(".quiz-card") ??
        Array.from(document.querySelectorAll<HTMLElement>(".quiz-card")).find(
          (c) => c.offsetParent !== null && (c.querySelector(".feedback")?.textContent || "").trim()
        ) ??
        null;
      armThrow(card);
    },
    true
  );
}

/* ---- "What to test", folded ----------------------------------------------- */

function pickerCount(fieldset: HTMLElement) {
  const boxes = Array.from(fieldset.querySelectorAll<HTMLInputElement>(".exercise-option input[type=checkbox]"));
  const on = boxes.filter((b) => b.checked).length;
  return boxes.length ? `${on} of ${boxes.length} picked` : "";
}

/* Inside the picker, each heading of a filed outline (a part, a book) folds
   its own groups away: a book's groups start folded, a part's books show. */
function foldGroups(fieldset: HTMLElement) {
  fieldset.querySelectorAll<HTMLElement>(".outline-node").forEach((node) => {
    if (node.dataset.uiFold) return;
    const inner = node.querySelector<HTMLElement>(":scope > .outline-leaves, :scope > .outline-children");
    const head = node.querySelector<HTMLElement>(":scope > .outline-head");
    if (!inner || !head) return;
    /* Headings start folded unless opted open (e.g. a book whose units show). */
    const startOpen = node.hasAttribute("data-ui-open");
    node.dataset.uiFold = startOpen ? "open" : "closed";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ui-group-toggle";
    button.setAttribute("aria-expanded", String(startOpen));
    button.setAttribute("aria-label", `Show or hide ${(head.textContent || "this group").trim()}`);
    button.title = "Show or hide";
    const count = document.createElement("span");
    count.className = "ui-group-count";
    const paint = () => {
      const boxes = Array.from(inner.querySelectorAll<HTMLInputElement>("input[type=checkbox]:not(.outline-box)"));
      count.textContent = `${boxes.filter((b) => b.checked).length}/${boxes.length}`;
    };
    paint();
    node.addEventListener("change", () => window.setTimeout(paint, 0));
    button.addEventListener("click", () => {
      const open = node.dataset.uiFold !== "open";
      node.dataset.uiFold = open ? "open" : "closed";
      button.setAttribute("aria-expanded", String(open));
    });
    const row = document.createElement("div");
    row.className = "ui-group-row";
    head.insertAdjacentElement("beforebegin", row);
    row.append(head, count, button);
  });
}

export function foldPickers(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>("fieldset.group-picker.ui-picker").forEach(foldGroups);
  root.querySelectorAll<HTMLElement>("fieldset.group-picker").forEach((fieldset) => {
    if (fieldset.dataset.uiPicker || !fieldset.querySelector(".group-actions") || fieldset.closest(".ui-menu-advanced")) return;
    fieldset.dataset.uiPicker = "1";
    fieldset.classList.add("ui-picker");
    /* "What to test" starts open (its own groups folded); the other pickers
       with Select all / none start folded. */
    const whatToTest = WHAT_TO_TEST.test(fieldset.querySelector(":scope > legend")?.textContent ?? "");
    fieldset.dataset.open = String(whatToTest);
    const legend = fieldset.querySelector(":scope > legend");
    const head = document.createElement("button");
    head.type = "button";
    head.className = "ui-picker-head";
    head.setAttribute("aria-expanded", String(whatToTest));
    head.innerHTML = '<span class="ui-picker-title"></span><span class="ui-picker-count"></span><span class="ui-picker-icon" aria-hidden="true"></span>';
    (head.querySelector(".ui-picker-title") as HTMLElement).textContent = "Groups";
    const paint = () => {
      (head.querySelector(".ui-picker-count") as HTMLElement).textContent = pickerCount(fieldset);
    };
    paint();
    head.addEventListener("click", () => {
      const open = fieldset.dataset.open !== "true";
      fieldset.dataset.open = String(open);
      head.setAttribute("aria-expanded", String(open));
    });
    fieldset.addEventListener("change", paint);
    fieldset.addEventListener("click", () => window.setTimeout(paint, 0));
    /* Ticks set by the page's own script (Select all, a regrouping). */
    new MutationObserver(() => window.setTimeout(paint, 0)).observe(fieldset, { childList: true, subtree: true });
    if (legend) legend.insertAdjacentElement("afterend", head);
    else fieldset.prepend(head);
  });
}

/* ---- the results ----------------------------------------------------------- */

const mounted = new Map<HTMLElement, { destroy: () => void }>();

function sweep() {
  for (const [host, widget] of mounted) {
    if (!host.isConnected) {
      widget.destroy();
      mounted.delete(host);
    }
  }
}

export function autoReceipts(root: ParentNode = document) {
  sweep();
  root.querySelectorAll<HTMLElement>(".finish:not(.hidden)").forEach((finish) => {
    if (finish.querySelector(".finish-receipt") || finish.offsetParent === null) return;
    const tiles = Array.from(finish.querySelectorAll<HTMLElement>(".summary-grid .summary-tile"));
    if (!tiles.length) return;
    const lines: { label: string; value?: string; tone?: "strong" | "muted" | "rule"; lang?: string }[] = [];
    let score = "";
    for (const tile of tiles) {
      const value = tile.querySelector("strong")?.textContent?.trim() ?? "";
      const label = tile.querySelector("small")?.textContent?.trim() ?? "";
      if (/^score$/i.test(label)) score = value;
      else lines.push({ label, value });
    }
    const words = Array.from(finish.querySelectorAll<HTMLElement>(".word-card"));
    if (words.length) {
      lines.push({ label: "", tone: "rule" }, { label: "To review", tone: "muted" });
      for (const card of words.slice(0, 6)) {
        lines.push({
          label: card.querySelector(".word-ko")?.textContent?.trim() ?? "",
          value: (card.querySelector(".word-en")?.textContent?.trim() ?? "").slice(0, 30),
          lang: "ko",
        });
      }
      if (words.length > 6) lines.push({ label: `+ ${words.length - 6} more below`, tone: "muted" });
    }
    if (score) lines.push({ label: "", tone: "rule" }, { label: "Score", value: score, tone: "strong" });
    const host = document.createElement("div");
    host.className = "finish-receipt";
    const title = finish.querySelector("h4")?.textContent?.trim() ?? "Results";
    (finish.querySelector("h4") ?? finish.firstElementChild)?.insertAdjacentElement("afterend", host);
    finish.classList.add("has-receipt");
    const pct = Number.parseInt(score, 10);
    mounted.set(
      host,
      receipt(host, {
        title: title.replace(/ complete$/i, ""),
        lines,
        footer: Number.isFinite(pct) ? (pct >= 90 ? "잘했어요! Well done" : pct >= 60 ? "Keep going · 화이팅" : "Review and try again") : "수고했어요",
      })
    );
  });
}

export function autoParticles(root: ParentNode = document) {
  root.querySelectorAll<HTMLButtonElement>("button.confirm-stars:not(.hidden)").forEach((button) => {
    if (button.dataset.uiParticle || button.previousElementSibling?.classList.contains("particle-host")) return;
    button.dataset.uiParticle = "1";
    const host = document.createElement("span");
    host.className = "particle-host";
    button.insertAdjacentElement("beforebegin", host);
    button.classList.add("hidden");
    const reject = button.parentElement?.querySelector<HTMLButtonElement>(".reject-stars");
    let done = false;
    mounted.set(
      host,
      particle(host, {
        label: "Save star changes",
        successLabel: "Saved",
        onClick: () => {
          if (done) return undefined;
          done = true;
          if (reject) reject.disabled = true;
          return new Promise((resolve) => window.setTimeout(resolve, 450));
        },
        /* The page's own Confirm writes the stars and swaps the row for its
           note, once the burst has had its moment. */
        onSuccess: () => window.setTimeout(() => button.click(), 1300),
      })
    );
  });
}

/* ---- the answer diff ------------------------------------------------------- */

/* The letters two strings share, in order (longest common subsequence),
   as runs of same / taken out / put in. Answers are short, so the table
   is small. */
type Run = { kind: "same" | "del" | "ins"; text: string };
function diff(a: string, b: string): Run[] {
  const x = Array.from(a);
  const y = Array.from(b);
  const n = x.length;
  const m = y.length;
  const t: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) t[i][j] = x[i] === y[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  }
  const out: Run[] = [];
  const push = (kind: Run["kind"], ch: string) => {
    const last = out.at(-1);
    if (last && last.kind === kind) last.text += ch;
    else out.push({ kind, text: ch });
  };
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (x[i] === y[j]) {
      push("same", x[i]);
      i += 1;
      j += 1;
    } else if (t[i + 1][j] >= t[i][j + 1]) {
      push("del", x[i]);
      i += 1;
    } else {
      push("ins", y[j]);
      j += 1;
    }
  }
  while (i < n) push("del", x[i++]);
  while (j < m) push("ins", y[j++]);
  return out;
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch] as string);

function diffHtml(given: string, answer: string) {
  const runs = diff(given, answer);
  const del = runs.filter((r) => r.kind !== "ins").map((r) => (r.kind === "del" ? `<del>${escapeHtml(r.text)}</del>` : escapeHtml(r.text))).join("");
  const ins = runs.filter((r) => r.kind !== "del").map((r) => (r.kind === "ins" ? `<ins>${escapeHtml(r.text)}</ins>` : escapeHtml(r.text))).join("");
  return (
    '<div class="ui-diff" role="group" aria-label="Your answer compared with the answer">' +
    `<div class="ui-diff-line is-del"><span class="ui-diff-sign" aria-hidden="true">−</span><span class="ui-diff-label">You wrote</span><span>${del}</span></div>` +
    `<div class="ui-diff-line is-add"><span class="ui-diff-sign" aria-hidden="true">+</span><span class="ui-diff-label">Answer</span><span>${ins}</span></div>` +
    "</div>"
  );
}

export function diffAnswers(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>(".feedback").forEach((feedback) => {
    const head = feedback.querySelector<HTMLElement>(".feedback-head[data-compare]");
    if (head?.dataset.compare && head.dataset.given && !feedback.querySelector(".ui-diff")) {
      const holder = document.createElement("div");
      holder.innerHTML = diffHtml(head.dataset.given.slice(0, 500), head.dataset.compare);
      if (head.dataset.retry) {
        // Highlight mistakes without giving away the missing letters.
        holder.querySelectorAll("ins").forEach(el => { el.textContent = "□".repeat(el.textContent?.length || 1); });
      }
      head.after(holder.firstElementChild!);
      return;
    }
    if (feedback.querySelector(".ui-diff") || !missed(feedback) || feedback.classList.contains("ui-idk") || feedback.hasAttribute("data-no-diff")) return;
    const answer = feedback.querySelector("em")?.textContent?.trim() ?? "";
    const wrote = Array.from(feedback.querySelectorAll("small")).find((el) => /^You wrote:/.test(el.textContent || ""));
    const card = feedback.closest(".quiz-card, .live, .exercise-body") ?? feedback.parentElement;
    const input = card?.querySelector<HTMLInputElement>("input.answer-input, .answer-input input, input[type=text]");
    const given = (wrote?.textContent?.replace(/^You wrote:\s*/, "") ?? input?.value ?? "").trim();
    if (!answer || !given || given === answer) return;
    if (wrote) wrote.classList.add("ui-diff-source");
    const at = feedback.querySelector(".feedback-head") ?? feedback.querySelector("strong");
    const holder = document.createElement("div");
    holder.innerHTML = diffHtml(given, answer);
    const node = holder.firstElementChild as HTMLElement;
    if (at) at.insertAdjacentElement("afterend", node);
    else feedback.prepend(node);
  });
}

/* ---- nothing picked to start ------------------------------------------------
   A quiz menu's "What to test" starts empty: the page's own Select none
   runs once its boxes are drawn (and again when they are drawn anew, say
   grouped another way), so the page's own state follows. Until a box is
   ticked the menu's start buttons are off and say why. */

const WHAT_TO_TEST = /what to test|groups?|units?|sections?|lessons?|chapters?|days?/i;

function testPickers(scope: ParentNode) {
  return Array.from(scope.querySelectorAll<HTMLFieldSetElement>("fieldset.group-picker")).filter((fieldset) => {
    const legend = fieldset.querySelector(":scope > legend")?.textContent ?? "";
    return WHAT_TO_TEST.test(legend) && Boolean(noneButton(fieldset));
  });
}

function noneButton(fieldset: HTMLElement) {
  return fieldset.querySelector<HTMLButtonElement>(".group-actions .select-none, .group-actions .groups-none, .group-actions [class*='-none']");
}

function boxesOf(fieldset: HTMLElement) {
  return Array.from(fieldset.querySelectorAll<HTMLInputElement>("input[type=checkbox]"));
}

function gateStarts() {
  document.querySelectorAll<HTMLElement>(".exercise-menu").forEach((menu) => {
    const pickers = testPickers(menu);
    if (!pickers.length) return;
    const picked = pickers.every((fieldset) => boxesOf(fieldset).some((box) => box.checked));
    /* Tinted until something is picked: the one thing a run needs first. */
    pickers.forEach((fieldset) => {
      const empty = !boxesOf(fieldset).some((box) => box.checked);
      if (fieldset.hasAttribute("data-ui-must-pick") !== empty) fieldset.toggleAttribute("data-ui-must-pick", empty);
    });
    /* Not disabled: pressed with nothing picked, a start button points to
       What to test instead (pointToPicker, below). */
    menu.querySelectorAll<HTMLButtonElement>(".begin, .begin-handwriting, .begin-speaking, button[data-mode], .ui-start-quiz").forEach((button) => {
      if (!picked) button.dataset.uiGated = "1";
      else delete button.dataset.uiGated;
    });
    let hint = menu.querySelector<HTMLElement>(".ui-pick-hint");
    if (!picked && !hint) {
      hint = document.createElement("p");
      hint.className = "ui-pick-hint";
      hint.setAttribute("role", "status");
      hint.textContent = "Pick what to test to start.";
      /* The start row, not the export row inside Advanced (menu-advanced.ts). */
      const actions = menu.querySelector(":scope > .exercise-menu-actions") ?? menu.querySelector(".exercise-menu-actions");
      if (actions) actions.insertAdjacentElement("beforebegin", hint);
      else menu.appendChild(hint);
    }
    if (hint) hint.hidden = picked;
  });
}

let gateWired = false;
export function emptyPickers(root: ParentNode = document) {
  testPickers(root).forEach((fieldset) => {
    const boxes = boxesOf(fieldset);
    if (!boxes.length) return;
    /* The set of boxes drawn: a new set starts empty again. */
    const drawn = boxes.map((box) => `${box.name}:${box.dataset.group ?? ""}:${box.value}`).join("|");
    if (fieldset.dataset.uiEmptied === drawn) return;
    fieldset.dataset.uiEmptied = drawn;
    noneButton(fieldset)?.click();
  });
  if (!gateWired) {
    gateWired = true;
    document.addEventListener(
      "click",
      (event) => {
        const button = (event.target as Element | null)?.closest?.<HTMLButtonElement>("button[data-ui-gated]");
        const menu = button?.closest<HTMLElement>(".exercise-menu");
        if (!button || !menu) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        pointToPicker(menu);
      },
      true
    );
    const later = () => window.setTimeout(gateStarts, 0);
    document.addEventListener("change", later, true);
    document.addEventListener("click", later, true);
  }
  gateStarts();
}

/* ---- I don't know -------------------------------------------------------------
   Every typed answer gets an "I don't know" beside Check (Cmd/Ctrl+I), on
   pages whose script has none. It hands the page an empty answer through
   its own Check, so the page marks the miss its usual way; the feedback then
   reads "Here it is." rather than as a wrong guess. */

function dontKnowIn(row: Element) {
  return Array.from(row.querySelectorAll("button")).some((button) => button.id === "dontKnow" || /don.t know/i.test(button.textContent || ""));
}

function giveUp(button: HTMLButtonElement) {
  const row = button.closest(".answer-row");
  const input = row?.querySelector<HTMLInputElement>("input.answer-input, input[type=text], textarea");
  const check = row?.querySelector<HTMLButtonElement>(".submit, button.primary");
  if (!row || !input || !check || input.disabled || check.disabled) return;
  const card = row.closest<HTMLElement>(".quiz-card, .live, .exercise-body") ?? row.parentElement;
  const feedback = card?.querySelector<HTMLElement>(".feedback");
  card?.setAttribute("data-ui-idk", "");
  input.value = "";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  check.click();
  /* A page that will not check an empty box gets a mark that can't be right. */
  if (feedback && !(feedback.textContent || "").trim() && !input.disabled) {
    input.value = "?";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    check.click();
  }
}

function markGivenUp(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-ui-idk]").forEach((card) => {
    const feedback = card.querySelector<HTMLElement>(".feedback");
    if (!feedback) return;
    if (!(feedback.textContent || "").trim()) {
      /* A new question: the mark goes. */
      if (card.dataset.uiIdkShown) card.removeAttribute("data-ui-idk");
      delete card.dataset.uiIdkShown;
      return;
    }
    if (card.dataset.uiIdkShown) return;
    card.dataset.uiIdkShown = "1";
    feedback.classList.add("bad", "ui-idk");
    const head = feedback.querySelector(".feedback-head strong, strong");
    if (head && /아니에요|not quite|wrong|incorrect/i.test(head.textContent || "")) head.textContent = "Here it is.";
    /* Nothing was answered, so there is nothing to count as correct. */
    feedback.querySelectorAll(".count-correct").forEach((el) => el.remove());
    feedback.querySelectorAll("small").forEach((small) => {
      if (/^You wrote:/.test(small.textContent || "")) small.remove();
    });
  });
}

let idkKeys = false;
export function addDontKnow(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>(".answer-row").forEach((row) => {
    if (row.dataset.uiIdk || dontKnowIn(row)) return;
    const check = row.querySelector<HTMLButtonElement>(".submit");
    if (!check || !row.querySelector("input.answer-input, input[type=text], textarea")) return;
    row.dataset.uiIdk = "1";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn secondary ui-dont-know";
    button.textContent = "I don\u2019t know";
    button.title = "I don\u2019t know (\u2318I / Ctrl+I)";
    button.setAttribute("aria-keyshortcuts", "Meta+I Control+I");
    button.addEventListener("click", () => giveUp(button));
    check.insertAdjacentElement("afterend", button);
  });
  markGivenUp(root);
  if (!idkKeys) {
    idkKeys = true;
    document.addEventListener("keydown", (event) => {
      if (event.key.toLowerCase() !== "i" || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      const row = (document.activeElement as HTMLElement | null)?.closest(".answer-row");
      const button = row?.querySelector<HTMLButtonElement>(".ui-dont-know");
      if (!button) return;
      event.preventDefault();
      giveUp(button);
    });
  }
}

/* ---- one screen, no scrolling ------------------------------------------------
   A question, its answer box, the feedback and Next should all be in view
   at once. The feedback is what grows the card, and the pages then scroll
   Next into view, which slid the label and the part of speech up under the
   sticky bar. So once the card changes, fitCards measures it against the
   room it has (the pop-out, or the window under the site header) and sets
   data-ui-fit 0–3 on it: each step sets the prompt and the feedback a
   little tighter (shared-vocab/site-design.css). An answered card also
   drops its spent Check / I don't know buttons and the Enter hint
   (data-ui-answered). Then it scrolls the card back so its top, and the
   progress above it where that fits too, are in view. Data attributes only,
   so the MutationObserver in main.tsx (which watches class) is not woken. */

const FIT_LEVELS = 3;
const FIT_PAD = 12;

function viewOf(card: HTMLElement) {
  const pop = card.closest<HTMLElement>(".is-popout");
  if (pop) {
    const box = pop.getBoundingClientRect();
    const bar = Array.from(pop.querySelectorAll<HTMLElement>(".runtime-bar, .popout-exit-bar")).find((el) => el.offsetParent !== null);
    const barBottom = bar && getComputedStyle(bar).position === "sticky" ? bar.getBoundingClientRect().bottom : box.top;
    return { scroller: pop as HTMLElement | null, top: Math.max(box.top, barBottom), bottom: Math.min(box.bottom, window.innerHeight) };
  }
  let top = 0;
  const header = document.querySelector<HTMLElement>(".site-header");
  if (header && /sticky|fixed/.test(getComputedStyle(header).position)) top = Math.max(0, header.getBoundingClientRect().bottom);
  return { scroller: null, top, bottom: window.innerHeight };
}

function answered(card: HTMLElement) {
  const feedback = card.querySelector<HTMLElement>(".feedback");
  if (!feedback || !(feedback.textContent || "").trim()) return false;
  /* Only where Next is its own button: on a page whose Check turns into
     Next, the Check button is still needed. */
  const next = card.querySelector<HTMLElement>(".next-row .next, .next-row [data-next]");
  return Boolean(next && !next.classList.contains("hidden") && !next.closest(".answer-row"));
}

function setData(el: HTMLElement, key: string, value: string | null) {
  if (value === null) { if (key in el.dataset) delete el.dataset[key]; }
  else if (el.dataset[key] !== value) el.dataset[key] = value;
}

function fitCard(card: HTMLElement, force: boolean) {
  if (card.offsetParent === null || card.closest(".finish, .finish-panel")) return;
  const view = viewOf(card);
  const room = view.bottom - view.top - FIT_PAD * 2;
  const feedback = card.querySelector<HTMLElement>(".feedback");
  const prompt = card.querySelector<HTMLElement>(".prompt");
  const key = [
    Math.round(room), window.innerWidth, (prompt?.textContent || "").length, prompt?.dataset.pos || "",
    feedback?.className || "", (feedback?.textContent || "").length, card.querySelector(".zone")?.childElementCount ?? 0,
    card.closest(".is-popout") ? "pop" : "page"
  ].join("|");
  if (!force && card.dataset.uiFitKey === key) return;
  card.dataset.uiFitKey = key;
  setData(card, "uiAnswered", answered(card) ? "" : null);
  /* The progress and notes above the card, in the same run, should stay in
     view too when there is room for them. */
  const run = card.closest<HTMLElement>(".live");
  /* (Not the runtime bar: in the pop-out it is sticky, outside the room.) */
  const live =
    (run && Array.from(run.children).find(
      (el): el is HTMLElement => el instanceof HTMLElement && !el.matches(".runtime-bar") && el.offsetParent !== null && el.getBoundingClientRect().height > 0
    )) || card;
  const height = (el: HTMLElement) => {
    const a = el.getBoundingClientRect();
    return card.getBoundingClientRect().bottom - a.top;
  };
  let level = 0;
  for (; level <= FIT_LEVELS; level += 1) {
    setData(card, "uiFit", level ? String(level) : null);
    if (height(live) <= room) break;
  }
  let anchor = live;
  if (level > FIT_LEVELS) {
    anchor = card;
    for (level = 0; level <= FIT_LEVELS; level += 1) {
      setData(card, "uiFit", level ? String(level) : null);
      if (height(card) <= room) break;
    }
    if (level > FIT_LEVELS) level = FIT_LEVELS;
    setData(card, "uiFit", level ? String(level) : null);
  }
  settle(card, anchor, view);
}

/* Bring the card back into view: its top (or the run's, when it all fits)
   just under the bar, or as little scrolling as shows its bottom. */
function settle(card: HTMLElement, anchor: HTMLElement, view: ReturnType<typeof viewOf>) {
  const top = anchor.getBoundingClientRect().top;
  const bottom = card.getBoundingClientRect().bottom;
  let delta = 0;
  if (top < view.top + FIT_PAD - 1) delta = top - (view.top + FIT_PAD);
  else if (bottom > view.bottom - FIT_PAD + 1) delta = Math.min(bottom - (view.bottom - FIT_PAD), top - (view.top + FIT_PAD));
  if (Math.abs(delta) < 1) return;
  if (view.scroller) view.scroller.scrollTop += delta;
  else window.scrollBy(0, delta);
}

let fitWired = false;
export function fitCards(root: ParentNode = document, force = false) {
  root.querySelectorAll<HTMLElement>(".live .quiz-card").forEach((card) => fitCard(card, force));
  if (!fitWired) {
    fitWired = true;
    let frame = 0;
    const again = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => fitCards(document, true));
    };
    window.addEventListener("resize", again);
    window.visualViewport?.addEventListener("resize", again);
    /* Popping out or back in changes the room without touching the card. */
    document.addEventListener("click", (event) => {
      if ((event.target as Element | null)?.closest?.("[data-quiz-popout]")) window.setTimeout(again, 60);
    });
  }
}

/* ---- double Enter to check --------------------------------------------------
   Matches grammar-quiz.html and study-quiz.html: pressing Enter once in a
   typed answer box arms submission ("Press Enter again to check.") and the
   second Enter submits, so a stray or IME-confirming Enter never burns a try.
   Pages that already render their own .enter-hint are left alone. */

function requireDoubleEnter(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>(".answer-row").forEach((row) => {
    if (row.dataset.uiDoubleEnter) return;
    const input = row.querySelector<HTMLInputElement>("input.answer-input, input[type=text]");
    const submit = row.querySelector<HTMLButtonElement>(".submit");
    if (!input || !submit) return;
    const scope = row.parentElement;
    if (scope?.querySelector(".enter-hint")) {
      row.dataset.uiDoubleEnter = "native";
      return;
    }
    row.dataset.uiDoubleEnter = "1";
    const hint = document.createElement("p");
    hint.className = "enter-hint";
    hint.setAttribute("aria-live", "polite");
    hint.textContent = "Press Enter twice to check.";
    row.insertAdjacentElement("afterend", hint);

    let armed = false;
    const disarm = () => {
      armed = false;
      hint.classList.remove("armed");
      hint.textContent = "Press Enter twice to check.";
    };

    input.addEventListener("input", () => { if (armed) disarm(); });
    input.addEventListener("blur", () => { if (armed) disarm(); });
    submit.addEventListener("click", () => { if (armed) disarm(); });

    /* Capture phase on the row so we run before the page's own listener on
       input, and can stop the first Enter before it submits. */
    row.addEventListener(
      "keydown",
      (event) => {
        if (event.target !== input || event.key !== "Enter") return;
        if (input.disabled || input.readOnly) return;
        if (event.isComposing) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        if (!input.value.trim()) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        if (!armed) {
          event.preventDefault();
          event.stopPropagation();
          armed = true;
          hint.classList.add("armed");
          hint.textContent = "Press Enter again to check.";
          return;
        }
        disarm();
      },
      true
    );
  });
}

export function enhanceQuizzes(root: ParentNode = document) {
  wrapCards(root);
  emptyPickers(root);
  addDontKnow(root);
  requireDoubleEnter(root);
  foldPickers(root);
  autoReceipts(root);
  autoParticles(root);
  diffAnswers(root);
  fitCards(root);
}

export type { Root };
