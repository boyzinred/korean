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
    const leaves = inner.classList.contains("outline-leaves");
    node.dataset.uiFold = leaves ? "closed" : "open";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ui-group-toggle";
    button.setAttribute("aria-expanded", String(!leaves));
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
    if (fieldset.dataset.uiPicker || !fieldset.querySelector(".group-actions")) return;
    fieldset.dataset.uiPicker = "1";
    fieldset.classList.add("ui-picker");
    fieldset.dataset.open = "false";
    const legend = fieldset.querySelector(":scope > legend");
    const head = document.createElement("button");
    head.type = "button";
    head.className = "ui-picker-head";
    head.setAttribute("aria-expanded", "false");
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
    if (feedback.querySelector(".ui-diff") || !missed(feedback)) return;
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

export function enhanceQuizzes(root: ParentNode = document) {
  wrapCards(root);
  foldPickers(root);
  autoReceipts(root);
  autoParticles(root);
  diffAnswers(root);
}

export type { Root };
