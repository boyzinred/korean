import "./index.css";
import { mountDashboard } from "./dashboard";
import { mountTabs } from "./dashboard-tabs";
import { mount, ready } from "./mount";
import { watchPopouts } from "./popout-progress";
import { setUpQuiz } from "./quiz";
import { mountScrollRail } from "./scroll-rail";
import { mountWordBank } from "./wordbank";
import { enhanceSelects } from "./select";
import { SiteNav } from "./site-nav";

/* The site's React islands (Kokonut UI, shadcn/ui), mounted into the plain
   HTML pages. Every page loads assets/ui/ui.js and ui.css; each island looks
   for its own hook and does nothing where there is none, and every page
   still works without this bundle.

     .site-header .header-actions   the profile badge (islands/site-nav.tsx)
     <select>                       custom dropdowns (islands/select.tsx)
     [data-ui-tabs]                 Swipe Tabs (islands/dashboard-tabs.tsx)
     #dashTiles #dashHeatmap #dashNotice
                                    the home dashboard: Widget Grid, Activity
                                    Terrain, Notification Stack (islands/dashboard.tsx)
     .is-popout .progress           the Liquid Slider glass (islands/popout-progress.tsx)
     #wordbank #wordbankGroups      workbook tabs + Momentum Rails, one section shown (islands/wordbank.tsx)
     [data-ui-deck] .end-early select.menu-passes, window.KoreanUI
                                    the quizzes: Throw Deck, Hold Button, Cart
                                    Button, Signature Pad, Receipt Printer,
                                    Particle Button (islands/quiz.tsx)
     main[data-ui-scroll-index]     Scroll Index rail in place of the scroll bar (islands/scroll-rail.tsx)
     #manage-root                   manage-entries.html (islands/manage/) */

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
  setUpQuiz();
  mountWordBank();
  mountScrollRail();
  enhanceSelects();
  watchPopouts();
});
