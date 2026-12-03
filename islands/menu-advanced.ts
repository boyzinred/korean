/* Every quiz menu (.exercise-menu), on every page:

     Advanced   the settings most runs leave alone (romanization, the retry
                switch, Export as .md, familiarity) fold into one disclosure,
                closed by default, just above the start buttons. The controls
                are moved, not copied, so each page's own script still finds
                them inside its menu and keeps doing the work.
                It also holds the site settings a quiz uses (three tries,
                animations and sound, quiz colors), as controls kept in step
                with settings.html and the running quiz's gear (islands/settings.ts).
     This quiz  the menu ends with a short list of what the quiz will do as
                it is set up, rebuilt on every change. It replaces the
                walkthrough prose the menus used to carry.

   Runs on every DOM change (islands/main.tsx), so both steps skip what they
   have already done, and the list is only written when its text changes. */

import { onSettings, QUIZ_COLORS, quizColorPair, readSettings, type Settings, writeSettings } from "./settings";

const ADVANCED = "ui-menu-advanced";
const FEATURES = "ui-menu-features";

/* A control's name: its own words, without the hints in <small> or the
   text of a <select> inside the label. */
function ownText(el: Element): string {
  let text = "";
  el.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) text += node.textContent;
    else if (node instanceof HTMLElement && ["SPAN", "STRONG", "EM", "B"].includes(node.tagName) && !node.classList.contains("sr-only")) {
      text += ownText(node);
    }
  });
  return text.replace(/\s+/g, " ").trim();
}

/* Hidden by the page (an option that doesn't apply, a picker for another
   field). The closed Advanced disclosure doesn't count: its settings still
   apply. */
function shown(el: Element, menu: Element): boolean {
  for (let node: Element | null = el; node && node !== menu; node = node.parentElement) {
    if (node instanceof HTMLElement && (node.hidden || node.classList.contains("hidden") || node.style.display === "none")) return false;
  }
  return true;
}

function isRomanization(input: HTMLInputElement) {
  return input.type === "checkbox" && (input.value === "ro" || input.value === "romanization");
}

function isFamiliarity(fieldset: Element) {
  const legend = fieldset.querySelector(":scope > legend")?.textContent || "";
  return /familiarity|words to ask about/i.test(legend)
    || Boolean(fieldset.querySelector('input.menu-star, input.drill-star, input[data-group$="-stars"]'));
}

function fieldset(legend: string) {
  const set = document.createElement("fieldset");
  set.className = "group-picker";
  const title = document.createElement("legend");
  title.textContent = legend;
  const grid = document.createElement("div");
  grid.className = "group-grid";
  set.append(title, grid);
  return { set, grid };
}

const REPEAT = 'input.menu-repeat, input[id^="menu-repeat"]';
let colorGroups = 0;

type SettingKey = "threeTries" | "quizAnimations" | "answerSounds";

function settingBox(key: SettingKey, label: string) {
  const wrap = document.createElement("label");
  wrap.className = "exercise-option";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.dataset.setting = key;
  const text = document.createElement("span");
  text.textContent = label;
  wrap.append(input, text);
  return wrap;
}

/* The menu's setting controls, set from the settings. A page's retry switch
   is told by a change event, so the page's own state follows. */
function syncSettings(menu: HTMLElement, settings: Settings = readSettings()) {
  menu.querySelectorAll<HTMLInputElement>("input[data-setting]").forEach((input) => {
    const key = input.dataset.setting as keyof Settings;
    const on = input.type === "radio" ? input.value === settings.quizColors : Boolean(settings[key]);
    if (input.checked !== on) input.checked = on;
  });
  menu.querySelectorAll<HTMLInputElement>(REPEAT).forEach((input) => {
    if (input.checked === settings.threeTries) return;
    input.checked = settings.threeTries;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
  menu.querySelectorAll<HTMLElement>(".ui-qc-swatch").forEach((swatch) => {
    const pair = swatch.dataset.preset === "custom"
      ? { bg: settings.quizBg, text: settings.quizText }
      : quizColorPair({ quizColors: swatch.dataset.preset || "theme", quizBg: "", quizText: "" });
    swatch.style.background = pair ? pair.bg : "";
    swatch.style.color = pair ? pair.text : "";
  });
}

/* A change to one of them is a change to the setting, everywhere. */
function settingChanged(event: Event) {
  const input = event.target as HTMLInputElement | null;
  if (!input || input.tagName !== "INPUT") return;
  const settings = readSettings();
  if (input.dataset.setting === "quizColors") {
    if (input.checked && settings.quizColors !== input.value) writeSettings({ quizColors: input.value });
  } else if (input.dataset.setting) {
    const key = input.dataset.setting as SettingKey;
    if (settings[key] !== input.checked) writeSettings({ [key]: input.checked });
  } else if (input.matches(REPEAT) && settings.threeTries !== input.checked) {
    writeSettings({ threeTries: input.checked });
  }
}

function buildAdvanced(menu: HTMLElement) {
  const details = document.createElement("details");
  details.className = ADVANCED;
  const summary = document.createElement("summary");
  summary.textContent = "Advanced";
  const body = document.createElement("div");
  body.className = `${ADVANCED}__body`;
  details.append(summary, body);

  /* Familiarity. */
  menu.querySelectorAll<HTMLElement>("fieldset.group-picker").forEach((set) => {
    if (set.closest(`.${ADVANCED}`) || !isFamiliarity(set)) return;
    body.append(set);
  });

  /* Romanization, from both sides, into one picker of its own. */
  const ro = Array.from(menu.querySelectorAll<HTMLInputElement>("input[type=checkbox]")).filter(
    (input) => isRomanization(input) && input.closest(".lang-picks, fieldset") && !input.closest(`.${ADVANCED}`),
  );
  if (ro.length) {
    const { set, grid } = fieldset("Romanization");
    set.dataset.uiRomanization = "";
    ro.forEach((input) => {
      const label = input.closest("label");
      if (!label) return;
      const legend = input.closest("fieldset")?.querySelector(":scope > legend")?.textContent || "";
      const span = label.querySelector("span");
      if (span && !span.children.length) span.textContent = /answer/i.test(legend) ? "In the answer" : "In the question";
      grid.append(label);
    });
    body.append(set);
  }

  /* Three tries: the page's retry switch, or, on a page whose quiz reads the
     setting itself (data-three-tries), one of ours. Either way it follows
     the threeTries setting. */
  const tries = fieldset("Three tries");
  tries.set.dataset.uiTries = "";
  menu.querySelectorAll<HTMLInputElement>(REPEAT).forEach((input) => {
    const label = input.closest("label");
    if (!label || label.closest(`.${ADVANCED}`)) return;
    const holder = label.parentElement;
    label.style.marginTop = "";
    tries.grid.append(label);
    if (holder && holder !== menu && !holder.children.length) holder.hidden = true;
  });
  if (!tries.grid.children.length && menu.hasAttribute("data-three-tries")) {
    tries.grid.append(settingBox("threeTries", "Three tries before the answer shows"));
  }
  if (tries.grid.children.length) body.append(tries.set);

  /* Animations and sound. */
  const motion = fieldset("Animations & sound");
  motion.set.dataset.uiSettings = "";
  motion.grid.append(settingBox("quizAnimations", "Animations"), settingBox("answerSounds", "Answer sounds"));
  body.append(motion.set);

  /* Quiz colors. */
  const colors = fieldset("Quiz colors");
  colors.set.dataset.uiSettings = "";
  colors.set.classList.add("ui-quiz-colors");
  const name = `ui-qc-${++colorGroups}`;
  QUIZ_COLORS.forEach((preset) => {
    const label = document.createElement("label");
    label.className = "exercise-option";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = name;
    input.value = preset.id;
    input.dataset.setting = "quizColors";
    const swatch = document.createElement("i");
    swatch.className = "ui-qc-swatch";
    swatch.setAttribute("aria-hidden", "true");
    swatch.textContent = "가";
    swatch.dataset.preset = preset.id;
    const text = document.createElement("span");
    text.textContent = preset.label;
    label.append(input, swatch, text);
    colors.grid.append(label);
  });
  const more = document.createElement("a");
  more.href = "./settings.html";
  more.className = "ui-qc-more";
  more.textContent = "Custom colors and a preview in Settings";
  colors.set.append(more);
  body.append(colors.set);

  /* Export as .md, with its separator and anything else that follows it in
     the start row. The export dropdown (islands/export-menu.tsx) looks for
     the separator beside the button, so they move as one row. */
  const exportButton = menu.querySelector<HTMLButtonElement>("button.export-md, button[data-export-menu]");
  if (exportButton && !exportButton.closest(`.${ADVANCED}`)) {
    const from = exportButton.parentElement as HTMLElement;
    const row = document.createElement("div");
    row.className = "exercise-menu-actions";
    row.dataset.uiExportRow = "";
    let first: Element = exportButton;
    if (first.previousElementSibling?.classList.contains("ui-export-menu")) first = first.previousElementSibling;
    const moving: Element[] = [];
    for (let node: Element | null = first; node; node = node.nextElementSibling) moving.push(node);
    row.append(...moving);
    /* Its own section. */
    const exp = fieldset("Export");
    exp.grid.replaceWith(row);
    body.append(exp.set);
    if (!from.children.length) from.hidden = true;
  }

  if (!body.children.length) return;
  const actions = menu.querySelector(":scope > .exercise-menu-actions");
  if (actions) actions.insertAdjacentElement("beforebegin", details);
  else menu.append(details);
}

/* ---- This quiz ------------------------------------------------------------ */

/* A dropdown's or number box's name: the label's own text ("Length"), or
   its first plain <span> ("Word limit"). Spans an island drew into the label
   (the Length control, a custom dropdown) carry the value, not the name. */
function controlName(label: Element): string {
  let text = "";
  label.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) text += node.textContent;
  });
  text = text.replace(/\s+/g, " ").trim();
  if (text) return text;
  const span = Array.from(label.children).find(
    (child) => child.tagName === "SPAN" && !Array.from(child.classList).some((name) => name.startsWith("ui-")),
  );
  return span ? ownText(span) : "";
}

function optionName(select: HTMLSelectElement) {
  const text = select.selectedOptions[0]?.textContent || "";
  /* "Regular — a fixed number of times" reads as "Regular". */
  return text.split(/\s+[—–-]\s+/)[0].replace(/\s+/g, " ").trim();
}

function boxNames(inputs: HTMLInputElement[]) {
  return inputs.map((input) => ownText(input.closest("label") || input)).filter(Boolean);
}

function features(menu: HTMLElement): string[] {
  const lines: string[] = [];

  /* "Group by" buttons; a menu with one row per bank (progress-review.html)
     gets one line. */
  const modeLines = new Map<string, string[]>();
  menu.querySelectorAll<HTMLElement>(".ref-modes").forEach((modes) => {
    if (!shown(modes, menu)) return;
    const active = modes.querySelector<HTMLElement>(".mode-btn.active, [aria-pressed=true]");
    const value = active?.textContent?.trim();
    if (!value) return;
    const label = modes.querySelector(".ref-modes__label")?.textContent?.trim() || "";
    const values = modeLines.get(label) || [];
    if (!values.includes(value)) values.push(value);
    modeLines.set(label, values);
  });
  modeLines.forEach((values, label) => lines.push(label ? `${label}: ${values.join(", ")}` : values.join(", ")));

  /* Pickers: what to test, question and answer sides, familiarity,
     romanization. */
  menu.querySelectorAll<HTMLElement>("fieldset.group-picker").forEach((set) => {
    if (!shown(set, menu)) return;
    const legend = set.querySelector(":scope > legend")?.textContent?.replace(/\s+/g, " ").trim() || "";
    const boxes = Array.from(set.querySelectorAll<HTMLInputElement>("input[type=checkbox], input[type=radio]")).filter((input) => shown(input, menu));
    if (!boxes.length || !legend) return;
    const ticked = boxes.filter((input) => input.checked && !input.disabled);
    const big = boxes.length > 4 || Boolean(set.querySelector(".group-actions"));
    if (set.hasAttribute("data-ui-tries")) {
      lines.push(ticked.length ? "Three tries before the answer shows" : "One try: a miss shows the answer");
    } else if (set.hasAttribute("data-ui-settings")) {
      const radio = set.querySelector<HTMLInputElement>("input[type=radio]:checked");
      if (radio) lines.push(`${legend}: ${ownText(radio.closest("label") as Element)}`);
      else lines.push(ticked.length ? boxNames(ticked).join(", ") : `${legend}: off`);
    } else if (set.hasAttribute("data-ui-romanization")) {
      lines.push(ticked.length ? `Romanization ${boxNames(ticked).join(" and ").toLowerCase()}` : "No romanization");
    } else if (isFamiliarity(set)) {
      lines.push(ticked.length === boxes.length ? `${legend}: every star level` : ticked.length ? `${legend}: ${boxNames(ticked).join(", ")}` : `${legend}: none ticked`);
    } else if (big) {
      const names = boxNames(ticked);
      lines.push(
        !ticked.length
          ? `${legend}: none ticked`
          : ticked.length === boxes.length
            ? `${legend}: all ${boxes.length}`
            : ticked.length <= 3
              ? `${legend}: ${names.join(", ")}`
              : `${legend}: ${ticked.length} of ${boxes.length}`,
      );
    } else {
      lines.push(ticked.length ? `${legend}: ${boxNames(ticked).join(", ")}` : `${legend}: none ticked`);
    }
  });

  /* Dropdowns and number boxes (repetition algorithm, length, timer). */
  menu.querySelectorAll<HTMLElement>("select, input[type=number]").forEach((control) => {
    if (control.closest("fieldset.group-picker, [data-ui-export-row], .exercise-menu-actions, .group-actions")) return;
    if (!shown(control, menu) || (control as HTMLInputElement).disabled) return;
    const label = control.closest("label");
    const name = label ? controlName(label) : "";
    if (control instanceof HTMLSelectElement) {
      const value = optionName(control);
      if (value) lines.push(name ? `${name}: ${value}` : value);
    } else {
      const value = (control as HTMLInputElement).value;
      if (value && Number(value) !== 0) lines.push(name ? `${name}: ${value}` : value);
    }
  });

  /* Switches on their own (retry, timed). */
  menu.querySelectorAll<HTMLInputElement>("label.exercise-option > input[type=checkbox]").forEach((input) => {
    if (input.closest("fieldset") || !shown(input, menu)) return;
    if (input.checked && !input.disabled) {
      const name = ownText(input.closest("label") as Element);
      if (name) lines.push(name);
    }
  });

  return lines;
}

/* The romanization picker hides with the question and answer pickers it
   came from (a page hides them for a field that fixes both sides), and when
   the page hides each of its boxes. */
function syncRomanization(menu: HTMLElement) {
  const set = menu.querySelector<HTMLElement>("[data-ui-romanization]");
  if (!set) return;
  const picks = menu.querySelector<HTMLElement>(".lang-picks");
  const labels = Array.from(set.querySelectorAll<HTMLElement>("label"));
  const hide = Boolean(picks?.hidden) || labels.every((label) => label.hidden);
  if (set.hidden !== hide) set.hidden = hide;
}

function paintFeatures(menu: HTMLElement) {
  syncRomanization(menu);
  let box = menu.querySelector<HTMLElement>(`:scope > .${FEATURES}`);
  if (!box) {
    box = document.createElement("div");
    box.className = FEATURES;
    box.innerHTML = '<span class="ui-menu-features__label">This quiz</span><ul></ul>';
    menu.append(box);
  }
  const list = box.querySelector("ul") as HTMLUListElement;
  const lines = features(menu);
  const html = lines.map((line) => `<li>${line.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] as string)}</li>`).join("");
  if (list.innerHTML !== html) list.innerHTML = html;
  box.hidden = !lines.length;
  /* Kept last: a page that appends to its menu later doesn't push it up. */
  if (box !== menu.lastElementChild) menu.append(box);
}

/* ---- Start quiz ------------------------------------------------------------ */
/* A menu with more than one way to take the test (typed, handwriting,
   speaking) gets a "Test type" choice and one Start quiz button. The page's
   own start buttons stay in the page, hidden, and Start quiz clicks the one
   picked, so each page's checks and start-up run as before. A menu with one
   start button keeps it, in the Start quiz colour. */

const MODE_KEY = "korean.quizStartMode";
const MODES: { id: string; label: string; find: string }[] = [
  { id: "typed", label: "Typed", find: '[data-mode="typed"], button[data-start], .begin:not(.begin-handwriting):not(.begin-speaking):not([data-mode])' },
  { id: "handwriting", label: "Handwriting", find: '[data-mode="handwriting"], .begin-handwriting, [data-start-handwriting]' },
  { id: "speaking", label: "Speaking", find: '[data-mode="speaking"], .begin-speaking, [data-start-speaking]' },
];

function savedMode() {
  try {
    return localStorage.getItem(MODE_KEY) || "typed";
  } catch {
    return "typed";
  }
}

function buildStart(menu: HTMLElement) {
  const row = menu.querySelector<HTMLElement>(":scope > .exercise-menu-actions");
  if (!row) return;
  const found = MODES.map((mode) => ({ ...mode, button: row.querySelector<HTMLButtonElement>(mode.find) })).filter(
    (mode): mode is typeof mode & { button: HTMLButtonElement } => Boolean(mode.button),
  );
  if (found.length < 2) {
    const only = row.querySelector<HTMLButtonElement>('.begin, button[data-start], button[data-drill-start], button[data-mode]');
    only?.classList.add("ui-start-quiz");
    return;
  }

  const modes = document.createElement("div");
  modes.className = "ref-modes ui-start-modes";
  modes.setAttribute("role", "group");
  modes.setAttribute("aria-label", "Test type");
  modes.innerHTML = '<span class="ref-modes__label">Test type</span>';
  let current = found.some((mode) => mode.id === savedMode()) ? savedMode() : found[0].id;
  const start = document.createElement("button");
  start.type = "button";
  start.className = "btn ui-start-quiz";
  start.textContent = "Start quiz";

  const sourceOf = () => (found.find((mode) => mode.id === current) ?? found[0]).button;
  const sync = () => {
    const disabled = sourceOf().disabled;
    if (start.disabled !== disabled) start.disabled = disabled;
  };
  const paint = () => {
    modes.querySelectorAll<HTMLButtonElement>("[data-start-mode]").forEach((button) => {
      const on = button.dataset.startMode === current;
      button.classList.toggle("active", on);
      button.setAttribute("aria-pressed", String(on));
    });
    sync();
  };
  found.forEach((mode) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mode-btn";
    button.dataset.startMode = mode.id;
    button.textContent = mode.label;
    button.addEventListener("click", () => {
      current = mode.id;
      try {
        localStorage.setItem(MODE_KEY, current);
      } catch {}
      paint();
      menu.dispatchEvent(new Event("change", { bubbles: true }));
    });
    modes.append(button);
    mode.button.classList.add("ui-start-source");
    mode.button.tabIndex = -1;
    mode.button.setAttribute("aria-hidden", "true");
    /* The quiz islands and the page turn these on and off (nothing picked
       yet, a test that needs another script); Start quiz follows. */
    new MutationObserver(sync).observe(mode.button, { attributes: true, attributeFilter: ["disabled"] });
  });
  start.addEventListener("click", () => sourceOf().click());
  row.prepend(start);
  row.insertAdjacentElement("beforebegin", modes);
  paint();
}

let settingsWired = false;

export function tidyMenus(root: ParentNode = document) {
  if (!settingsWired) {
    settingsWired = true;
    onSettings((settings) => {
      document.querySelectorAll<HTMLElement>(".exercise-menu[data-ui-tidy]").forEach((menu) => {
        syncSettings(menu, settings);
        paintFeatures(menu);
      });
    });
  }
  root.querySelectorAll<HTMLElement>(".exercise-menu").forEach((menu) => {
    if (!menu.dataset.uiTidy) {
      menu.dataset.uiTidy = "1";
      buildAdvanced(menu);
      buildStart(menu);
      syncSettings(menu);
      menu.addEventListener("change", settingChanged);
      let frame = 0;
      const again = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => paintFeatures(menu));
      };
      menu.addEventListener("change", again);
      menu.addEventListener("input", again);
      /* Select all / none and the Group by buttons tick boxes from script. */
      menu.addEventListener("click", () => window.setTimeout(again, 0));
    }
    paintFeatures(menu);
  });
}
