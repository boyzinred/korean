/*
  cloud-sync.js
  ----------------------------------------------------------------------------
  Keeps the familiarity stars of every page in step across devices, through
  the Supabase project named in cloud-config.js.

  Every page goes on reading and writing its stars in localStorage exactly as
  it always has; this file never changes how a page works. It watches for
  writes to any key with "Familiarity" in its name, and in the background
  pushes the words that changed and pulls the ones another device changed.
  The dashboard's settings key (korean.dashboard.v1: your name, the pages it
  shows) rides along the same way, one row per setting, and so do your own
  changes to the banks (korean.bankEdits:<bank>:v1, one row per entry, see
  bank-edits.js), and so does the
  progress of the daily tasks (korean.studyPlan:<plan>:v1, one row per task,
  see study-plan-store.js).
  Signed out, offline, or with no project configured, it does nothing and the
  page runs on this browser alone.

  One row per word: (store_key, item_id) → the page's own star record, or
  null once the star is cleared. See supabase/schema.sql.

  How a sync settles a word
    The shadow is what this browser last agreed with the cloud. A word whose
    local value still equals its shadow has not been touched here, so the
    cloud's value is taken. A word touched here since is kept and pushed —
    except the first time two devices meet, when neither has a shadow for it:
    then the higher star wins, and on a tie the later clean day.
    A daily-task record is always settled by its own rule, touched here or
    not: finished beats unfinished, then more answers, then the later write —
    so a device that fell behind can never un-finish a quiz.

  API (window.KoreanCloud)
    configured            true once cloud-config.js holds a project
    signIn(passcode)      -> Promise; signs in as the configured account
    signOut()             -> Promise; the stars stay on this browser
    syncNow()             -> Promise
    session()             -> Promise<session | null>
    client()              -> Promise<the supabase client>, for study-log.js
                             and the dashboard
    hasSavedSession()     true when this browser holds a sign-in, known
                          without loading the library
    privateAccess()       true when the private pages (the TOPIK II section)
                          may show: signed in, with the dashboard name set to
                          PRIVATE_NAME. The passcode itself is checked by
                          Supabase at sign-in and lives nowhere in this repo.

  Events
    "korean-cloud-sync" on window, detail { keys }, whenever a pull, a live
    Supabase Realtime update, or another tab on this browser changes synced
    data. Pages listen to it and repaint their stars in place.
*/
(function () {
  "use strict";

  const config = window.KoreanCloudConfig || {};
  const configured = Boolean(config.url && config.anonKey && config.email);

  const LIBRARY = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
  const TABLE = "progress";
  const SHADOW_KEY = "korean.cloudSync.shadow.v1";
  const CURSOR_KEY = "korean.cloudSync.cursor.v1";
  const LAST_SYNC_KEY = "korean.cloudSync.last.v1";
  const USER_KEY = "korean.cloudSync.user.v1";
  const ADMIN_EMAIL = "admin@example.com";
  const DEFAULT_PROFILE_NAMES = {
    "admin@example.com": "Admin",
    "arel@example.com": "Arel"
  };
  const PRIVATE_EMAILS = new Set([ADMIN_EMAIL, "arel@example.com"]);
  const PAGE_SIZE = 1000;
  const PUSH_CHUNK = 500;

  const SETTINGS_KEYS = ["korean.dashboard.v1"];
  const PLAN_PREFIX = "korean.studyPlan:";
  const isPlan = key => typeof key === "string" && key.startsWith(PLAN_PREFIX);
  /* Your own changes to the word and grammar banks (bank-edits.js), one row
     per changed entry. */
  const EDITS_PREFIX = "korean.bankEdits:";
  const isEdits = key => typeof key === "string" && key.startsWith(EDITS_PREFIX);
  const isSynced = key => typeof key === "string"
    && (/familiarity/i.test(key) || SETTINGS_KEYS.includes(key) || isPlan(key) || isEdits(key));

  /* ---- watching the page's writes --------------------------------------
     Patched on the prototype because localStorage itself cannot take an own
     property without storing it as an item. Only the synced keys are looked
     at; everything else passes straight through. The keys a page reads are
     noted too, so a pull can tell whether this page is showing stale stars. */
  const read = new Set();
  const nativeSet = Storage.prototype.setItem;
  const nativeGet = Storage.prototype.getItem;
  const nativeRemove = Storage.prototype.removeItem;

  Storage.prototype.setItem = function (key, value) {
    nativeSet.call(this, key, value);
    if (this === window.localStorage && isSynced(key)) schedulePush();
  };
  Storage.prototype.removeItem = function (key) {
    nativeRemove.call(this, key);
    if (this === window.localStorage && isSynced(key)) schedulePush();
  };
  Storage.prototype.getItem = function (key) {
    if (this === window.localStorage && isSynced(key)) read.add(key);
    return nativeGet.call(this, key);
  };

  function load(key, fallback) {
    try {
      const raw = nativeGet.call(localStorage, key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) { return fallback; }
  }
  function save(key, value) {
    try { nativeSet.call(localStorage, key, typeof value === "string" ? value : JSON.stringify(value)); }
    catch (_) {}
  }

  function syncedKeys() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (isSynced(key)) keys.push(key);
    }
    return keys;
  }

  /* ---- the client --------------------------------------------------------
     The library is only fetched when there is something to do with it: a
     saved session, or a sign-in. supabase-js keeps its session under
     sb-<project ref>-auth-token, which is how a page knows without loading it. */
  let clientPromise = null;

  function savedToken() {
    try {
      const ref = new URL(config.url).hostname.split(".")[0];
      return JSON.parse(nativeGet.call(localStorage, "sb-" + ref + "-auth-token") || "null");
    } catch (_) { return null; }
  }

  function hasSavedSession() {
    return Boolean(savedToken());
  }

  function userEmail() {
    const tok = savedToken();
    return tok && tok.user && tok.user.email ? String(tok.user.email).toLowerCase() : "";
  }

  function isAdmin() {
    return userEmail() === ADMIN_EMAIL;
  }

  /* Clear all per-account progress and sync state from this browser so
     switching between profiles (e.g. Rio <-> Admin) never leaks stars,
     Today's Tasks, bank edits, or the profile name into the other account. */
  function clearAccountData() {
    const drop = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (isSynced(key) || (typeof key === "string" && key.startsWith("korean.studyPlanUnits:"))) {
        drop.push(key);
      }
    }
    drop.forEach(key => { try { nativeRemove.call(localStorage, key); } catch (_) {} });
    [SHADOW_KEY, CURSOR_KEY, LAST_SYNC_KEY].forEach(key => {
      try { nativeRemove.call(localStorage, key); } catch (_) {}
    });
  }

  /* The private pages (the TOPIK II section and the Complete Guide to the
     TOPIK I pages) are for authorized profiles only. This hides them from the
     home page, the dashboard and the review and sends anyone else away from
     them; it does not encrypt them, so it keeps them out of sight rather
     than secret. */
  const PRIVATE_NAMES = new Set(["rio", "admin", "arel"]);
  function privateAccess() {
    if (!configured || !hasSavedSession()) return false;
    const prefs = load("korean.dashboard.v1", {}) || {};
    if (typeof prefs.name === "string" && PRIVATE_NAMES.has(prefs.name.trim().toLowerCase())) return true;
    return PRIVATE_EMAILS.has(userEmail());
  }

  function client() {
    if (!configured) return Promise.reject(new Error("Cloud sync is not set up yet: fill in shared-vocab/cloud-config.js."));
    if (!clientPromise) {
      clientPromise = new Promise((resolve, reject) => {
        if (window.supabase && window.supabase.createClient) { resolve(); return; }
        const script = document.createElement("script");
        script.src = LIBRARY;
        script.onload = resolve;
        script.onerror = () => reject(new Error("Could not load the Supabase library."));
        document.head.appendChild(script);
      }).then(() => window.supabase.createClient(config.url, config.anonKey, {
        auth: { persistSession: true, autoRefreshToken: true }
      }));
      clientPromise.catch(() => { clientPromise = null; });
    }
    return clientPromise;
  }

  async function session() {
    if (!configured) return null;
    const supa = await client();
    const { data } = await supa.auth.getSession();
    return data.session || null;
  }

  /* ---- status ------------------------------------------------------------
     Any element marked data-cloud-status shows where things stand. */
  let status = { state: "idle", text: "" };

  function paintStatus(state, text) {
    status = { state, text };
    document.querySelectorAll("[data-cloud-status]").forEach(node => {
      node.textContent = text;
      node.dataset.cloudState = state;
    });
    window.dispatchEvent(new CustomEvent("korean-cloud-status", { detail: status }));
  }

  function clock(iso) {
    const when = new Date(iso);
    return isNaN(when) ? "" : when.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  function paintSignedIn() {
    const last = load(LAST_SYNC_KEY, "");
    paintStatus("synced", last ? "Synced " + clock(last) : "Signed in");
  }

  /* ---- merging -------------------------------------------------------------- */
  const level = record => (record && typeof record === "object" ? Number(record.l) || 0 : Number(record) || 0);
  const cleanDay = record => (record && typeof record === "object" && record.d) || "";

  /* The same rule as StudyPlanStore.better. */
  function planBetter(localStr, remoteStr) {
    if (localStr === undefined) return remoteStr;
    if (remoteStr === undefined) return localStr;
    const a = JSON.parse(localStr);
    const b = JSON.parse(remoteStr);
    const rank = r => (r && r.status === "done" ? 2 : 1);
    if (rank(a) !== rank(b)) return rank(a) > rank(b) ? localStr : remoteStr;
    const n = r => Number(r && r.n) || 0;
    if (n(a) !== n(b)) return n(a) > n(b) ? localStr : remoteStr;
    return String((a && a.at) || "") >= String((b && b.at) || "") ? localStr : remoteStr;
  }

  function better(localStr, remoteStr, key) {
    if (isPlan(key)) return planBetter(localStr, remoteStr);
    /* Two devices that changed the same entry: the later change stands. */
    if (isEdits(key)) {
      if (localStr === undefined || remoteStr === undefined) return localStr === undefined ? remoteStr : localStr;
      return String(JSON.parse(remoteStr).at || "") > String(JSON.parse(localStr).at || "") ? remoteStr : localStr;
    }
    if (localStr === undefined) return remoteStr;
    if (remoteStr === undefined) return localStr;
    const local = JSON.parse(localStr);
    const remote = JSON.parse(remoteStr);
    if (level(local) !== level(remote)) return level(local) > level(remote) ? localStr : remoteStr;
    return cleanDay(remote) > cleanDay(local) ? remoteStr : localStr;
  }

  function applyRows(rows, shadow) {
    const stores = new Map();
    const changed = new Set();
    let newest = load(CURSOR_KEY, "");
    rows.forEach(row => {
      if (!row || !row.store_key || row.item_id === undefined) return;
      if (row.updated_at && row.updated_at > newest) newest = row.updated_at;
      if (!stores.has(row.store_key)) stores.set(row.store_key, load(row.store_key, {}) || {});
      const store = stores.get(row.store_key);
      const known = shadow[row.store_key] || (shadow[row.store_key] = {});

      const localStr = store[row.item_id] === undefined ? undefined : JSON.stringify(store[row.item_id]);
      const remoteStr = row.record === null || row.record === undefined ? undefined : JSON.stringify(row.record);
      const shadowStr = known[row.item_id];

      let keep;
      if (localStr === shadowStr) keep = remoteStr;
      else if (shadowStr === undefined || isPlan(row.store_key)) keep = better(localStr, remoteStr, row.store_key);
      else keep = localStr;

      if (keep !== localStr) {
        if (keep === undefined) delete store[row.item_id];
        else store[row.item_id] = JSON.parse(keep);
        changed.add(row.store_key);
      }
      if (remoteStr === undefined) delete known[row.item_id];
      else known[row.item_id] = remoteStr;
    });

    changed.forEach(key => save(key, stores.get(key)));
    if (newest) save(CURSOR_KEY, newest);
    return [...changed];
  }

  async function pull(supa, shadow) {
    const cursor = load(CURSOR_KEY, "");
    const rows = [];
    for (let from = 0; ; from += PAGE_SIZE) {
      let query = supa.from(TABLE).select("store_key, item_id, record, updated_at")
        .order("updated_at").order("store_key").order("item_id")
        .range(from, from + PAGE_SIZE - 1);
      if (cursor) query = query.gte("updated_at", cursor);
      const { data, error } = await query;
      if (error) throw error;
      rows.push(...data);
      if (data.length < PAGE_SIZE) break;
    }

    return applyRows(rows, shadow);
  }

  async function push(supa, shadow, userId) {
    const rows = [];
    const settle = [];
    syncedKeys().forEach(key => {
      const store = load(key, {}) || {};
      const known = shadow[key] || {};
      const ids = new Set(Object.keys(store).concat(Object.keys(known)));
      ids.forEach(id => {
        const localStr = store[id] === undefined ? undefined : JSON.stringify(store[id]);
        if (localStr === known[id]) return;
        rows.push({ user_id: userId, store_key: key, item_id: id, record: localStr === undefined ? null : store[id] });
        settle.push([key, id, localStr]);
      });
    });
    for (let i = 0; i < rows.length; i += PUSH_CHUNK) {
      const { error } = await supa.from(TABLE).upsert(rows.slice(i, i + PUSH_CHUNK),
        { onConflict: "user_id,store_key,item_id" });
      if (error) throw error;
      settle.slice(i, i + PUSH_CHUNK).forEach(([key, id, localStr]) => {
        const known = shadow[key] || (shadow[key] = {});
        if (localStr === undefined) delete known[id];
        else known[id] = localStr;
      });
    }
    return rows.length;
  }

  /* ---- live updates via Supabase Realtime ----------------------------------
     Keeps stars and progress in step across open devices without reloading. */
  let realtimeChannel = null;
  let realtimeUserId = "";
  let realtimeSeen = false;
  let realtimeQueue = Promise.resolve();

  function stopRealtime() {
    if (!realtimeChannel) return;
    const ch = realtimeChannel;
    realtimeChannel = null;
    realtimeUserId = "";
    realtimeSeen = false;
    client().then(supa => supa.removeChannel(ch)).catch(() => {});
  }

  function handleRealtime(payload) {
    const row = payload && payload.eventType !== "DELETE" ? payload.new : null;
    if (!row || !isSynced(row.store_key)) return;
    realtimeQueue = realtimeQueue.then(async () => {
      if (running) { try { await running; } catch (_) {} }
      const shadow = load(SHADOW_KEY, {}) || {};
      const changed = applyRows([row], shadow);
      save(SHADOW_KEY, shadow);
      save(LAST_SYNC_KEY, new Date().toISOString());
      paintSignedIn();
      if (changed.length) announce(changed);
    });
  }

  async function startRealtime(userId) {
    if (!configured || !userId) return;
    if (realtimeChannel && realtimeUserId === userId) return;
    stopRealtime();
    try {
      const supa = await client();
      realtimeUserId = userId;
      realtimeSeen = false;
      realtimeChannel = supa
        .channel("progress-live-" + userId + "-" + Math.random().toString(36).slice(2, 8))
        .on("postgres_changes", {
          event: "*",
          schema: "public",
          table: TABLE,
          filter: "user_id=eq." + userId
        }, handleRealtime)
        .subscribe(state => {
          if (state === "SUBSCRIBED") {
            if (realtimeSeen) syncNow();
            realtimeSeen = true;
          }
        });
    } catch (error) {
      console.warn("[cloud-sync] realtime", error);
    }
  }

  /* ---- running a sync ------------------------------------------------------
     One at a time. A write that lands mid-sync asks for another round rather
     than starting a second one beside it. */
  let running = null;
  let again = false;

  async function syncNow() {
    if (running) { again = true; return running; }
    running = (async () => {
      const current = await session();
      if (!current) { stopRealtime(); paintStatus("signed-out", "Sign in"); return; }
      startRealtime(current.user.id);
      const supa = await client();
      paintStatus("syncing", "Syncing…");
      const shadow = load(SHADOW_KEY, {}) || {};
      try {
        const changed = await pull(supa, shadow);
        save(SHADOW_KEY, shadow);
        await push(supa, shadow, current.user.id);
        save(SHADOW_KEY, shadow);
        save(LAST_SYNC_KEY, new Date().toISOString());
        paintSignedIn();
        if (changed.length) announce(changed);
      } catch (error) {
        save(SHADOW_KEY, shadow);
        console.warn("[cloud-sync]", error);
        paintStatus("error", "Sync failed — retrying later");
      }
    })();
    try { await running; }
    finally {
      running = null;
      if (again) { again = false; syncNow(); }
    }
  }

  let pushTimer = null;
  function schedulePush() {
    if (!configured) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => { if (hasSavedSession()) syncNow(); }, 500);
  }

  /* ---- telling the page --------------------------------------------------- */
  function announce(keys) {
    const event = new CustomEvent("korean-cloud-sync", { detail: { keys }, cancelable: true });
    window.dispatchEvent(event);
  }

  /* ---- signing in and out ------------------------------------------------ */
  async function signIn(passcode) {
    const supa = await client();
    const emails = Array.isArray(config.accounts) && config.accounts.length
      ? config.accounts
      : [config.email];
    const password = String(passcode || "");
    let lastError = null;
    for (const email of emails) {
      const { data, error } = await supa.auth.signInWithPassword({ email, password });
      if (!error) {
        const normalizedEmail = String(email || "").toLowerCase();
        const defaultEmail = String(config.email || "").toLowerCase();
        const uid = data && data.user && data.user.id ? data.user.id : "";
        const prevUid = load(USER_KEY, "");
        if ((prevUid && uid && prevUid !== uid) || (!prevUid && normalizedEmail !== defaultEmail)) {
          clearAccountData();
        }
        if (uid) save(USER_KEY, uid);
        await syncNow();
        const defaultName = DEFAULT_PROFILE_NAMES[normalizedEmail];
        if (defaultName) {
          const prefs = load("korean.dashboard.v1", {}) || {};
          if (!prefs.name) {
            save("korean.dashboard.v1", Object.assign({}, prefs, { name: defaultName }));
            await syncNow();
          }
        }
        return;
      }
      lastError = error;
    }
    throw lastError;
  }

  /* Wipe the dev Admin account's cloud and local progress back to a fresh
     start with name "Admin". Refuses to run for any other account. */
  async function resetAccount() {
    if (!configured) return;
    const current = await session();
    if (!current || String(current.user.email || "").toLowerCase() !== ADMIN_EMAIL) {
      throw new Error("Reset is only available on the Admin dev profile.");
    }
    const supa = await client();
    const uid = current.user.id;
    const delProgress = await supa.from(TABLE).delete().eq("user_id", uid);
    if (delProgress.error) throw delProgress.error;
    const delEvents = await supa.from("study_events").delete().eq("user_id", uid);
    if (delEvents.error) throw delEvents.error;
    clearAccountData();
    save(USER_KEY, uid);
    save("korean.dashboard.v1", { name: "Admin" });
    await syncNow();
  }

  async function signOut() {
    stopRealtime();
    if (!configured) return;
    const supa = await client();
    await supa.auth.signOut();
    paintStatus("signed-out", "Sign in");
  }

  window.KoreanCloud = {
    configured, signIn, signOut, syncNow, session, client, hasSavedSession, privateAccess,
    isAdmin, userEmail, resetAccount,
    status: () => status
  };

  /* ---- when to sync ---------------------------------------------------------
     On load, when the tab is put away (so a run's stars leave before the
     phone sleeps), and when it comes back after a while (to collect what
     another device did meanwhile). */
  function start() {
    if (!configured) { paintStatus("off", "Sign in"); return; }
    if (!hasSavedSession()) { paintStatus("signed-out", "Sign in"); return; }
    const tok = savedToken();
    if (!load(USER_KEY, "") && tok && tok.user && tok.user.id) save(USER_KEY, tok.user.id);
    paintSignedIn();
    syncNow();
  }

  let hiddenAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (!configured || !hasSavedSession()) return;
    if (document.visibilityState === "hidden") {
      hiddenAt = Date.now();
      clearTimeout(pushTimer);
      syncNow();
    } else if (Date.now() - hiddenAt > 5000) {
      syncNow();
    }
  });

  /* Live updates across tabs on this browser: when another tab writes a
     synced key, notify this page the same way a cloud pull does. */
  window.addEventListener("storage", event => {
    if (!event.key || !isSynced(event.key)) return;
    announce([event.key]);
  });

  window.addEventListener("online", () => {
    if (configured && hasSavedSession()) syncNow();
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
