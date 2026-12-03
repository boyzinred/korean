# Agent notes

## Kokonut UI

This project installs components from Kokonut UI, a shadcn/ui registry.
The registry is set in components.json as "@kokonutui".

- Before building an animated or interactive component from scratch, check
  Kokonut UI: https://kokonutui.com/llms.txt lists every component with a
  one-line description.
- Install with the shadcn CLI, never by pasting code:
  npx shadcn@latest add @kokonutui/<name>
  It writes components/kokonutui/<name>.tsx and installs its dependencies.
- Installed components are project code. Edit them in place rather than
  wrapping them.
- Any docs page is available as Markdown, with the full source, by adding
  .md to its URL, e.g. https://kokonutui.com/docs/buttons/particle-button.md

### How it fits this site

The site is plain HTML pages with no build step of their own. The React
components are **islands**: `islands/main.tsx` mounts them into the pages, and
`npm run build` bundles everything into `assets/ui/ui.js` and `ui.css`, which
every page loads (the Pages workflow builds it on each push; `assets/ui/` is
not committed). Each page still works without the bundle.

After `shadcn add`, a component needs three things before it fits:

1. **Colours.** Replace hard-coded `zinc-*` / `white` / `dark:` pairs with
   the theme tokens in `islands/index.css` (`bg-background`, `text-foreground`,
   `text-muted-foreground`, `bg-muted`, `border-border`, `bg-ink`, `bg-fill`,
   `text-on-fill`, `bg-warn` …). They follow the picked theme and its light or
   dark mode (`shared-vocab/site-theme.js`).
2. **`block`.** The pages use `.block` for their own sections, so Tailwind
   doesn't generate it; write `d-block`. `container` is excluded the same way.
3. **Imports.** Use `import { cn } from "@/lib/utils"`. The CLI sometimes
   writes `from "cn"` and installs an unrelated npm package by that name.

Keep `package.json` without `"type": "module"`: the `shared-vocab/*.js`
scripts and their tests are CommonJS.

### Shared design layer

`shared-vocab/site-design.css` is linked last in every page's `<head>`, after
the page's own `<style>`, so it wins at equal specificity. Site-wide looks
(button radius, collapse icons, word lists, quiz cards and menus, the answer
diff, the nav pair) live there rather than in each page. The islands that
read the pages' shared markup (quiz card, results, progress, banks) run on
every DOM change from `islands/main.tsx`; they must stay idempotent.

## Grammar Practice (Today's Tasks)

- `shared-vocab/grammar-drill.js` is the task's model. It has no DOM and no storage, and is tested by `shared-vocab/test-grammar-drill.js`. It covers four things:
  - **Material:** every example and written exercise of each Complete Guide workbook unit, in the book's order. Vocabulary and grammar examples are typed English → 한국어, dialogues are typed fill-in-the-blank, and exercises A–G keep their own type (pick from the bank, ①–④, or typed). The grammar page's `DATA` supplies the grammar points and C–G, and the vocabulary page's `GUIDE_WORDS` supplies the examples. `shared-vocab/topik-i-guide-ab.js` holds A and B, which only the PDFs had. The listening pages (H–J, dictation) need audio, so they are left out.
  - **Schedule:** two units a day until the practice reaches the vocabulary's unit, then one a day. Task ids look like `p<k>:d<vocab day>:<from>-<to>`. The old template tasks (`g<k>:grammar:…`) are no longer read.
  - **Dialogue gaps:** `DIALOGUE_GAPS` hand-sets the blank where the title markers can't find the grammar.
  - **Session pick:** `pickSession` asks 30 of the task's questions, each exercise type its share (largest remainders), the least practised first, kept in workbook order. E questions answered in English are dropped: Grammar Practice is answered only in 한국어.
  - **Progressive feedback:** `check` compares typed answers word by word, ignoring punctuation. A spacing-only slip is its own verdict and costs no try. A reorder Korean allows (phrases moved, each clause's verb kept last, see `reorderOk`) is right. Otherwise `diagnose` names the mistake (tense, particle, ending, a letter, missing, extra, order). `hintText` gives hint 1 (what's wrong) and hint 2 (plus the answer's shape), and `choiceHints` does the same for ①–④ and bank questions without naming the answer. A question has `TRIES` (3) tries; it retires when right within `KEEP_WITHIN` (2), otherwise it comes back later.
- `grammar-quiz.html` runs the quiz. A run (`v: 3`) keeps only question ids and the try state of the question on show (`cur`), and the questions are rebuilt from the pages. Each counted try is logged to the study log as exercise `grammar`. `index.html` adds the row to Today's Tasks (`grammarTask` / `grammarRow`).
- **Breakdown:** every finished question ends with `shared-vocab/grammar-breakdown.js`'s breakdown of its answer: the question's grammar point and any other patterns and endings, each word taken apart (noun + particles; verb = dictionary form + ending, with how they join and any irregular), and the word order with each phrase's role. It recognises words by generating every form of every known verb with `korean-grammar.js` (the workbook vocabulary plus the TOPIK I word bank, `topik-vocab-topik-i.js`, for everyday words), and is tested by `shared-vocab/test-grammar-breakdown.js`. Questions show only what to do; the unit, exercise and key word go in the breakdown. The feedback has `data-no-diff`, so `islands/quiz-auto.tsx` adds no letter diff there.
- Progress lives in its own plan store, `korean.studyPlan:<GrammarDrill.STORE>:v1` (`topik-i-guide-grammar-r3`, a fresh start on 2026-12-03; the earlier `topik-i-guide-grammar` store is no longer read), so cloud-sync carries it. Saves count `n` up from the stored record, because the sync keeps the copy with the higher `n`: an older copy must never beat a new run. Answers still log under the page id `topik-i-guide-grammar`. Task records are `t:…`, each grammar point's record is `w:<point id>` and each question's is `w:<question id>` (its last try count feeds the next pick and the dashboard).
- **Dashboard:** `index.html` counts the `grammar` exercise like Today's Tasks' quizzes, and adds a "Grammar points strong" tile and a Grammar tab (`grammarStats` / `paintGrammar`) read from the grammar plan store.
- **Move on:** once every task of a study day is done, Today's Tasks offers the next study day at once. `StudyPlan.moveOn` marks the day's first task record `movedOn`. `GrammarDrill.today` then follows the new vocabulary day.
- Today's Tasks warns (on the card and as a notice) when `GrammarDrill.RUNNING_LOW` or fewer new units are left.

## Quizzes fit the screen

`fitCards` in `islands/quiz-auto.tsx` keeps each quiz card (prompt, answer, feedback and Next) on one screen. It sets `data-ui-fit` 1–3 to tighten the card step by step (styles in `shared-vocab/site-design.css`). It sets `data-ui-answered` to drop the spent Check and I don't know buttons. Then it scrolls the card back into view. It writes data attributes only, because `main.tsx`'s MutationObserver watches `class`.

## Quiz menus: Advanced and Start quiz

`islands/menu-advanced.ts` (`tidyMenus`, run first in `main.tsx`'s `enhance`) reshapes every `.exercise-menu` on every page:

- **Advanced:** a `<details class="ui-menu-advanced">`, closed by default, just above the start buttons. It takes the familiarity picker, the romanization boxes (from both sides, relabelled "In the question" / "In the answer"), the retry switch and Export. The controls are moved, not copied, so each page's script still finds them inside its menu.
- **No prose:** don't add explanatory paragraphs to a menu. The pages' script-written `.mode-note` / `.field-note` are hidden by `site-design.css`. (A "This quiz" summary list was tried and dropped at the user's request.)
- **Export** is laid out in its own section of Advanced, not as a dropdown: the separator as a row of `.mode-btn` choices that set the page's hidden `select.export-sep`, any other export `<select>` with a visible label, then the page's Export button at the end. `islands/export-menu.tsx` skips buttons inside Advanced.
- The pick hint in `islands/quiz-auto.tsx` goes before the menu's own start row (`:scope > .exercise-menu-actions`).

- **Start quiz:** where a menu has more than one way to take the test (typed, handwriting, speaking), `buildStart` adds a "Test type" choice (remembered in `korean.quizStartMode`) and one `.ui-start-quiz` button that clicks the page's own start button for that type. Those buttons stay in the page, hidden (`.ui-start-source`), and Start quiz copies their `disabled` (the page's own reasons only). A menu with one start button keeps it, with the `.ui-start-quiz` colour: the theme's accent made vivid (`oklch(from var(--accent) …)`).
- **Settings in Advanced:** each menu's Advanced also has Three tries (the page's retry switch, or one of ours on a menu marked `data-three-tries`), Animations & sound, Quiz colors and Export (its own section). They are kept in step with `korean.settings` (`islands/settings.ts`: `threeTries`, `quizAnimations`, `answerSounds`, `quizColors`) both ways, so settings.html, every menu and the running quiz's gear agree.
- **Gear:** `islands/quiz-prefs.tsx` puts a gear at the start of every `.runtime-actions` row, opening every quiz setting mid-run. The vocabulary pages read the retry switch live in `lockVocabQuestion`, and `grammar-quiz.html` reads `threeTries` in `tries()`, so a change applies from the next answer.
- **Three tries / I don't know:** three tries are off by default (a miss shows the answer). On the vocabulary pages an empty typed answer, which is what I don't know sends, shows the answer at once even with three tries on.
- **Quiz colors:** `html[data-quiz-colors]` with `--qc-bg` / `--qc-text` re-points the surface tokens inside `.exercise`, `.quiz-card` and a quiz section's menu (`site-design.css`).
- **What to test** starts open with its outline headings folded, and `gateStarts` (`quiz-auto.tsx`) sets `data-ui-must-pick` on it, a soft primary tint, until something in it is ticked. Start buttons are not disabled for that: they get `data-ui-gated`, and a capture-phase click listener sends a press to `pointToPicker` (`menu-advanced.ts`), which scrolls to What to test, focuses it and makes its tint blink (`.ui-blink`).
- **Sounds:** `islands/sounds.ts` has `RIGHT_SOUNDS` and `WRONG_SOUNDS`; the picks are the `rightSound` / `wrongSound` settings, chosen in Settings and the gear (`SoundChoice` in `quiz-prefs.tsx`).

The vocabulary test is its own `<details class="section" id="vocabTest">` after the word bank on each page. Its header holds only the score ("Not started", then the run's stats).

## Caching

`shared-vocab/site-design.css` is linked with `?v=`: bump it on every page when it changes. `assets/ui/ui.js` and `ui.css` get `?v=<commit>` from the Pages workflow's "Assemble the site" step, and the lazily loaded chunks (Settings, Manage entries) carry a content hash in their names (`vite.config.mts` `chunkFileNames`), so a deploy never leaves a browser on old code.

## Word bank rails

`islands/wordbank.tsx` draws each bank's sections with `components/section-rail.tsx`, the site's own rail (Kokonut's Momentum Rail was dropped: its drag and spring handling swallowed clicks). It is a native scrolling list of plain buttons with arrow buttons, so a click picks a card at once. Cards show the title, then the word count, then any subtitle (the part after " · "). Picking a card shows that section and jumps to it.
