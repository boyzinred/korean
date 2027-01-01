  /* -------------------------------------------------------------------------
     TODAY'S TASKS
     Each study plan in shared-vocab/study-plan.js, on today's study day: at
     most two quizzes, the Comprehensive Quiz on the next new unit and then
     the Adaptive Review Quiz over everything learnt before, each with its
     status, progress and a Start / Continue button into study-quiz.html.

     Signed in only, and only for a plan whose word bank this browser may see
     (the Complete Guide and TOPIK II pages are private, see privateAccess in
     cloud-sync.js).
     The study day comes from the task records (study-plan-store.js, synced
     like the stars), so this card only ever reads them — a refresh or a
     second tab cannot move it on. A review not started yet shows the words
     it would pick now (the selector is seeded by the task, so this preview
     is what the quiz freezes when it starts); one already started shows its
     frozen selection. It repaints when a quiz in another tab saves, when
     the sync brings another device's progress, and on coming back to the
     tab, which is also how a new date opens the next study day.
  ------------------------------------------------------------------------- */
  (() => {
    "use strict";

    const $ = id => document.getElementById(id);
    const units = new Map();
    let visiblePlans = [];

    const todaySection = $("todayTasks");
    const onHome = todaySection.hasAttribute("data-href");
    if (onHome) {
      todaySection.addEventListener("click", event => {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const sel = window.getSelection && window.getSelection().toString();
        if (sel) return;
        const target = event.target;
        if (target && target.closest && target.closest("a, button, input, select, textarea, summary, [role='button']")) return;
        window.location.href = todaySection.dataset.href;
      });
    }

    function esc(value) {
      return String(value ?? "")
        .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;").replaceAll("'", "&#039;");
    }

    function loadScript(src) {
      return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "./" + src;
        script.onload = resolve;
        script.onerror = () => reject(new Error("could not load " + src));
        document.head.appendChild(script);
      });
    }

    const STATUS_TEXT = { "not-started": "Not started", "in-progress": "In progress", completed: "Completed" };
    const plural = (n, one, many) => n + " " + (n === 1 ? one : many);

    /* The bank's stars, 0–3 per word, as the quiz reads them. */
    function starReader(plan) {
      const bank = window.ReviewBanks && window.ReviewBanks.BANKS.find(entry => entry.id === plan.collection.bank);
      let data = {};
      try { data = JSON.parse(localStorage.getItem(bank && bank.starKey) || "{}") || {}; } catch (_) {}
      return id => {
        const held = data[id];
        return Math.max(0, Math.min(3, Number(held && typeof held === "object" ? held.l : held) || 0));
      };
    }

    /* A review's words: its frozen selection once started, else the preview
       (null while the units' word ids are not known yet). */
    function reviewSelection(plan, task, repo, list, date) {
      if (task.record && task.record.selection) return task.record.selection;
      if (!list.every(unit => Array.isArray(unit.ids))) return null;
      try {
        return StudyPlan.selectReview(StudyPlan.configFor(plan), task, list, repo.words(), starReader(plan), repo.tasks(), date);
      } catch (error) {
        console.warn("[today] review preview: " + (error && error.message));
        return null;
      }
    }

    function unitRange(list, task) {
      const numbers = task.units.map(index => (list[index] || { number: index + 1 }).number);
      return numbers.length === 1 ? "Unit " + numbers[0] : "Units " + numbers[0] + "\u2013" + numbers[numbers.length - 1];
    }

    function taskRow(plan, task, repo, date) {
      const list = units.get(plan.id) || [];
      const record = task.record || {};
      const done = task.status === "completed";
      const going = task.status === "in-progress";
      const percent = going ? Math.max(record.n ? 1 : 0, Math.floor((Number(record.p) || 0) * 100)) : 0;
      const href = "./study-quiz.html?plan=" + encodeURIComponent(plan.id) + "&task=" + encodeURIComponent(task.id);
      const action = done ? "Results" : going ? "Continue" : !onHome && task.algorithm === "review" ? "Start review" : "Start";
      const name = task.label;
      let lines = "";
      let label = "";
      if (task.algorithm === "comprehensive") {
        const unit = list[task.units[0]] || { number: task.units[0] + 1, label: "", size: 0 };
        label = "Unit " + unit.number;
        lines = '<span class="task-sub">' + esc(plan.title) + " \u00b7 Today\u2019s new unit</span>"
          + '<span class="task-unit">Unit ' + unit.number + (unit.label ? " \u00b7 " + esc(unit.label) : "") + "</span>"
          + '<span class="task-sub">' + plural(Number(unit.size) || 0, "word", "words") + "</span>";
      } else {
        const range = unitRange(list, task);
        label = range;
        const selection = reviewSelection(plan, task, repo, list, date);
        const count = selection ? selection.ids.length : null;
        const counts = selection ? ReviewSelector.TIERS.filter(tier => selection.counts[tier])
          .map(tier => selection.counts[tier] + " " + ReviewSelector.TIER_LABELS[tier]).join(" \u00b7 ") : "";
        lines = '<span class="task-sub">' + esc(plan.title) + " \u00b7 " + range + "</span>"
          + '<span class="task-unit">' + (count === null ? "Up to " + CONFIG_TARGET(plan) + " words" : plural(count, "word", "words"))
          + " selected from previous units</span>"
          + (counts ? '<span class="task-sub task-tiers">' + esc(counts) + "</span>" : "");
        const stats = selection && selection.stats;
        if (stats && !done) {
          lines += '<span class="task-sub">' + plural(stats.eligible, "learnt word", "learnt words") + " \u00b7 " + stats.due + " due"
            + (stats.overdue ? " \u00b7 " + stats.overdue + " overdue" : "")
            + (stats.retention !== null ? " \u00b7 est. retention " + Math.round(stats.retention * 100) + "%" : "") + "</span>";
          if (stats.recommendSlowerIntake) {
            adviceNotices.push({ id: "advice-" + plan.id + "-" + date, kind: "advice", title: "More is due than a review can hold",
              body: "It has been for a few days. A day or two with just the review would let it catch up." });
            lines += '<span class="task-sub task-advice">More is due than a review can hold, and has been for a few days. A day or two with just the review would let it catch up.</span>';
          }
        }
      }
      return '<li class="task-item' + (done ? " is-done" : going ? " is-going" : "") + '">'
        + '<span class="task-check" aria-hidden="true">' + (done ? "\u2713" : "") + "</span>"
        + "<div>"
        + '<span class="task-name">' + esc(name) + "</span>"
        + lines
        + '<span class="task-status">' + STATUS_TEXT[task.status] + (going ? " \u00b7 " + percent + "%" : "") + "</span>"
        + (going && onHome ? '<span class="task-bar" role="progressbar" aria-label="' + esc(name) + ' progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + percent + '"><span style="width:' + percent + '%"></span></span>' : "")
        + "</div>"
        + '<a class="btn ' + (done ? "secondary" : "primary") + '" href="' + href + '" aria-label="' + esc(action + " " + name + ", " + label) + '">' + esc(action) + "</a>"
        + "</li>";
    }
    const CONFIG_TARGET = plan => StudyPlan.configFor(plan).adaptiveReview.targetUniqueWords;

    /* The Grammar Practice that goes with a vocabulary plan
       (grammar-quiz.html, shared-vocab/grammar-drill.js): the workbooks'
       examples and exercises, its own track, its own store, one task a day
       beside the vocabulary's, two units a day until it has caught up with
       the vocabulary's unit for the day. -> { task, left, … } */
    const GRAMMAR_FOR = { "topik-i-guide-vocab": "topik-i-guide-grammar" };
    function grammarTask(plan, day, list) {
      const grammarPlan = GRAMMAR_FOR[plan.id];
      if (!grammarPlan || !window.GrammarDrill || !list.length) return null;
      /* Its own store (GrammarDrill.STORE): a fresh start, 2026-12-03. */
      const repo = StudyPlanStore.open(GrammarDrill.STORE || grammarPlan);
      return GrammarDrill.today({
        unitCount: list.length, records: repo.tasks(),
        vocabDay: day.index, today: StudyPlan.localDate()
      });
    }
    function grammarRow(plan, task, list, config) {
      const record = task.record || {};
      const done = task.status === "completed";
      const going = task.status === "in-progress";
      const percent = going ? Math.max(record.n ? 1 : 0, Math.floor((Number(record.p) || 0) * 100)) : 0;
      const first = list[task.from] || { number: task.from + 1, label: "" };
      const range = task.to - task.from > 1 ? "Units " + (task.from + 1) + "\u2013" + task.to : "Unit " + task.to;
      const name = "Grammar Practice";
      const action = done ? "Results" : going ? "Continue" : "Start";
      const href = "./grammar-quiz.html?task=" + encodeURIComponent(task.id);
      let threeTries = false;
      try { threeTries = JSON.parse(localStorage.getItem("korean.settings") || "{}").threeTries === true; } catch (_) {}
      const asked = record.run && record.run.v === 3 && record.run.ids ? record.run.ids.length : 0;
      return '<li class="task-item' + (done ? " is-done" : going ? " is-going" : "") + '">'
        + '<span class="task-check" aria-hidden="true">' + (done ? "\u2713" : "") + "</span>"
        + "<div>"
        + '<span class="task-name">' + name + "</span>"
        + '<span class="task-sub">TOPIK I \u00b7 Complete Guide workbooks' + (task.catchUp ? " \u00b7 catching up, two units today" : "") + "</span>"
        + '<span class="task-unit">' + range + (task.to - task.from === 1 && first.label ? " \u00b7 " + esc(first.label) : "") + " \u00b7 " + plural((task.to - task.from) * 4, "grammar point", "grammar points") + "</span>"
        + '<span class="task-sub">' + (done && record.outcome ? Math.round((record.outcome.mean || 0) * 100) + "% score" + (record.outcome.within !== undefined ? " \u00b7 " + record.outcome.within + " of " + record.outcome.asked + " right within two tries" : "") : plural(asked || config.grammar.questions, "question", "questions") + " from the workbook, " + (threeTries ? "three tries each" : "one try each")) + "</span>"
        + '<span class="task-status">' + STATUS_TEXT[task.status] + (going ? " \u00b7 " + percent + "%" : "") + "</span>"
        + (going && onHome ? '<span class="task-bar" role="progressbar" aria-label="' + name + ' progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + percent + '"><span style="width:' + percent + '%"></span></span>' : "")
        + "</div>"
        + '<a class="btn ' + (done ? "secondary" : "primary") + '" href="' + href + '" aria-label="' + esc(action + " " + name + ", " + range) + '">' + esc(action) + "</a>"
        + "</li>";
    }

    function paintPlan(plan) {
      const list = units.get(plan.id);
      if (!list || !list.length) return "";
      const config = StudyPlan.configFor(plan);
      const repo = StudyPlanStore.open(plan.id);
      const date = StudyPlan.localDate();
      const day = StudyPlan.today(config, list.map(unit => unit.id), repo.tasks(), date);
      /* Keep the record of where you are up to date; it never goes back. */
      const held = repo.state();
      if (!held || held.day < day.index) repo.setState({ day: day.index, on: date, startedOn: (held && held.startedOn) || date });
      if (day.finished) return "";
      const grammarNow = grammarTask(plan, day, list);
      const grammar = grammarNow ? grammarNow.task : null;
      const allTasks = day.tasks.length + (grammar ? 1 : 0);
      const doneCount = day.tasks.filter(task => task.status === "completed").length + (grammar && grammar.status === "completed" ? 1 : 0);
      const share = Math.round((doneCount / allTasks) * 100);
      let html = '<div class="today-plan" data-day="' + (day.index + 1) + '">'
        + (visiblePlans.length > 1 ? '<h3 class="today-plan-title">' + esc(plan.title) + "</h3>" : "")
        + '<p class="today-summary"><span>Progress: ' + doneCount + " / " + allTasks + " completed</span>"
        + '<span class="today-meter" role="progressbar" aria-label="Today’s tasks completed" aria-valuemin="0" aria-valuemax="' + allTasks + '" aria-valuenow="' + doneCount + '"><span style="width:' + share + '%"></span></span></p>'
        + '<ol class="task-list">' + day.tasks.map(task => taskRow(plan, task, repo, date)).join("")
        + (grammar ? grammarRow(plan, grammar, list, config) : "") + "</ol>";
      const allDone = day.complete && (!grammar || grammar.status === "completed");
      if (!allDone && doneCount < allTasks) {
        const left = allTasks - doneCount;
        adviceNotices.push({ id: "today-" + plan.id + "-" + date + "-" + left, kind: "info",
          title: plural(left, "quiz", "quizzes") + " left today",
          body: (visiblePlans.length > 1 ? plan.title + ": " : "") + "study day " + (day.index + 1) + ", " + doneCount + " of " + allTasks + " done." });
      }
      if (allDone) {
        html += '<div class="today-done"><p>All done for today ✓ Study day ' + (day.index + 2) + " opens tomorrow"
          + " — or whenever you next come back; nothing piles up while you’re away.</p>"
          + '<button class="btn secondary small today-move-on" type="button" data-move-on="' + esc(plan.id) + '">Move on to study day ' + (day.index + 2) + " now</button></div>";
      } else if (day.index >= list.length) {
        html += '<p class="today-note">Every unit is learnt — from here each study day is just the review.</p>';
      }
      html += runningLow(plan, day, list, grammarNow, date);
      return html + "</div>";
    }

    /* Running out: the plan's new units are nearly all given (the
       vocabulary's, or the Grammar Practice's). A notice, and a line on the
       card, once this few are left. */
    function runningLow(plan, day, list, grammarNow, date) {
      const learnt = Math.min(day.index, list.length) + (day.complete && day.index < list.length ? 1 : 0);
      const vocabLeft = Math.max(0, list.length - learnt);
      const grammarLeft = grammarNow ? grammarNow.left : null;
      const lowest = Math.min(vocabLeft, grammarLeft === null ? Infinity : grammarLeft);
      if (lowest > GrammarDrill.RUNNING_LOW) return "";
      const parts = [plural(vocabLeft, "new vocabulary unit", "new vocabulary units") + " left"];
      if (grammarLeft !== null) parts.push(plural(grammarLeft, "Grammar Practice unit", "Grammar Practice units") + " left");
      const body = (lowest === 0 ? "Today’s Tasks has run out of new material" : "Today’s Tasks is running out of new material")
        + " (" + plan.title + "): " + parts.join(", ") + ". Time to pick the next book or unit list.";
      adviceNotices.push({ id: "running-low-" + plan.id + "-" + vocabLeft + "-" + grammarLeft, kind: "advice", title: lowest === 0 ? "Out of new material" : "Material running low", body });
      return '<p class="today-note today-low" role="status">' + esc(body) + "</p>";
    }

    /* Move on: every task of the day done, open the next study day now. */
    document.addEventListener("click", event => {
      const button = event.target && event.target.closest && event.target.closest("[data-move-on]");
      if (!button) return;
      const plan = StudyPlan.planById(button.dataset.moveOn);
      const list = plan && units.get(plan.id);
      if (!list) return;
      const repo = StudyPlanStore.open(plan.id);
      const date = StudyPlan.localDate();
      const day = StudyPlan.today(StudyPlan.configFor(plan), list.map(unit => unit.id), repo.tasks(), date);
      const grammarNow = grammarTask(plan, day, list);
      if (grammarNow && grammarNow.task && grammarNow.task.status !== "completed") return;
      const mark = StudyPlan.moveOn(day, date);
      if (!mark) return;
      button.disabled = true;
      const result = repo.saveTask(mark.id, mark.record, repo.versionOf(day.tasks[0].record));
      if (!result.ok) { button.disabled = false; button.textContent = "Couldn’t move on — try again"; return; }
      paint();
    });

    /* Advice and what's left today, handed to the dashboard's notices. */
    let adviceNotices = [];
    function paint() {
      const section = $("todayTasks");
      adviceNotices = [];
      const html = visiblePlans.map(paintPlan).join("");
      window.dispatchEvent(new CustomEvent("today-notices", { detail: adviceNotices.slice() }));
      if (!html && todaySection.dataset.href) { section.classList.add("hidden"); return; }
      $("todayPlans").innerHTML = html || (units.size ? "All units completed." : "Loading tasks…");
      const first = $("todayPlans").querySelector(".today-plan[data-day]:not([data-day=''])");
      $("todayDay").textContent = first && visiblePlans.length === 1 ? "Study day " + first.dataset.day : "";
      section.classList.remove("hidden");
    }

    async function start() {
      const cloud = window.KoreanCloud;
      if (!cloud || !cloud.configured || !cloud.hasSavedSession() || !window.StudyPlan) return;
      if (!window.ReviewBanks) {
        try { await loadScript("shared-vocab/review-banks.js?v=1.4.0"); } catch (_) { return; }
      }
      /* Only plans whose bank this browser may see. */
      visiblePlans = StudyPlan.PLANS.filter(plan => window.ReviewBanks.BANKS.some(bank => bank.id === plan.collection.bank));
      visiblePlans.forEach(plan => {
        const cached = StudyPlanStore.cachedUnits(plan.id);
        if (cached) units.set(plan.id, cached);
      });
      paint();
      await Promise.all(visiblePlans.map(async plan => {
        try {
          const collection = await StudyPlanStore.collection(plan, {
            ReviewBanks: window.ReviewBanks, fetch: (url, init) => fetch(url, init), window, loadScript
          });
          todaySection.dispatchEvent(new CustomEvent("plan-loaded", { detail: { plan, collection, stars: () => starReader(plan) } }));
          StudyPlanStore.cacheUnits(plan.id, collection.units);
          units.set(plan.id, StudyPlanStore.cachedUnits(plan.id));
        } catch (error) {
          todaySection.dispatchEvent(new Event("plan-error"));
          console.warn("[today] " + plan.id + ": " + (error && error.message));
        }
      }));
      paint();
    }

    window.addEventListener("today-restarted", paint);
    window.addEventListener("korean-settings", paint);
    window.addEventListener("storage", event => {
      if (event.key === "korean.settings" || event.key?.startsWith(StudyPlanStore.PREFIX)) paint();
    });
    window.addEventListener("korean-cloud-sync", event => {
      if ((event.detail && event.detail.keys || []).some(key => key.startsWith(StudyPlanStore.PREFIX))) {
        event.preventDefault();
        paint();
      }
    });
    /* Back from a quiz (the browser may restore this page as it was), or
       back to the tab, perhaps on a new date. */
    window.addEventListener("pageshow", event => { if (event.persisted) paint(); });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") paint(); });

    start();
  })();
