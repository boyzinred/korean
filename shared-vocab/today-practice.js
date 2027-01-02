/* Optional quizzes and study banks live on Today's Tasks, never in the required schedule. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const ro = text => esc(ReviewBanks.romanize(text));
  const host = $("todayTasks");
  const quiz = $("optionalQuiz");
  const onHome = host.hasAttribute("data-href");
  let requested = new URLSearchParams(location.search).get("practice");
  let collection, stars, context, active;
  const material = new Map();
  const title = { phrases:"Phrase translation", reading:"Reading comprehension" };
  const key = (mode, day) => "optional:" + mode + ":" + day;
  const sentence = (ko, en) => '<div class="study-sentence"><b lang="ko">' + esc(ko) + '</b><small lang="ko-Latn">' + ro(ko) + '</small><span>' + esc(en) + '</span></div>';
  const button = (mode, day, label) => '<button type="button" class="btn primary" data-practice="' + mode + '" data-day="' + day + '">' + label + '</button>';

  function table(rows, vocab = false) {
    const level = vocab && stars();
    return '<div class="table-wrap"><table><thead><tr><th>한국어</th><th>Romanization</th><th>English</th>' +
      (vocab ? '<th>Familiarity</th>' : '') + '</tr></thead><tbody>' + rows.map(word =>
        '<tr><td lang="ko">' + esc(word.ko) + '</td><td lang="ko-Latn">' + (word.ro ? esc(word.ro) : ro(word.ko)) + '</td><td>' + esc(word.en) +
        (vocab && word.example?.[0] ? '<details><summary>Example</summary>' + sentence(...word.example) + '</details>' : '') + '</td>' +
        (vocab ? '<td>' + ("★".repeat(level(word.id)) || "—") + '</td>' : '') + '</tr>').join("") + '</tbody></table></div>';
  }
  function group(day, subtitle, count, body) {
    return { body, html:'<details class="vocab-category" data-section-id="day-' + day + '"><summary>Day ' + (day + 1) +
      (subtitle ? " · " + esc(subtitle) : "") + '<span class="vocab-category-count">' + count + '</span></summary><div></div></details>' };
  }
  function bank(id, heading, groups, empty) {
    const html = groups.map(group => group.html).join("") || '<p class="today-note">' + empty + '</p>';
    const root = $(id + "Bank");
    if (root.bankContent !== html) {
      root.bankContent = html;
      root.innerHTML = '<summary>' + heading + '</summary><div id="' + id + 'Groups">' + html + '</div>';
    }
    // Keep the rail lightweight even after dozens of days. Fill only open sections.
    root.querySelectorAll(".vocab-category").forEach((section,i) => {
      const draw = () => {
        if (!section.open) return;
        const target = section.querySelector(":scope > div");
        const content = groups[i].body();
        if (target.bankContent === content) return;
        target.bankContent = content;
        target.innerHTML = content;
      };
      section.ontoggle = draw;
      draw();
    });
  }
  function phraseSet(day, records) {
    const unit = collection.units[day];
    const compRecord = unit && records["d" + day + ":comprehensive:" + unit.id];
    const known = DailyPractice.tested(records, day, collection.byId);
    const items = records[key("phrases",day)]?.items || DailyPractice.phrases(known, day);
    const ready = items.length >= 15 || (compRecord?.status === "done" && items.length > 0);
    return { known, items, ready, compRecord };
  }

  function render() {
    if (!collection || !context) return;
    const { day, repo, review, grammar } = context;
    const records = repo.tasks();
    const today = phraseSet(day.index, records);
    renderList(day, records, today);
    if (onHome) return;
    const grammarRecords = Object.keys(StudyPlanStore.open(GrammarPilot.STORE).tasks()).map(GrammarDrill.parseTaskId);
    const comp = [], adaptive = [], phrases = [], reading = [];
    material.clear();
    const words = ids => ids.map(id => collection.byId.get(id)).filter(Boolean);
    for (let i = 0; i <= day.index; i++) {
      const unit = collection.units[i];
      const { known, items, ready, compRecord } = i === day.index ? today : phraseSet(i, records);
      const compWords = words(compRecord?.run?.ids || unit?.ids || []);
      if (compWords.length) comp.unshift(group(i, "Unit " + (i + 1), compWords.length + " words", () => table(compWords,true)));
      const task = day.tasks.find(t => t.algorithm === "review");
      const selection = records["d" + i + ":review"]?.selection || (i === day.index && task ? review(task) : null);
      const reviewWords = words(selection?.ids || []);
      if (reviewWords.length) adaptive.unshift(group(i, "Adaptive review", reviewWords.length + " words", () => table(reviewWords,true)));
      const phraseKey = key("phrases",i), readingKey = key("reading",i);
      material.set(phraseKey, items);
      if (ready) {
        phrases.unshift(group(i, "Ordered", items.length + " phrases", () => table(items) + button("phrases", i, "Practise phrases")));
      }
      const grammarTask = grammarRecords.find(t => t?.day === i);
      const grammarDay = grammarTask?.from ?? (i === day.index ? grammar?.from : null) ?? Math.min(i,1);
      const current = new Set((compWords.length ? compWords : reviewWords).map(w => w.ko));
      const passages = records[readingKey]?.items || DailyPractice.reading(i, current, known, grammarDay);
      material.set(readingKey, passages);
      reading.unshift(group(i, "Reading comprehension", "5 texts · 10 questions",
        () => passages.map(([ko,en,...questions], index) => '<article><h3>Text ' + (index + 1) + '</h3>' + sentence(ko,en) +
          questions.map(([q,a]) => '<details><summary>' + esc(q) + '</summary>' + esc(a) + '</details>').join("") + '</article>').join("") +
          button("reading", i, "Practise reading")));
    }
    const lessons = GrammarPilot.units.map((unit, i) => group(i, unit.name, unit.points.length + " patterns",
      () => unit.points.map(p => '<article><h3>' + esc(p.title) + ' · ' + esc(p.meaning) + '</h3><p>' + esc(p.form) + '</p>' +
        sentence(...p.ex) + sentence(...p.second) + '<p>' + esc(p.compare) + '</p></article>').join("") +
        '<a class="btn primary" href="./grammar-quiz.html?day=' + (i+1) + '">Review lesson</a>'));
    bank("comp","Comprehensive Quiz · Vocab Bank",comp,"No new unit today.");
    bank("adaptive","Adaptive Review Quiz · Vocab Bank",adaptive,"Your first review list appears on Day 2.");
    bank("grammar","Grammar Bank",lessons);
    bank("phrase","Phrase Bank",phrases,"Your first set appears once you’ve answered enough words in the Comprehensive Quiz.");
    bank("reading","Reading Bank",reading);
    $("studyBanks").hidden = false;
    if (requested === "reading" || (requested === "phrases" && today.ready)) {
      show(requested, day.index);
      requested = null;
    }
  }

  function renderList(day, records, today) {
    $("optionalTasks").hidden = false;
    $("optionalList").innerHTML = Object.keys(title).map(mode => {
      const id = key(mode,day.index);
      const record = records[id];
      const done = record?.status === "done";
      const ready = mode === "reading" || today.ready;
      const description = mode === "reading" ? "5 short texts · 10 questions" : ready ?
        today.items.length + " phrases · Ordered repetition" : "Answer more words in the Comprehensive Quiz to unlock 15 phrases.";
      const label = done ? "Practise again" : record ? "Continue" : "Start";
      const action = onHome ? '<a class="btn primary" href="./today-tasks.html?practice=' + mode + '">' + label + '</a>' : button(mode,day.index,label);
      return '<li class="task-item' + (done ? ' is-done' : '') + '"><span class="task-check">' + (done ? '✓' : '') +
        '</span><div><span class="task-name">' + title[mode] + '</span><span class="task-sub">' + description + '</span></div>' +
        (ready ? action : '<span class="task-status">Locked</span>') + '</li>';
    }).join("");
  }

  function show(mode, day) {
    const id = key(mode,day);
    const record = context.repo.task(id);
    const items = material.get(id);
    const history = record?.status === "started" ? record.history.slice() : [];
    active = { mode, day, id, items, history, record, repo:context.repo, replay:record?.status === "done" };
    const phrase = mode === "phrases";
    quiz.hidden = false;
    quiz.innerHTML = '<div class="head"><h2>' + title[mode] + ' · Day ' + (day+1) + '</h2><button class="btn" data-close>Back to tasks</button></div><div id="practiceBody"></div>';
    $("practiceBody").innerHTML = (phrase ? '<p>Translate into Korean using dictionary forms. Ordered repetition starts with groups of five.</p>' + table(items) :
      '<p>Read each Korean text and answer two questions in English. There are 10 questions in all.</p>') +
      '<button class="btn primary" id="startOptional">' + (history.length ? "Continue" : "Start quiz") + '</button>';
    $("startOptional").onclick = () => {
      if (phrase) {
        active.session = OrderedSession.create({ items:items.map((item,i) => ({ id:String(i), item })) });
        history.forEach(right => active.session.grade(right));
      }
      ask();
    };
    quiz.querySelector("[data-close]").onclick = close;
    quiz.scrollIntoView({block:"start"});
  }
  function close() {
    active = null;
    quiz.hidden = true;
    quiz.innerHTML = "";
    render();
    $("optionalTasks").scrollIntoView({block:"start"});
  }
  function ask() {
    const { items, session, history, day } = active;
    const body = $("practiceBody");
    const n = history.length;
    let answer, ko, en;
    if (session) {
      const stats = session.stats();
      ({ko,en} = session.next().item);
      answer = ko;
      body.innerHTML = '<p class="task-sub">Ordered · Group ' + stats.group + ' of ' + stats.groups + ' · Phrase ' + stats.position + ' of ' + stats.size +
        '</p><h3>' + esc(en) + '</h3><form><input lang="ko" autocomplete="off" aria-label="Korean phrase" placeholder="Type the Korean phrase">' +
        '<button type="submit" class="btn primary">Check</button><button type="button" class="btn">I don’t know</button></form>';
      const form = body.querySelector("form");
      const input = form.querySelector("input");
      form.onsubmit = event => { event.preventDefault(); if (input.value.trim()) grade(input.value.trim()); };
      form.querySelector('[type="button"]').onclick = () => grade("");
      input.focus({preventScroll:true});
    } else {
      const passage = items[Math.floor(n/2)];
      [ko,en] = passage;
      const [q,...answers] = passage[2+n%2];
      answer = answers[0];
      for (let i=0; i< (day + n * 7 + Math.floor(n/3)) % 3; i++) answers.push(answers.shift());
      body.innerHTML = '<p class="task-sub">Text ' + (Math.floor(n/2)+1) + ' of 5 · Question ' + (n+1) + ' of 10</p><blockquote lang="ko">' +
        esc(ko) + '</blockquote><h3>' + esc(q) + '</h3><div class="reading-options">' +
        answers.map(a => '<button class="btn">' + esc(a) + '</button>').join("") + '</div>';
      body.querySelectorAll("button").forEach((el,i) => el.onclick = () => { el.classList.add("chosen"); grade(answers[i]); });
    }
    quiz.scrollIntoView({block:"start"});
    function grade(given) {
      const correct = given.replace(/\s+/g," ") === answer;
      body.querySelectorAll("button,input").forEach(el => { el.disabled = true; });
      const result = document.createElement("div");
      result.className = "feedback " + (correct ? "good" : "bad");
      result.setAttribute("role","status");
      result.innerHTML = '<div class="feedback-head"><strong>' + (correct ? "Correct" : "Answer") + '</strong>' +
        (!correct && session && given ? '<button class="btn">Count as correct</button>' : '') + '</div>' +
        (session ? (!correct ? '<em lang="ko">' + esc(ko) + '</em>' : esc(ko)) + '<p>' + ro(ko) + '</p><p>' + esc(en) + '</p>' :
          '<p>' + esc(answer) + '</p>' + (n%2 ? sentence(ko,en) : '')) + '<button id="nextOptional" class="btn primary">' +
        ((!session && n===9) || session?.finishes(correct) ? "See results" : "Next") + '</button>';
      body.append(result);
      const override = result.querySelector(".feedback-head button");
      if (override) override.onclick = () => { result.remove(); grade(answer); };
      const next = $("nextOptional");
      next.onclick = () => {
        history.push(Boolean(correct));
        const done = session ? session.grade(correct).done : history.length === 10;
        const { repo, record, id, replay } = active;
        if (!replay) {
          const saved = repo.saveTask(id, { status:done ? "done" : "started", n:history.length, history, items,
            completedOn:done ? StudyPlan.localDate() : "" }, repo.versionOf(record));
          if (!saved.ok) { body.textContent = saved.conflict ? "This quiz changed in another tab. Reload to continue." : "Unable to save progress. Check browser storage."; return; }
          active.record = saved.record;
        }
        if (!done) return ask();
        body.innerHTML = '<h3>Practice complete</h3><p>' + history.filter(Boolean).length + ' of ' + history.length + ' answers correct</p><button class="btn primary">Done</button>';
        body.querySelector("button").onclick = close;
        render();
      };
      next.focus();
    }
  }
  $("studyBanks")?.addEventListener("click", launch);
  $("optionalTasks").addEventListener("click", launch);
  function launch(event) {
    const trigger = event.target.closest("[data-practice]");
    if (trigger) show(trigger.dataset.practice, Number(trigger.dataset.day));
  }
  host.addEventListener("plan-loaded", event => { ({ collection, stars } = event.detail); });
  host.addEventListener("study-day", event => { context = event.detail; render(); });
  window.addEventListener("today-restarted", () => { if (active) close(); });
})();
