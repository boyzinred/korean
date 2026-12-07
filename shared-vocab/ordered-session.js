/*
  ordered-session.js
  ----------------------------------------------------------------------------
  The queue behind the Ordered repetition mode in the vocabulary exercises:
  Part 1 of Today's Tasks' Comprehensive Quiz ("Building up",
  StudyPlan.engine in study-plan.js), on its own, over whatever words a page
  hands it.

    - The words are asked in the order given (the page's own: a book's),
      never shuffled.
    - They are cut into groups of five and merged into ever larger groups as
      each pair is passed, so 20 words go 1–5, 6–10, 1–10, 11–15, 16–20,
      11–20, 1–20 (hierarchy(), the same tree as StudyPlan.hierarchy).
    - A group passes only once one attempt at it is all right.
    - A miss ends the attempt at once. A group of fewer than six words starts
      again from its first word; a bigger one from the first word of the
      missed word's five-word stretch (the Comprehensive Quiz's "checkpoint"
      restart), so a miss on word 7 of 1–10 goes back to word 6.

  Like spaced-session.js it holds no words, no English and no HTML, and
  writes nothing down.

    const session = OrderedSession.create({ items: [{ id, item }] });
    session.next()        -> { id, item } to ask now, or null when it is over
    session.grade(right)  -> { restarted, restartFrom, groupPassed, done }
    session.finishes(right) -> would this answer end the run?
    session.stats()       -> { total, groups, group, from, to, size,
                               position, attempt, passed, asked, done }
*/
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.OrderedSession = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const GROUP_SIZE = 5;
  const CHECKPOINT_MIN_GROUP = 6;
  const CHECKPOINT_SEGMENT = 5;

  /* The groups, as [from, to) ranges over `count` words — see
     StudyPlan.hierarchy, which this matches range for range. */
  function hierarchy(count, size) {
    const step = Math.max(1, size || GROUP_SIZE);
    const base = [];
    for (let from = 0; from < count; from += step) base.push([from, Math.min(count, from + step)]);
    if (base.length <= 1) return base;
    const out = [];
    function tree(lo, hi) {
      if (hi - lo === 1) { out.push(base[lo].slice()); return; }
      const mid = lo + (hi - lo) / 2;
      tree(lo, mid);
      tree(mid, hi);
      out.push([base[lo][0], base[hi - 1][1]]);
    }
    let lo = 0;
    let blocks = 0;
    while (lo < base.length) {
      let width = 1;
      while (width * 2 <= base.length - lo) width *= 2;
      tree(lo, lo + width);
      lo += width;
      blocks += 1;
      if (blocks > 1) out.push([0, base[lo - 1][1]]);
    }
    return out;
  }

  function create(options) {
    const opts = options || {};
    const seen = new Set();
    const items = (opts.items || []).filter(entry => {
      if (!entry || seen.has(entry.id)) return false;
      seen.add(entry.id);
      return true;
    });
    const size = opts.groupSize || GROUP_SIZE;
    const seq = hierarchy(items.length, size);
    const minCheckpoint = opts.checkpointMinGroupSize || CHECKPOINT_MIN_GROUP;
    const segment = opts.checkpointSegmentSize || CHECKPOINT_SEGMENT;
    /* gi the group being asked, pos the word in it, tries its attempt. */
    const state = { gi: 0, pos: 0, tries: 1, passed: 0, asked: 0, done: !seq.length };

    function range() { return seq[state.gi]; }

    function next() {
      if (state.done) return null;
      const entry = items[range()[0] + state.pos];
      return { id: entry.id, item: entry.item };
    }

    function finishes(right) {
      if (state.done || !right) return false;
      const [from, to] = range();
      return state.gi === seq.length - 1 && from + state.pos + 1 >= to;
    }

    function grade(right) {
      const events = { restarted: false, restartFrom: 0, groupPassed: false, done: false };
      if (state.done) { events.done = true; return events; }
      state.asked += 1;
      const [from, to] = range();
      const length = to - from;
      if (!right) {
        const back = length >= minCheckpoint ? Math.floor(state.pos / segment) * segment : 0;
        state.pos = back;
        state.tries += 1;
        events.restarted = true;
        events.restartFrom = back + 1;
        return events;
      }
      state.pos += 1;
      if (state.pos < length) return events;
      /* Every word since the group (or its stretch) began went right: a miss
         would have sent it back already. */
      events.groupPassed = true;
      state.passed += 1;
      if (state.gi + 1 >= seq.length) {
        state.done = true;
        events.done = true;
      } else {
        state.gi += 1;
        state.pos = 0;
        state.tries = 1;
      }
      return events;
    }

    function stats() {
      const current = state.done ? seq[seq.length - 1] || [0, 0] : range();
      return {
        total: items.length,
        groups: seq.length,
        group: Math.min(seq.length, state.gi + 1),
        from: current[0] + 1,
        to: current[1],
        size: current[1] - current[0],
        position: state.pos + 1,
        attempt: state.tries,
        passed: state.passed,
        asked: state.asked,
        done: state.done
      };
    }

    return { next, grade, finishes, stats };
  }

  /* The number of questions with nothing going wrong: every group once. */
  function shortestRun(count, size) {
    return hierarchy(count, size || GROUP_SIZE).reduce((sum, [from, to]) => sum + (to - from), 0);
  }

  return { create, hierarchy, shortestRun, GROUP_SIZE };
}));
