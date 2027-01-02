/* Every quiz menu (.exercise-menu), on every page:

     Advanced   the settings most runs leave alone (romanization, the retry
                switch, Export as .md, familiarity) fold into one disclosure,
                closed by default, just above the start buttons. The controls
                are moved, not copied, so each page's own script still finds
                them inside its menu and keeps doing the work.
                It also holds the site settings a quiz uses (three tries,
                animations and sound, quiz colors), as controls kept in step
                with settings.html and the running quiz's gear (islands/settings.ts).
     Start quiz one button for the menu's start buttons, with a Test type
                choice where there are several (typed, handwriting, speaking).

   Runs on every DOM change (islands/main.tsx), so both steps skip what they
   have already done, and the list is only written when its text changes. */

import { onSettings, QUIZ_COLORS, quizColorPair, readSettings, type Settings, writeSettings } from "./settings";

const ADVANCED = "ui-menu-advanced";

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

/* The separator between question and answer, as buttons that set the
   page's <select>. */
function separatorChoice(select: HTMLSelectElement) {
  const row = document.createElement("div");
  row.className = "ref-modes ui-export__sep";
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "Separator between question and answer");
  row.innerHTML = '<span class="ref-modes__label">Separator</span>';
  const paint = () =>
    row.querySelectorAll<HTMLButtonElement>("[data-sep]").forEach((button) => {
      const on = button.dataset.sep === select.value;
      button.classList.toggle("active", on);
      button.setAttribute("aria-pressed", String(on));
    });
  Array.from(select.options).forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mode-btn";
    button.dataset.sep = option.value;
    const mark = (option.textContent || option.value).replace(/^Separator:\s*/i, "").trim();
    button.textContent = mark;
    button.title = option.value;
    button.addEventListener("click", () => {
      select.value = option.value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      paint();
    });
    row.append(button);
  });
  select.addEventListener("change", paint);
  paint();
  return row;
}

function buildAdvanced(menu: HTMLElement) {
  const details = document.createElement("details");
  details.className = ADVANCED;
  const summary = document.createElement("summary");
  summary.textContent = "Advanced";
  const body = document.createElement("div");
  body.className = `${ADVANCED}__body`;
  details.append(summary, body);

  /* Familiarity first, then any extra menu picker marked for Advanced. */
  menu.querySelectorAll<HTMLElement>("fieldset.group-picker").forEach((set) => {
    if (set.closest(`.${ADVANCED}`) || !isFamiliarity(set)) return;
    body.append(set);
  });
  menu.querySelectorAll<HTMLElement>("fieldset.group-picker[data-ui-advanced]").forEach((set) => {
    if (set.closest(`.${ADVANCED}`)) return;
    body.append(set);
  });

  /* Repetition algorithm and Length: moved out of the main grid into Advanced
     so the top of the menu keeps only the everyday choices. */
  const moveGridSelect = (selector: string, legend: string, cls: string) => {
    menu.querySelectorAll<HTMLSelectElement>(selector).forEach((select) => {
      const label = select.closest("label");
      if (!label || label.closest(`.${ADVANCED}`)) return;
      const holder = label.parentElement;
      const box = fieldset(legend);
      box.set.classList.add(cls);
      const titleNode = Array.from(label.childNodes).find((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
      if (titleNode) {
        const sr = document.createElement("span");
        sr.className = "sr-only";
        sr.textContent = titleNode.textContent?.trim() || legend;
        titleNode.replaceWith(sr);
      }
      box.grid.replaceWith(label);
      body.append(box.set);
      if (holder && holder !== menu && !holder.children.length) holder.hidden = true;
    });
  };
  moveGridSelect('select.menu-run, select[id^="menu-mode-"]', "Repetition algorithm", "ui-repetition");
  const shuffle = menu.querySelector<HTMLInputElement>("input.menu-shuffle")?.closest("label");
  if (shuffle) {
    const grid = document.createElement("div");
    grid.className = "group-grid";
    grid.append(shuffle);
    body.querySelector(".ui-repetition")?.append(grid);
  }
  moveGridSelect('select.menu-order, select[id^="menu-order-"]', "Order of words", "ui-word-order");
  moveGridSelect('select.menu-passes, select.menu-length[data-ui-advanced], select[id^="menu-multiplier-"]', "Length", "ui-length-field");

  /* Romanization, from both sides, into one picker of its own. */
  const ro = Array.from(menu.querySelectorAll<HTMLInputElement>("input[type=checkbox]")).filter(
    (input) => isRomanization(input) && input.closest(".lang-picks, fieldset") && !input.closest(`.${ADVANCED}`),
  );
  let roSet: HTMLFieldSetElement | null = null;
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
    roSet = set;
  }

  /* Questions in / Answers in (.lang-picks): moved into Advanced right before
     Romanization so every vocab test keeps only What to test + Start quiz on top. */
  menu.querySelectorAll<HTMLElement>(":scope > .lang-picks").forEach((picks) => {
    if (!picks.closest(`.${ADVANCED}`)) body.append(picks);
  });
  if (roSet) body.append(roSet);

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

  /* Export, laid out in its own section: the separator as a row of choices
     (the page's own <select> stays, hidden, and is set from them), any other
     export option as a labelled dropdown, then the page's Export button. */
  const exportButton = menu.querySelector<HTMLButtonElement>("button.export-md, button[data-export-menu]");
  if (exportButton && !exportButton.closest(`.${ADVANCED}`)) {
    const from = exportButton.parentElement as HTMLElement;
    const moving: Element[] = [];
    for (let node: Element | null = exportButton; node; node = node.nextElementSibling) moving.push(node);
    const exp = fieldset("Export");
    exp.set.classList.add("ui-export");
    const options = document.createElement("div");
    options.className = "ui-export__options";
    exp.grid.replaceWith(options);
    moving.forEach((node) => {
      if (node instanceof HTMLSelectElement && node.classList.contains("export-sep")) {
        node.hidden = true;
        node.setAttribute("data-ui-native", "");
        options.append(node, separatorChoice(node));
      } else if (node instanceof HTMLSelectElement) {
        const label = from.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(node.id)}"]`) ?? moving.find((n): n is HTMLLabelElement => n instanceof HTMLLabelElement && n.htmlFor === node.id);
        const wrap = document.createElement("label");
        wrap.className = "ui-export__field";
        wrap.textContent = label?.textContent?.trim() || "Export";
        label?.remove();
        wrap.append(node);
        options.append(wrap);
      } else if (node instanceof HTMLLabelElement) {
        node.remove();
      }
    });
    const go = document.createElement("div");
    go.className = "ui-export__go";
    exportButton.classList.remove("secondary");
    go.append(exportButton);
    exp.set.append(go);
    body.append(exp.set);
    if (!from.children.length) from.hidden = true;
  }

  if (!body.children.length) return;
  const actions = menu.querySelector(":scope > .exercise-menu-actions");
  if (actions) actions.insertAdjacentElement("beforebegin", details);
  else menu.append(details);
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

/* Order of words applies only to Regular and Ordered repetition. */
function syncWordOrder(menu: HTMLElement) {
  const set = menu.querySelector<HTMLElement>(".ui-word-order");
  const run = menu.querySelector<HTMLSelectElement>('select.menu-run, select[id^="menu-mode-"]');
  const shuffle = menu.querySelector<HTMLInputElement>("input.menu-shuffle");
  if (shuffle && run) {
    const label = shuffle.closest(".group-grid") as HTMLElement | null;
    if (label && label.hidden !== (run.value !== "regular")) label.hidden = run.value !== "regular";
  }
  if (!set) return;
  const hide = Boolean(run && (run.value === "spaced" || (run.value === "regular" && shuffle?.checked)));
  if (set.hidden !== hide) set.hidden = hide;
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

/* Start pressed with nothing picked: bring What to test into view, open
   it, put the focus there, and make its highlight blink. */
export function pointToPicker(menu: HTMLElement) {
  const picker = menu.querySelector<HTMLElement>("fieldset[data-ui-must-pick]");
  if (!picker) return false;
  if (picker.dataset.open === "false") picker.querySelector<HTMLElement>(".ui-picker-head")?.click();
  picker.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  const first = picker.querySelector<HTMLElement>("input[type=checkbox]:not(:disabled), .ui-picker-head, button");
  first?.focus({ preventScroll: true });
  picker.classList.remove("ui-blink");
  void picker.offsetWidth;
  picker.classList.add("ui-blink");
  window.setTimeout(() => picker.classList.remove("ui-blink"), 2000);
  return true;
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
  /* Off only when the page turns its start off. With nothing picked yet it
     is marked data-ui-gated (quiz-auto.tsx gateStarts) and points there. */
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
  const advBody = menu.querySelector<HTMLElement>(`.${ADVANCED}__body`);
  if (advBody) advBody.prepend(modes);
  else row.insertAdjacentElement("beforebegin", modes);
  paint();
}

/* Keep English and Korean on the same row across Questions in and
   Answers in, and normalize their legends. */
function alignLangPicks(menu: HTMLElement) {
  const rank = (value: string) => {
    if (value === "en" || value === "english") return 0;
    if (value === "ko" || value === "korean") return 1;
    return 2;
  };
  menu.querySelectorAll<HTMLElement>(".lang-picks fieldset").forEach((set) => {
    const legend = set.querySelector<HTMLElement>(":scope > legend");
    if (legend) {
      const text = (legend.textContent || "").trim();
      if (/^question shows$/i.test(text)) legend.textContent = "Questions in";
      else if (/^answer in$/i.test(text)) legend.textContent = "Answers in";
    }
    const grid = set.querySelector<HTMLElement>(".group-grid");
    if (!grid) return;
    const labels = Array.from(grid.querySelectorAll<HTMLLabelElement>(":scope > label.exercise-option"));
    if (labels.length < 2) return;
    const ordered = labels.slice().sort((a, b) => {
      const va = a.querySelector<HTMLInputElement>("input")?.value || "";
      const vb = b.querySelector<HTMLInputElement>("input")?.value || "";
      return rank(va) - rank(vb);
    });
    if (ordered.some((label, i) => label !== labels[i])) {
      ordered.forEach((label) => grid.append(label));
    }
  });
}

let settingsWired = false;

export function tidyMenus(root: ParentNode = document) {
  if (!settingsWired) {
    settingsWired = true;
    onSettings((settings) => {
      document.querySelectorAll<HTMLElement>(".exercise-menu[data-ui-tidy]").forEach((menu) => {
        syncSettings(menu, settings);
      });
    });
  }
  root.querySelectorAll<HTMLElement>(".exercise-menu").forEach((menu) => {
    if (!menu.dataset.uiTidy) {
      menu.dataset.uiTidy = "1";
      alignLangPicks(menu);
      buildAdvanced(menu);
      buildStart(menu);
      syncSettings(menu);
      menu.addEventListener("change", settingChanged);
      let frame = 0;
      const again = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          syncRomanization(menu);
          syncWordOrder(menu);
        });
      };
      menu.addEventListener("change", again);
      menu.addEventListener("click", () => window.setTimeout(again, 0));
    }
    syncRomanization(menu);
    syncWordOrder(menu);
  });
}
