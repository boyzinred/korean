import "./index.css";
import { mountTabs } from "./dashboard-tabs";
import { mount, ready } from "./mount";
import { watchPopouts } from "./popout-progress";
import { enhanceSelects } from "./select";
import { SiteNav } from "./site-nav";

/* The site's React islands (Kokonut UI, shadcn/ui), mounted into the plain
   HTML pages. Every page loads assets/ui/ui.js and ui.css; each island looks
   for its own hook and does nothing where there is none, and every page
   still works without this bundle.

     .site-header .header-actions   the nav bar (islands/site-nav.tsx)
     <select>                       custom dropdowns (islands/select.tsx)
     [data-ui-tabs]                 Swipe Tabs (islands/dashboard-tabs.tsx)
     .is-popout .progress           the Liquid Slider glass (islands/popout-progress.tsx)
     #manage-root                   manage-entries.html (islands/manage/) */

ready(() => {
  const actions = document.querySelector<HTMLElement>(".site-header .header-actions");
  if (actions) {
    const home = actions.querySelector<HTMLAnchorElement>('a[href*="index.html"]')?.getAttribute("href") || "./index.html";
    actions.replaceChildren();
    actions.dataset.uiNav = "";
    mount(actions, <SiteNav home={home} />);
  }
  document.querySelectorAll<HTMLElement>("[data-ui-tabs]").forEach(mountTabs);
  const manage = document.getElementById("manage-root");
  /* Only manage-entries.html needs this, so it is its own chunk. */
  if (manage) import("./manage/manage-app").then(({ ManageApp }) => mount(manage, <ManageApp />));
  enhanceSelects();
  watchPopouts();
});
