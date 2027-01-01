import "./index.css";
import { mountDashboard } from "./dashboard";
import { mountTabs } from "./dashboard-tabs";
import { wireExportMenus } from "./export-menu";
import { mount, ready } from "./mount";
import { enhanceProgress } from "./progress";
import { setUpQuiz, wireHolds, wireLengths } from "./quiz";
import { enhanceQuizzes, watchThrows } from "./quiz-auto";
import { mountScrollRail } from "./scroll-rail";
import { applySettings } from "./settings";
import { watchAnswerSounds } from "./sounds";
import { tidyMenus } from "./menu-advanced";
import { wireQuizGears } from "./quiz-prefs";
import { wireQuizTimers } from "./quiz-timer";
import { enhanceSelects } from "./select";
import { SiteNav } from "./site-nav";
import { mountGenericBanks, mountWordBank } from "./wordbank";

/* The site's React islands (Kokonut UI, shadcn/ui), mounted into the plain
   HTML pages. Every page loads assets/ui/ui.js and ui.css; each island looks
   for its own hook and does nothing where there is none, and every page
   still works without this bundle.

     .site-header .header-actions   the profile badge: account, notifications,
                                    appearance (islands/site-nav.tsx)
     <select>                       custom dropdowns (islands/select.tsx)
     [data-ui-tabs]                 Swipe Tabs (islands/dashboard-tabs.tsx)
     #dashTiles #dashHeatmap #dashNotice
                                    the home dashboard: Widget Grid, Activity
                                    Terrain; its notices go to the profile
                                    badge (islands/dashboard.tsx)
     #wordbank #wordbankGroups      the TOPIK I guide's workbook tabs + rails
     main [id$=Groups]              every other bank: tabs/rail, one section
                                    shown (islands/wordbank.tsx)
     the quiz markup                Throw Deck card, Hold Button, Cart Button,
                                    folded "What to test", Signature Pad (via
                                    handwriting-pad.js), answer diff, Receipt
                                    Printer, Particle Button (islands/quiz.tsx,
                                    islands/quiz-auto.tsx)
     progress bars                  Kokonut's step rail (islands/progress.tsx)
     .export-md + .export-sep       one Export dropdown (islands/export-menu.tsx)
     .exercise-menu                 an "Advanced" fold and a "This quiz" list
                                    of features (islands/menu-advanced.ts)
     .runtime-actions               a gear with every quiz setting, mid-run
                                    (islands/quiz-prefs.tsx)
     main[data-ui-scroll-index]     Scroll Index rail in place of the scroll bar (islands/scroll-rail.tsx)
     #manage-root                   manage-entries.html (islands/manage/)
     #settings-root                 settings.html (islands/settings-app.tsx)
     .feedback                      a sound on each right or wrong answer (islands/sounds.ts)

   The pages draw much of their markup from script (quizzes, results, Today's
   Tasks), so the markup-driven pieces run again on every DOM change, each
   skipping what it has already done. */

/* Toggles drawn as icons (shared-vocab/site-design.css) keep their words
   as a tooltip. */
function titleIcons() {
  document.querySelectorAll<HTMLElement>(".dash-toggle, .notes-toggle").forEach((el) => {
    const text = (el.textContent || "").trim();
    if (text && el.title !== text) el.title = text;
  });
}

function enhance() {
  titleIcons();
  /* First, so the pieces below find the menus' controls where they end up. */
  tidyMenus();
  wireQuizGears();
  wireQuizTimers();
  enhanceQuizzes();
  wireExportMenus();
  wireHolds();
  wireLengths();
  enhanceProgress(document);
  mountGenericBanks();
}

/* The settings that are classes on <html> (islands/settings.ts), before
   anything draws. */
applySettings();

ready(() => {
  const actions = document.querySelector<HTMLElement>(".site-header .header-actions");
  if (actions) {
    actions.replaceChildren();
    actions.dataset.uiNav = "";
    mount(actions, <SiteNav />);
  }
  document.querySelectorAll<HTMLElement>("[data-ui-tabs]").forEach(mountTabs);
  if (document.getElementById("dashboard")) mountDashboard();
  const manage = document.getElementById("manage-root");
  /* Only manage-entries.html needs this, so it is its own chunk. */
  if (manage) import("./manage/manage-app").then(({ ManageApp }) => mount(manage, <ManageApp />));
  const settings = document.getElementById("settings-root");
  if (settings) import("./settings-app").then(({ SettingsApp }) => mount(settings, <SettingsApp />));
  const taskSettings = document.getElementById("task-settings-root");
  if (taskSettings) import("./settings-app").then(({ TaskSettings }) => mount(taskSettings, <TaskSettings />));
  setUpQuiz();
  mountWordBank();
  enhance();
  watchThrows();
  watchAnswerSounds();
  mountScrollRail();
  enhanceSelects();

  let frame = 0;
  new MutationObserver((records) => {
    /* Changes inside the islands themselves don't need another pass. */
    if (records.every((r) => (r.target as Element).closest?.(".ui-root, .ui-portal, .ui-deck-flying"))) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(enhance);
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
});
