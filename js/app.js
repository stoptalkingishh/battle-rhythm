"use strict";

(function () {
  var EXTRA = window.BR_EXERCISE_EXTRAS || null;
  var EXTRA_EXERCISES = (EXTRA && Array.isArray(EXTRA.exercises)) ? EXTRA.exercises : [];
  var EX = (window.BR_EXERCISES || []).concat(window.BR_ATP_EXERCISES || []).concat(EXTRA_EXERCISES);
  var DOC = window.BR_DOCTRINE || {};
  var GUIDES = {};
  [window.BR_MOVEMENT_GUIDES || {}, (EXTRA && EXTRA.guides) || {}].forEach(function (map) {
    Object.keys(map).forEach(function (id) { GUIDES[id] = map[id]; });
  });

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var KEYS = { sessions: "br_sessions", regiments: "br_regiments", logs: "br_tracker", aft: "br_aft_results", trackerActive: "br_tracker_active", bwGoal: "br_bw_goal" };
  var TS = window.BRTrackerSchema || {};
  var AFT_RESULTS = window.BRAFTResults || null;
  var TRACKER_SCHEMA = (TS && TS.SCHEMA_VERSION) || 2;
  var TS_OK = TS && typeof TS.newEntry === "function";

  /* openGym-adoption modules (load lazily; view guards for their absence). */
  var SET_H = window.BR_SET_HISTORY || null;
  var ONE_RM = window.BR_ONE_RM || null;
  var MUSC = window.BR_MUSCLE_GROUPS || null;
  var ADAPT = window.BR_HISTORY_ADAPTER || null;
  var PROG = window.BR_PROGRESSION || null;
  var WLOCK = window.BR_WAKELOCK || null;
  var HEAT = window.BR_HEATMAP || null;
  var PLAN = window.BR_PLAN_SHARE || null;
  var PROGRAMS = window.BR_PRESET_PROGRAMS || null;
  var REC = window.BR_RECOVERY || null;
  var BW = window.BR_BODYWEIGHT || null;
  var SS = window.BR_SUPERSETS || null;
  var WP = window.BR_WEEKLY_PLAN || null;
  var FP = window.BR_FREESTYLE_PREFILL || null;
  var CUST = window.BR_CUSTOM || null;
  var NOTIF = window.BR_NOTIFICATIONS || null;
  var CHART = window.BRChart || null;
  var DOM_ATTRS = window.BR_DOM_ATTRS || null;
  var FILTERS = window.BR_FILTERS || null;
  var TEXT = window.BR_SESSION_TEXT || null;
  var CAPABILITIES = window.BR_CAPABILITIES || null;
  var DATA = window.BR_DATA_EXPORT || null;
  var DRIVE_STATUS = window.BR_DRIVE_STATUS || null;
  var REGANA = window.BR_REGIMENT_ANALYTICS || null;
  var I18N = window.BR_I18N || null;
  /* Field-parity helpers (PWA, focus runner, plate maths, lane card). */
  var FOCUS = window.BR_FOCUS_SESSION || null;
  var PLATE = window.BR_PLATE_MATH || null;
  /* Remaining parity modules: set types, PR records, calculators, importers,
   * body-map builder, training cycles and the local coach. */
  var SET_TYPES = window.BR_SET_TYPES || null;
  var PR_RECORDS = window.BR_PR_RECORDS || null;
  var CALCS = window.BR_CALCULATORS || null;
  var IMPORTERS = window.BR_IMPORTERS || null;
  var BODY_BUILDER = window.BR_BODY_BUILDER || null;
  var CYCLES = window.BR_TRAINING_CYCLES || null;
  var COACH = window.BR_LOCAL_COACH || null;
  var CT = window.BR_CIRCUIT_TIMER || null;
  var QR = window.BR_QR || null;
  var TI = window.BR_TRAINING_INSIGHTS || null;
  var SB = window.BR_STRUCTURAL_BALANCE || null;
  var SP = window.BR_SESSION_PICKER || null;
  /* -- localization (#20) ------------------------------------------------
   * The lookup seam. t() falls back to the English catalog key-by-key and
   * finally to the key itself, so a missing translation degrades to English or
   * a visible key - never to a blank string. If the module failed to load we
   * fall back to identity so the UI still renders copy.
   */
  var LOCALE_KEY = "br_locale";
  /* The catalog's own default, so the fallback below works even if the i18n
   * module failed to load. Kept in sync with BR_I18N.DEFAULT_LOCALE. */
  var I18N_DEFAULT = "en";
  function t(key, vars) {
    if (!I18N) return vars && vars.default ? vars.default : key;
    return I18N.t(key, vars);
  }
  /* Monday-first weekday name for the current locale. */
  function weekdayName(wd) { return t("weekday." + wd); }

  /* Static HTML chrome carries data-i18n / data-i18n-placeholder /
   * data-i18n-aria / data-i18n-title keys; re-apply on every locale switch. */
  function applyStaticTranslations() {
    if (I18N) document.documentElement.lang = I18N.getLocale();
    $$("[data-i18n]").forEach(function (node) {
      var key = node.getAttribute("data-i18n");
      if (key) node.textContent = t(key);
    });
    $$("[data-i18n-placeholder]").forEach(function (node) {
      var key = node.getAttribute("data-i18n-placeholder");
      if (key) node.setAttribute("placeholder", t(key));
    });
    $$("[data-i18n-aria]").forEach(function (node) {
      var key = node.getAttribute("data-i18n-aria");
      if (key) node.setAttribute("aria-label", t(key));
    });
    $$("[data-i18n-title]").forEach(function (node) {
      var key = node.getAttribute("data-i18n-title");
      if (key) node.setAttribute("title", t(key));
    });
    document.title = t("ui.docTitle");
  }

  function currentLocale() { return I18N ? I18N.getLocale() : I18N_DEFAULT; }
  function setLocale(tag) {
    if (!I18N) return;
    I18N.setLocale(tag);
    store(LOCALE_KEY, I18N.getLocale());
    applyStaticTranslations();
    renderWeeklyPlan();
    refreshView();
  }
  

  var COMPONENTS = {
    "muscular-strength": { label: "Muscular Strength", badge: "badge-ms" },
    "muscular-endurance": { label: "Muscular Endurance", badge: "badge-me" },
    "aerobic-endurance": { label: "Aerobic Endurance", badge: "badge-ae" },
    "anaerobic-endurance": { label: "Anaerobic Endurance", badge: "badge-an" },
    "power": { label: "Power", badge: "badge-pw" },
    "mobility-stability": { label: "Mobility & Stability", badge: "badge-mo" }
  };

  var PHASE_ORDER = ["prep", "activity", "recovery"];
  var PHASE_LABEL = { prep: "Preparation", activity: "Activity", recovery: "Recovery" };

  /* The machine vocabulary lives in js/data/session-text.js, which both prints
     * the label ("machine: Barbell rig") and feeds this select. Read it from
     * there so the two cannot drift. */
    var MACHINE_OPTIONS = (TEXT && TEXT.MACHINE_OPTIONS) || [];

  var STATE = {
    view: "home",
    filter: { q: "", component: "all", aft: "all", equipment: "all" },
    session: null,
    sessionReadOnly: false,
    regiment: null,
    regimentAnalytics: "",   /* id of the regiment shown in Progress > Block analytics */
    groupFilter: null,
    editingGroup: null,
    date: todayStr(),
    /* null = full checklist; { index } = one-step-at-a-time focus runner. */
    focus: null,
    libraryLimit: 24,
    librarySig: "",
    builderTab: "sessions",
    trackerTool: "stopwatch",
    routineQuery: "",
    routineCategory: "all",
    sessionsQuery: "",
    sessionsCategory: "all",
    progressTab: "overview"
  };

  /* Persisted user preferences (br_settings), with safe defaults. */
  var SETTINGS_DEFAULTS = { unit: "lb", formula: "epley", effortScale: "both", weekStartsOn: "monday", theme: "dark", accent: "gold" };
  var THEME_CHOICES = ["dark", "light", "system"];
  var ACCENT_CHOICES = ["gold", "blue", "green", "red", "purple", "teal", "orange", "pink"];
  function getSettings() {
    var raw = load("br_settings", {});
    var out = {};
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      Object.keys(raw).forEach(function (k) {
        if (typeof raw[k] === "string" || typeof raw[k] === "number" || typeof raw[k] === "boolean") out[k] = raw[k];
      });
    }
    out.unit = out.unit === "kg" ? "kg" : "lb";
    out.formula = ["epley", "brzycki", "lombardi"].indexOf(out.formula) !== -1 ? out.formula : SETTINGS_DEFAULTS.formula;
    out.effortScale = ["both", "rpe", "rir", "none"].indexOf(out.effortScale) !== -1 ? out.effortScale : SETTINGS_DEFAULTS.effortScale;
    out.weekStartsOn = out.weekStartsOn === "sunday" ? "sunday" : "monday";
    out.theme = THEME_CHOICES.indexOf(out.theme) !== -1 ? out.theme : SETTINGS_DEFAULTS.theme;
    out.accent = ACCENT_CHOICES.indexOf(out.accent) !== -1 ? out.accent : SETTINGS_DEFAULTS.accent;
    return out;
  }
  function saveSettingsPatch(patch) {
    var s = getSettings();
    Object.keys(patch || {}).forEach(function (k) { s[k] = patch[k]; });
    store("br_settings", s);
    return s;
  }

  /* Body-map builder selection and rotation planner drafts (session-local). */
  var BODY_MAP = { view: "front", selected: [] };
  var ROTATION = { name: "", selected: {}, weeks: 4, deloadEvery: 4, includeWeekends: false, taper: false };
  var CALC_CURRENT = "one-rm";
  var CALC_VALUES = {};
  var installPromptEvent = null;
  var FREESTYLE = { open: false, picks: [] };
  var CIRCUIT = { inputs: { rounds: "3", work: "45 sec", rest: "30 sec" }, plan: null, elapsed: 0, startedAt: 0, running: false, timerId: null, sessionId: null };

  var STOPWATCH = { elapsed: 0, startedAt: 0, frame: null, laps: [], running: false };

  /* Reusable guided-workout timers. TIMER_CREATE inits a widget (js/timer.js)
   * per item; activeTimers lets us tear down every instance when the tracker
   * re-renders so intervals never leak or run against detached DOM. */
  var TIMER_CORE = window.BRTimerCore || null;
  var TIMER_CREATE = (window.BRTimer && typeof window.BRTimer.create === "function") ? window.BRTimer.create : null;
  var activeTimers = [];

  /* All app data lives as plaintext JSON in localStorage. Data safety comes
   * from Google Drive backup (js/cloud.js) rather than encryption at rest —
   * same trade-off as the openquiz sibling app. */
  function store(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    if (window.BRCloud && window.BRCloud.isActive()) {
      try { window.BRCloud.mirror(key); } catch (e) {}
    }
  }
  function load(key, def) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? def : v; } catch (e) { return def; }
  }
  function unstore(key) { try { localStorage.removeItem(key); } catch (e) {} }
  function uid() { return "id" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function todayStr() {
    var d = new Date();
    var m = ("0" + (d.getMonth() + 1)).slice(-2);
    var day = ("0" + d.getDate()).slice(-2);
    return d.getFullYear() + "-" + m + "-" + day;
  }
  function fmtDate(iso) {
    if (!iso) return "";
    var p = iso.split("-");
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months[(+p[1]) - 1] + " " + (+p[2]) + ", " + p[0];
  }
  function stripQuotes(str) {
    var s = String(str || "").replace(/[“”„‟"]/g, "").replace(/\s{2,}/g, " ").trim();
    return s.replace(/^([a-z])/, function (m) { return m.toUpperCase(); });
  }
  function stripPar(str) {
    return String(str || "")
      .replace(/^\[PAR\] ?/g, "")
      .replace(/\[PAR\] ?/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim();
  }
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] == null) return;
        if (k === "class") node.className = attrs[k];
        else if (k === "html") node.innerHTML = attrs[k];
        else if (k === "text") node.textContent = attrs[k];
        else if (k.indexOf("on") === 0) node.addEventListener(k.slice(2), attrs[k]);
        else if (DOM_ATTRS) DOM_ATTRS.apply(node, k, attrs[k]);
        else node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }
  var COMPONENT_KEYS = {
    "muscular-strength": "component.muscularStrength",
    "muscular-endurance": "component.muscularEndurance",
    "aerobic-endurance": "component.aerobicEndurance",
    "anaerobic-endurance": "component.anaerobicEndurance",
    "power": "component.power",
    "mobility-stability": "component.mobilityStability"
  };
  function badge(component) {
    var c = COMPONENTS[component];
    if (!c) return el("span", { class: "badge", text: component });
    return el("span", { class: "badge " + c.badge, text: componentLabel(component) });
  }
  function tag(text) { return el("span", { class: "tags", text: text }); }
  function componentLabel(id) {
    var c = COMPONENTS[id];
    return c ? t(COMPONENT_KEYS[id] || ("component." + id), { default: c.label }) : id;
  }
  function sourceLabel(ex) {
    var s = ex.source || "";
    /* A custom exercise carries no citation by construction (js/data/
     * custom-exercises.js forces source to "custom" and citation to ""), so it
     * must never fall through to a label implying doctrinal provenance. */
    if (s === "custom") return t("source.custom", { default: "Custom — your own entry" });
    if (s.indexOf("QUOTE") === 0) return t("source.quoted", { default: "Doctrinal - quoted" });
    if (s.indexOf("FIELD LIBRARY") === 0) return t("source.fieldLibrary", { default: "Field library" });
    if (s.indexOf("PAR - adapted") === 0) return t("source.adapted", { default: "Adapted / common H2F practice" });
    if (s.indexOf("PAR") === 0) return t("source.paraphrased", { default: "Paraphrased from doctrine" });
    return t("source.reference", { default: "Reference" });
  }
  function rowEl(icon, title, sub, actions) {
    var act = actions || [];
    var kids = [el("div", { class: "lead" }, [icon])];
    var contentKids = [Array.isArray(title) ? el("h4", {}, title) : el("h4", { text: title })];
    if (sub) contentKids.push(el("p", { class: "card-muted", style: "margin:0;font-size:.78rem;", text: sub }));
    kids.push(el("div", { class: "content" }, contentKids));
    if (act.length) kids.push(el("div", { class: "actions", style: "display:flex;gap:6px;flex-wrap:wrap;" }, act));
    return el("div", { class: "list-item" }, kids);
  }

  var drawerOpen = false;

  function openDrawer() {
    var drawer = $("#nav-drawer"), overlay = $("#drawer-overlay"), btn = $("#menu-btn");
    if (!drawer || !overlay || drawerOpen) return;
    drawerOpen = true;
    drawer.classList.remove("hidden");
    overlay.classList.remove("hidden");
    if (btn) btn.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");
    var target = drawer.querySelector(".drawer-link.active") || drawer.querySelector(".drawer-link") || $("#drawer-close");
    if (target && typeof target.focus === "function") target.focus();
  }

  function closeDrawer(restoreFocus) {
    if (!drawerOpen) return;
    drawerOpen = false;
    var drawer = $("#nav-drawer"), overlay = $("#drawer-overlay"), btn = $("#menu-btn");
    if (drawer) drawer.classList.add("hidden");
    if (overlay) overlay.classList.add("hidden");
    if (btn) {
      btn.setAttribute("aria-expanded", "false");
      if (restoreFocus !== false && typeof btn.focus === "function") btn.focus();
    }
    document.body.classList.remove("drawer-open");
  }

  var toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) toastEl = $("#toast");
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  function nav(name, opts) {
    STATE.view = name;
    $$(".view").forEach(function (v) { v.classList.toggle("active", v.dataset.view === name); });
    $$(".nav-btn").forEach(function (b) {
      var active = b.dataset.view === name;
      b.classList.toggle("active", active);
      if (active) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    $$(".bottom-nav-btn").forEach(function (b) {
      var active = b.dataset.view === name;
      b.classList.toggle("active", active);
      if (active) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    $$(".drawer-link").forEach(function (b) {
      var active = b.dataset.view === name;
      b.classList.toggle("active", active);
      if (active) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    if (drawerOpen) closeDrawer();
    window.scrollTo(0, 0);
    if (name === "home") renderHome();
    else if (name === "library") renderLibrary();
    else if (name === "builder") {
      if (STATE.session) STATE.builderTab = "sessions";
      renderBuilder();
    }
    else if (name === "tracker") { renderTracker(); setTrackerTool(STATE.trackerTool); }
    else if (name === "doctrine") renderDoctrine();
    else if (name === "progress") renderProgress();
    try {
      if (window.location.hash !== "#" + name) {
        if (opts && opts.replace) history.replaceState(null, "", "#" + name);
        else history.pushState(null, "", "#" + name);
      }
    } catch (e) {}
  }
  function initialView() {
    var h = (window.location.hash || "").replace("#", "");
    var valid = ["home", "library", "builder", "tracker", "doctrine", "progress"];
    return valid.indexOf(h) !== -1 ? h : "home";
  }

  /* ==================== COPY TO NOTES ==================== */

  var copyModalText = "";
  var modalStack = [];
  var lastModalFocus = null;
  var lastModalTrigger = null;
  var modalIsolated = [];
  var PICKER = { mode: "start", weekday: null, selectedId: "", query: "", category: "all", onPick: null };

  function hasOpenModal() {
    return modalStack.length > 0 || $$(".modal").some(function (modal) { return !modal.classList.contains("hidden"); });
  }
  function rememberModalFocus() {
    if (!hasOpenModal()) lastModalFocus = document.activeElement;
  }
  function modalFocusable(modal) {
    if (!modal) return [];
    return $$("button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])", modal)
      .filter(function (node) { return node.tabIndex >= 0 && (node.offsetParent !== null || node === document.activeElement); });
  }
  function restoreModalIsolation() {
    modalIsolated.forEach(function (item) {
      item.node.inert = item.inert || false;
      if (item.ariaHidden === null) item.node.removeAttribute("aria-hidden");
      else item.node.setAttribute("aria-hidden", item.ariaHidden);
    });
    modalIsolated = [];
  }
  function isolateModalBackground(modal) {
    restoreModalIsolation();
    if (!modal) return;
    Array.prototype.slice.call(document.body.children).forEach(function (node) {
      if (node === modal || node.id === "toast" || node.id === "print-area" ||
          node.id === "nav-drawer" || node.id === "drawer-overlay" || node.tagName === "SCRIPT") return;
      modalIsolated.push({ node: node, inert: node.inert, ariaHidden: node.getAttribute("aria-hidden") });
      node.inert = true;
      node.setAttribute("aria-hidden", "true");
    });
  }
  function modalTrigger() {
    var active = document.activeElement;
    if (lastModalTrigger && document.contains(lastModalTrigger) && lastModalTrigger.offsetParent !== null) return lastModalTrigger;
    if (!active || active === document.body || active.offsetParent === null) return $("#menu-btn") || active;
    return active;
  }
  /* Central modal open/close: supports nested dialogs, remembers the trigger
   * for each layer, marks the rest of the app inert + aria-hidden, locks body
   * scroll, focuses the first useful control, and restores focus as layers close. */
  function showModal(modal, focusTarget) {
    if (!modal) return;
    var already = modalStack.some(function (entry) { return entry.modal === modal; });
    if (!already) {
      var trigger = modalTrigger();
      modalStack.push({ modal: modal, trigger: trigger });
      if (modalStack.length === 1) lastModalFocus = trigger;
    }
    modal.classList.remove("hidden");
    modal.removeAttribute("aria-hidden");
    isolateModalBackground(modal);
    document.body.classList.add("modal-open");
    var target = focusTarget || modal.querySelector("[autofocus]") || modalFocusable(modal)[0];
    if (target && typeof target.focus === "function") {
      try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
    }
  }
  function focusIfVisible(node) {
    if (!node || typeof node.focus !== "function" || !document.contains(node) || node.offsetParent === null) return false;
    try { node.focus({ preventScroll: true }); } catch (e) { try { node.focus(); } catch (err) {} }
    return true;
  }
  function hideModal(modal, restoreFocus) {
    if (!modal) return;
    var idx = -1;
    for (var i = 0; i < modalStack.length; i++) if (modalStack[i].modal === modal) { idx = i; break; }
    var entry = idx !== -1 ? modalStack.splice(idx, 1)[0] : null;
    modal.classList.add("hidden");
    modal.setAttribute("aria-hidden", "true");
    if (modalStack.length) {
      var top = modalStack[modalStack.length - 1].modal;
      isolateModalBackground(top);
      document.body.classList.add("modal-open");
      if (restoreFocus !== false && entry) focusIfVisible(entry.trigger);
      return;
    }
    restoreModalIsolation();
    document.body.classList.remove("modal-open");
    lastModalFocus = null;
    lastModalTrigger = null;
    if (restoreFocus !== false && entry) focusIfVisible(entry.trigger);
  }

  function openCopyModal(text) {
    copyModalText = text;
    $("#copy-area").textContent = text;
    showModal($("#copy-modal"), $("#copy-btn"));
  }
  function closeCopyModal() {
    hideModal($("#copy-modal"));
  }

  function doCopy(text) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); toast("Copied to clipboard"); }
      catch (e) { toast("Copy failed - select the text manually"); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast("Copied to clipboard"); }, fallback);
    } else fallback();
  }

  /* ==================== PLAIN-TEXT EXPORT (js/data/session-text.js) ==================== */

  /* The serialisers and the machine vocabulary now live in the module. What
   * stays here is the app-side context: the lookups they need, and the
   * signatures the call sites already use. */
  function textCtx() {
    return {
      component: componentLabel,
      source: sourceLabel,
      phaseOrder: PHASE_ORDER,
      phaseLabels: PHASE_LABEL,
      /* Built-in library only, matching what these serialisers resolved before
       * they moved: exerciseById() also sees the custom library. */
      findExercise: function (id) { return EX.find(function (e) { return e.id === id; }); },
      actualSummary: function (r) { return (TS_OK && TS.actualSummary) ? TS.actualSummary(r) : ""; }
    };
  }

  function itemText(item) {
    var base = TEXT.itemText(item);
    if (item && item.setType && item.setType !== "normal" && SET_TYPES) {
      return (base ? base + ", " : "") + "set: " + SET_TYPES.labelOf(item.setType);
    }
    return base;
  }
  function exercisePlainText(ex) { return TEXT.exercisePlainText(ex, textCtx()); }
  function drillPlainText(drill) { return TEXT.drillPlainText(drill); }
  function sessionPlainText(s, dateLabel) {
    var ctx = textCtx();
    ctx.dateLabel = dateLabel;
    return TEXT.sessionPlainText(s, ctx);
  }
  function trackedSessionPlainText(s, date, entry) {
    var ctx = textCtx();
    /* The date label has to reach the context: the serialiser places the
     * tracker status line relative to the header the date produces, exactly
     * as it did before the extraction. */
    ctx.dateLabel = fmtDate(date);
    return TEXT.trackedSessionPlainText(s, ctx.dateLabel, entry, ctx);
  }

  function regimentPlainText(r) { return TEXT.regimentPlainText(r, load(KEYS.sessions, [])); }

  /* ==================== BODY WEIGHT + WEEKLY PLAN (openGym adoption) ==================== */

  function loadBW() { return (load("br_bodyweight", []) || []).map(function (e) { return BW.make(e); }).filter(Boolean); }
  function saveBW(v) { store("br_bodyweight", v); }
  function getBWGoal() { return BW ? BW.normalizeGoal(load(KEYS.bwGoal, null)) : null; }
  function saveBWGoal(g) { store(KEYS.bwGoal, BW ? BW.normalizeGoal(g) : g); }
  function clearBWGoal() { unstore(KEYS.bwGoal); }

  function renderBodyWeight() {
    var host = $("#home-bodyweight");
    if (!host) return;
    host.innerHTML = "";
    if (!BW || !CHART) { host.appendChild(el("p", { class: "card-muted", text: t("bw.moduleMissing") })); return; }
    var entries = loadBW();
    var goal = getBWGoal();
    var unit = (goal && goal.unit) || getSettings().unit || "lb";
    var deltas = BW.withDeltas(entries, goal);
    var cur = deltas.length ? deltas[deltas.length - 1] : null;

    var top = el("div", { style: "display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;" });
    top.appendChild(el("strong", { text: cur ? t("bw.current", { weight: cur.weight, unit: cur.unit || unit }) : t("bw.noWeighIns") }));
    if (goal) top.appendChild(el("span", { class: "tags", text: t("bw.goalTag", { weight: goal.weight, unit: goal.unit || unit }) }));
    if (goal && cur) top.appendChild(el("span", { class: "tags", style: "color:" + (BW.towardGoal(goal, cur.weight, cur.change || 0) ? "var(--ok)" : "var(--warn)") + ";", text: t("bw.trackTag") }));
    host.appendChild(top);

    var chartBox = el("div", {});
    var points = BW.series(entries);
    if (points.length) CHART.lineChart(chartBox, { points: points, h: 130, unit: unit, goal: goal ? goal.weight : null });
    else chartBox.appendChild(el("p", { class: "card-muted", text: t("bw.trendHint") }));
    host.appendChild(chartBox);

    var status = el("p", { class: "card-muted bw-status", id: "bw-status", role: "status", "aria-live": "polite", style: "margin:8px 0 0;font-size:.76rem;" });
    function setBwStatus(msg, invalid) {
      status.textContent = msg || "";
      status.classList.toggle("error-text", !!invalid);
    }
    var dateIn = el("input", { class: "input", id: "bw-date", type: "date", value: todayStr() });
    var weightIn = el("input", { class: "input", id: "bw-weight", type: "number", step: "0.1", placeholder: t("field.weight") });
    var unitSel = el("select", { class: "select", id: "bw-unit" });
    ["lb", "kg"].forEach(function (u) { unitSel.appendChild(el("option", { value: u, text: u, selected: u === unit ? "selected" : null })); });
    var noteIn = el("input", { class: "input", id: "bw-note", type: "text" });
    var logBtn = el("button", { class: "btn btn-gold btn-sm", id: "bw-log-btn", type: "button", text: t("bw.log") });
    logBtn.addEventListener("click", function () {
      var rec = BW.make({ date: dateIn.value, weight: weightIn.value, unit: unitSel.value, note: noteIn.value });
      if (!rec) {
        weightIn.setAttribute("aria-invalid", "true");
        weightIn.focus();
        setBwStatus(t("toast.bwInvalid"), true);
        return;
      }
      weightIn.removeAttribute("aria-invalid");
      var r = BW.upsert(loadBW(), rec);
      if (!r.changed) {
        weightIn.setAttribute("aria-invalid", "true");
        weightIn.focus();
        setBwStatus(t("toast.bwInvalid"), true);
        return;
      }
      saveBW(r.list); renderBodyWeight();
      var st = $("#bw-status"); if (st) st.textContent = t("toast.bwLogged");
      toast(t("toast.bwLogged"));
    });
    function bwField(id, labelText, control, extraClass) {
      return el("div", { class: "field " + (extraClass || "") }, [
        el("label", { class: "field-label", for: id, text: labelText }),
        control
      ]);
    }
    var logGrid = el("div", { class: "bw-log-grid" }, [
      bwField("bw-date", t("ui.date"), dateIn, "bw-date-field"),
      bwField("bw-weight", t("field.weight"), weightIn, "bw-weight-field"),
      bwField("bw-unit", t("ui.weightUnit"), unitSel, "bw-unit-field"),
      bwField("bw-note", t("bw.notePh"), noteIn, "bw-note-field"),
      logBtn
    ]);
    host.appendChild(logGrid);
    host.appendChild(status);

    var goalIn = el("input", { class: "input", id: "bw-goal", type: "number", step: "0.1", placeholder: goal ? String(goal.weight) : t("bw.goalPh") });
    var goalLabel = el("label", { class: "field-label", for: "bw-goal", text: t("bw.goalPh") + " (" + unit + ")" });
    unitSel.addEventListener("change", function () { goalLabel.textContent = t("bw.goalPh") + " (" + unitSel.value + ")"; });
    var goalSet = el("button", { class: "btn btn-ghost btn-sm", id: "bw-goal-set", type: "button", text: goal ? t("bw.updateGoal") : t("bw.setGoal") });
    goalSet.addEventListener("click", function () {
      var v = parseFloat(goalIn.value);
      if (!isFinite(v) || v <= 0) {
        goalIn.setAttribute("aria-invalid", "true");
        goalIn.focus();
        setBwStatus(t("toast.bwGoalInvalid"), true);
        return;
      }
      goalIn.removeAttribute("aria-invalid");
      saveBWGoal({ weight: v, unit: unitSel.value }); renderBodyWeight();
      var st = $("#bw-status"); if (st) st.textContent = t("toast.bwGoalSet");
      toast(t("toast.bwGoalSet"));
    });
    var goalClear = el("button", { class: "btn btn-ghost btn-sm", id: "bw-goal-clear", type: "button", text: t("bw.clearGoal"), style: goal ? "" : "display:none;" });
    goalClear.addEventListener("click", function () { clearBWGoal(); renderBodyWeight(); });
    host.appendChild(el("div", { class: "bw-goal-row" }, [
      el("div", { class: "field bw-goal-field" }, [goalLabel, goalIn]),
      goalSet,
      goalClear
    ]));

    var recents = deltas.slice(-4).reverse();
    if (recents.length) {
      var list = el("div", { class: "list", style: "margin-top:8px;" });
      recents.forEach(function (e) {
        var delta = (e.change != null && Math.abs(e.change) > 0.001) ? (e.change > 0 ? "+" + e.change : e.change) : "";
        var toward = (e.change != null && goal) ? BW.towardGoal(goal, e.weight, e.change) : null;
        list.appendChild(el("div", { class: "list-item", style: "display:flex;justify-content:space-between;align-items:center;" }, [
          el("span", { text: e.date + " — " + e.weight + " " + (e.unit || unit) }),
          el("span", { text: delta + (toward === null ? "" : (toward ? "  " + t("bw.toward") : "  " + t("bw.away"))), style: "color:" + (toward ? "var(--ok)" : "var(--text-muted)") + ";" })
        ]));
      });
      host.appendChild(list);
    }
  }

  function sessionName(ref) {
    var s = getSessions().find(function (x) { return x.id === ref; });
    return s ? displaySessionTitle(s) : ref;
  }
  function saveWeek(p) { store("br_week", p); }

  var LANGUAGE_LABELS = { en: "English", es: "Español", fr: "Français", de: "Deutsch", pt: "Português" };
  function populateLanguageSelect() {
    if (!I18N) return;
    var sel = $("#settings-language");
    if (!sel) return;
    sel.innerHTML = "";
    I18N.locales().forEach(function (tag) {
      sel.appendChild(el("option", { value: tag, text: LANGUAGE_LABELS[tag] || tag, selected: tag === currentLocale() ? "selected" : null }));
    });
    sel.value = currentLocale();
  }

  function renderWeeklyPlan() {
    var host = $("#home-weekly");
    if (!host) return;
    host.innerHTML = "";
    if (!WP || !getSessions().length) { host.appendChild(el("p", { class: "card-muted", text: t("weekly.noModule") })); return; }
    var plan = load("br_week", {});
    var sessions = getSessions();
    var today = WP.activeFor(plan, todayStr());
    host.appendChild(el("p", { class: "card-muted", style: "margin:0 0 10px;", text: today ? t("weekly.today", { name: sessionName(today) }) : t("weekly.nothingToday") }));
    var rows = [];
    [0, 1, 2, 3, 4, 5, 6].forEach(function (wd) {
      var ref = plan ? plan[wd] : undefined;
      var current = sessions.filter(function (x) { return x.id === ref; })[0] || null;
      var sel = el("select", {
        class: "select select-hidden", id: "week-plan-" + wd, tabindex: "-1", "aria-hidden": "true"
      });
      sel.appendChild(el("option", { value: "", text: t("weekly.noSession") }));
      sessions.forEach(function (s) { sel.appendChild(el("option", { value: s.id, text: s.name, selected: s.id === ref ? "selected" : null })); });
      sel.addEventListener("change", function () {
        var p = sel.value ? WP.assign(plan, wd, sel.value) : WP.clear(plan, wd);
        saveWeek(p); renderWeeklyPlan(); renderTodayHub(activityWorkouts());
      });
      var currentParts = current ? sessionTitleParts(current) : null;
      var pick = el("button", {
        class: "week-plan-pick" + (current ? "" : " is-empty"), type: "button", id: "week-plan-btn-" + wd,
        "aria-labelledby": "week-day-" + wd + " week-plan-btn-" + wd + "-name",
        "aria-haspopup": "dialog"
      });
      pick.appendChild(el("span", { class: "week-plan-pick-copy" }, [
        el("strong", { class: "week-plan-pick-name", id: "week-plan-btn-" + wd + "-name", text: current ? currentParts.title : t("weekly.noSession") }),
        el("span", { class: "week-plan-pick-meta", text: current
          ? [currentParts.ref, current.duration + " min", componentLabel(current.focus), sessionCount(current) + " " + t("tracker.items")].filter(Boolean).join(" \u00b7 ")
          : t("weekly.chooseSession") })
      ]));
      pick.appendChild(el("span", {
        class: "week-plan-pick-chevron", "aria-hidden": "true",
        html: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>'
      }));
      pick.addEventListener("click", function () {
        openWeeklyPicker(wd, pick.id);
      });
      rows.push(el("div", { class: "week-plan-row" }, [
        el("span", { class: "week-plan-label", id: "week-day-" + wd, text: weekdayName(wd) }), pick, sel
      ]));
    });
    host.appendChild(el("div", { class: "week-plan-grid" }, rows));

    var busy = WP.weekdays(plan);
    if (busy.length) {
      var fromSel = el("select", {
        class: "select", id: "week-move-from", style: "min-width:120px;",
        "aria-label": t("weekly.moveFrom")
      });
      busy.forEach(function (wd) { fromSel.appendChild(el("option", { value: String(wd), text: weekdayName(wd) + " (" + sessionName(plan[wd]) + ")" })); });
      var toSel = el("select", {
        class: "select", id: "week-move-to", style: "min-width:120px;",
        "aria-label": t("weekly.moveTo")
      });
      [0, 1, 2, 3, 4, 5, 6].forEach(function (wd) { toSel.appendChild(el("option", { value: String(wd), text: weekdayName(wd) })); });
      var mv = el("button", { class: "btn btn-ghost btn-sm", id: "week-move-btn", type: "button", text: t("weekly.reschedule") });
      mv.addEventListener("click", function () {
        var res = WP.move(load("br_week", {}), Number(fromSel.value), Number(toSel.value));
        if (!res.ok) { toast(t("weekly.moveFailed", { reason: res.reason })); return; }
        saveWeek(res.plan); renderWeeklyPlan(); renderTodayHub(activityWorkouts()); toast(t("weekly.rescheduled"));
        focusIfVisible($("#week-move-btn"));
      });
      host.appendChild(el("div", { class: "week-reschedule-row" }, [
        el("span", { class: "card-muted", text: t("weekly.rescheduleLabel") }), fromSel, el("span", { text: "→", "aria-hidden": "true" }), toSel, mv
      ]));
    }
  }

  function openWeeklyPicker(weekday, returnFocusId) {
    if (!WP) return;
    openSessionPicker({
      mode: "schedule", weekday: weekday, selectedId: load("br_week", {})[weekday] || "",
      onPick: function (id) {
        var plan = load("br_week", {});
        saveWeek(id ? WP.assign(plan, weekday, id) : WP.clear(plan, weekday));
        renderWeeklyPlan();
        renderTodayHub(activityWorkouts());
        if (id) toast(t("weekly.scheduledToast", { name: sessionName(id) }));
        return document.getElementById(returnFocusId);
      }
    });
  }

  function focusWeeklySchedule() {
    var host = $("#home-weekly-section") || $("#home-weekly");
    if (!host) return;
    var wd = (WP && WP.weekdayFor) ? WP.weekdayFor(todayStr()) : 0;
    var pick = $("#week-plan-btn-" + wd);
    if (focusIfVisible(pick)) {
      pick.scrollIntoView({ block: "center" });
    } else {
      host.scrollIntoView({ block: "start" });
    }
  }

  /* ==================== HOME ==================== */

  function renderNotifications() {
    var host = $("#home-notifications");
    if (!host) return;
    host.innerHTML = "";
    if (!NOTIF || !WP) return;
    var plan = load("br_week", {});
    var sessions = getSessions();
    var logs = getLogs();
    var loggedDates = Object.keys(logs).filter(function (d) { return d !== "schemaVersion"; });
    var missed = NOTIF.missedSessions(plan, todayStr(), loggedDates, sessions);
    if (!missed || !missed.length) return;
    var missedGroups = {};
    missed.forEach(function (m) {
      var key = m.ref || m.name || "";
      if (!missedGroups[key]) missedGroups[key] = { name: sessionName(m.ref) || m.name || m.ref, days: [] };
      if (missedGroups[key].days.indexOf(m.weekdayName) === -1) missedGroups[key].days.push(m.weekdayName);
    });
    var missedText = Object.keys(missedGroups).map(function (k) {
      return missedGroups[k].name + " (" + missedGroups[k].days.join(", ") + ")";
    }).join("; ");
    var titleKey = missed.length === 1 ? "notif.missedTitleOne" : "notif.missedTitleMany";
    host.appendChild(el("div", { class: "card", style: "border-color:var(--warn);" }, [
      el("h3", { class: "section-title", style: "font-size:1rem;", text: t(titleKey, { count: missed.length, default: t("notif.missedTitle", { count: missed.length }) }) }),
      el("p", { class: "card-muted", text: missedText + "\u2003" + t("notif.missedHelp") })
    ]));
  }

  function renderHome() {
    if (!DOC.overview) return;
    populateSessionCategorySelect($("#home-routines-filter"), STATE.routineCategory);
    var activity = activityWorkouts();
    renderBodyWeight();
    renderWeeklyPlan();
    renderNotifications();
    renderCoachPanel($("#home-coach"), activity);
    renderTodayHub(activity);
    renderHomeInner();
  }

  function renderHomeInner() {
    if (!DOC.overview) return;
    renderGroupFilter("#home-group-filter", renderHome);

    var savedHost = $("#home-saved-sessions");
    savedHost.innerHTML = "";
    var saved = filteredSessions();
    $("#home-sessions-empty").classList.toggle("hidden", saved.length > 0);
    saved.forEach(function (s) {
      var count = 0;
      PHASE_ORDER.forEach(function (k) { if (s.phases[k]) count += s.phases[k].items.length; });
      var tags = sessionTags(s);
      var parts = sessionTitleParts(s);
      var titleEl = [el("span", { text: parts.title }), isPreset(s) ? el("span", { class: "tags tag-preset", text: t("tag.preset") }) : null].filter(Boolean);
      if (tags.length) titleEl = titleEl.concat(tags.slice(0, 3).map(function (tagText) { return el("span", { class: "tags", text: tagText }); }));
      savedHost.appendChild(rowEl(
        el("span", { class: "session-lead-mark", text: parts.ref ? parts.ref.replace(/^Workout\s+/i, "W") : (parts.title.charAt(0) || "S").toUpperCase() }),
        titleEl,
        (parts.ref ? parts.ref + " | " : "") + s.duration + " min | RPE " + s.rpe + " | " + componentLabel(s.focus) + " | " + count + " items",
        sessionActions(s, true)
      ));
    });
  }

  function sessionActions(s, inHome) {
    if (isPreset(s)) {
      return [
        el("button", { class: "btn btn-ghost btn-sm", text: t("action.view"), onclick: function () { openSessionPreview(s); } }),
        el("button", { class: "btn btn-ghost btn-sm", text: t("action.duplicate"), onclick: function () { STATE.session = duplicateSession(s); STATE.sessionReadOnly = false; nav("builder"); } }),
        el("button", { class: "btn btn-ghost btn-sm", text: t("action.copy"), onclick: function () { openCopyModal(sessionPlainText(s)); } }),
        el("button", { class: "btn btn-ghost btn-sm", text: t("action.share"), onclick: function () { shareSession(s); } })
      ];
    }
    return [
      el("button", { class: "btn btn-ghost btn-sm", text: t("action.edit"), onclick: function () { STATE.session = s; STATE.sessionReadOnly = false; nav("builder"); } }),
      el("button", { class: "btn btn-ghost btn-sm", text: t("action.copy"), onclick: function () { openCopyModal(sessionPlainText(s)); } }),
      el("button", { class: "btn btn-ghost btn-sm", text: t("action.share"), onclick: function () { shareSession(s); } }),
      el("button", { class: "btn btn-danger btn-sm", text: "x", title: t("action.delete"), "aria-label": t("action.delete") + " " + s.name, onclick: function () {
        saveSessions(getSessions().filter(function (x) { return x.id !== s.id; }));
        saveRegiments(getRegiments().map(function (regiment) {
          regiment.days.forEach(function (day) {
            day.sessions = day.sessions.filter(function (sessionId) { return sessionId !== s.id; });
          });
          return regiment;
        }));
        if (inHome) renderHome(); else renderBuilder();
      } })
    ];
  }

  /* ==================== LIBRARY ==================== */

  function fillSelect(sel, opts, selected) {
    if (sel.dataset.filled) { sel.value = selected; return; }
    sel.dataset.filled = "1";
    sel.innerHTML = "";
    opts.forEach(function (o) {
      sel.appendChild(el("option", { value: o[0], text: o[1] }));
    });
    sel.value = selected;
  }

  function populateSelects() {
    /* The custom-exercise component picker, built from the same COMPONENTS
     * table the library filter uses — CUST.COMPONENTS is asserted to equal
     * these ids in tests/data-integrity.test.js, so the two cannot drift. */
    var cexComponent = $("#cex-component");
    if (cexComponent && CUST && !cexComponent.dataset.filled) {
      cexComponent.dataset.filled = "1";
      cexComponent.appendChild(el("option", { value: CUST.COMPONENT, text: t("library.customNoComponent") }));
      CUST.COMPONENTS.forEach(function (id) {
        cexComponent.appendChild(el("option", { value: id, text: componentLabel(id) }));
      });
    }
    fillSelect($("#filter-component"),
      [["all", t("library.allComponents")]].concat(Object.keys(COMPONENTS).map(function (k) { return [k, componentLabel(k)]; })),
      STATE.filter.component);
    fillSelect($("#filter-aft"),
      [["all", t("library.allAft")], ["MDL", "MDL"], ["HRP", "HRP"], ["SDC", "SDC"], ["PLK", "PLK"], ["2MR", "2MR"]],
      STATE.filter.aft);
    var eqSel = $("#filter-equipment");
    if (eqSel && !eqSel.dataset.filled) {
      eqSel.dataset.filled = "1";
      var eq = {};
      allExercises().forEach(function (e) { if (e.equipment) eq[e.equipment] = 1; });
      eqSel.appendChild(el("option", { value: "all", text: t("library.allEquipment") }));
      var eqGroups = { bodyweight: [], freeweights: [], machines: [], accessories: [] };
      Object.keys(eq).sort().forEach(function (k) {
        if (/^(bodyweight|none|ruck pack|box|mobility mat)/i.test(k)) eqGroups.bodyweight.push(k);
        else if (/machine|pulldown|cable|pec deck|leg press|leg extension|leg curl|selectorized|assisted/i.test(k)) eqGroups.machines.push(k);
        else if (/barbell|dumbbell|kettlebell|medicine ball|sled|landmine/i.test(k)) eqGroups.freeweights.push(k);
        else eqGroups.accessories.push(k);
      });
      var eqGroupLabels = { freeweights: "Free weights", machines: "Machines & cable", bodyweight: "Bodyweight & field", accessories: "Accessories & mixed" };
      ["freeweights", "machines", "bodyweight", "accessories"].forEach(function (gk) {
        if (!eqGroups[gk].length) return;
        var grp = el("optgroup", { label: eqGroupLabels[gk] });
        eqGroups[gk].forEach(function (k) { grp.appendChild(el("option", { value: k, text: k })); });
        eqSel.appendChild(grp);
      });
      eqSel.value = STATE.filter.equipment;
    }
  }

  /* ---- custom user exercises (openGym adoption) ---- */
  function getCustom() {
    if (!CUST) return [];
    return (load("br_custom_exercises", []) || []).map(CUST.make).filter(Boolean);
  }
  function saveCustom(list) { store("br_custom_exercises", list); }
  function customLibrary() { return getCustom().map(function (c) { return CUST.toLibraryExercise(c); }); }
  function allExercises() { return CUST ? EX.concat(customLibrary()) : EX; }
  function exerciseById(id) {
    var hit = EX.find(function (e) { return e.id === id; });
    if (hit || !CUST) return hit || null;
    return customLibrary().find(function (e) { return e.id === id; }) || null;
  }
  /* id -> exercise across the built-in and custom libraries. Rebuilt per call
   * because the custom library is live state in localStorage. */
  function exerciseIndex() {
    var out = {};
    allExercises().forEach(function (e) { out[e.id] = e; });
    return out;
  }

  function renderCustomExercises() {
    if (!CUST) return;
    var list = $("#cex-list");
    var status = $("#cex-status");
    if (!list || !status) return;
    list.innerHTML = "";
    var customs = getCustom();
    status.textContent = customs.length ? t("library.customCount", { count: customs.length }) : "";
    customs.forEach(function (c) {
      var detail = [componentLabel(c.component), c.equipment, c.muscles].filter(Boolean).join(" - ") || t("library.customFallback");
      var extra = [c.cues.length ? t("library.cuesCount", { count: c.cues.length }) : "", c.safety ? t("library.safetyNoted") : ""].filter(Boolean).join(", ");
      list.appendChild(el("div", { style: "display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--border);" }, [
        el("div", {}, [
          el("h4", { style: "margin:0;font-size:.95rem;", text: c.name }),
          el("p", { class: "card-muted", style: "margin:0;font-size:.74rem;", text: detail + (extra ? " · " + extra : "") })
        ]),
        el("button", { class: "btn btn-ghost btn-sm", text: t("action.delete"), "aria-label": t("action.delete") + " " + c.name, onclick: function () {
          saveCustom(CUST.remove(getCustom(), c.id).list);
          renderCustomExercises();
          renderLibrary();
        } })
      ]));
    });
  }

  function filteredExercises() { return FILTERS.filterExercises(allExercises(), STATE.filter); }
  function expandAliases(q) { return FILTERS.expandAliases(q); }

  function exerciseCard(ex) {
    var cues = (ex.cues || []).slice(0, 2).map(function (c) { return "&bull; " + esc(c); }).join("<br>");
    var card = el("div", { class: "card exercise-tile", role: "button", tabindex: "0", "aria-label": "Open workout guide for " + ex.name }, [
      el("div", { style: "display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;" }, [
        badge(ex.component),
        tag(ex.equipment || "No equipment"),
        (ex.drill ? tag(ex.drill) : null)
      ]),
      el("h3", { class: "card-title", text: ex.name }),
      el("p", { class: "card-muted", html: cues, style: "font-size:.82rem;" }),
      el("div", { class: "tag-row", style: "margin-top:10px;" }, (ex.aft || []).map(function (a) { return tag("AFT " + a); })),
      muscleTagRow(ex),
      el("p", { class: "card-muted exercise-tile-link", text: t("library.openGuide") })
    ]);
    card.addEventListener("click", function () { openExerciseModal(ex.id); });
    card.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openExerciseModal(ex.id);
      }
    });
    return card;
  }

  /* Muscle-target tags for an exercise card (openGym-style body-part highlight). */
  function muscleTagRow(ex) {
    if (!MUSC) return null;
    var mus = MUSC.musclesOf(ex);
    var tags = (mus.primary || []).map(function (id) { return tag(MUSC.labelOf(id)); })
      .concat((mus.secondary || []).map(function (id) { return tag(MUSC.labelOf(id) + t("library.secondarySuffix")); }));
    if (!tags.length) return null;
    return el("div", { class: "tag-row", style: "margin-top:8px;" }, tags);
  }

  function renderLibrary() {
    populateSelects();
    renderCustomExercises();
    var chips = $("#component-chips");
    chips.innerHTML = "";
    var addChip = function (label, val) {
      var chip = el("button", {
        class: "chip" + (STATE.filter.component === val ? " active" : ""),
        "aria-pressed": String(STATE.filter.component === val),
        text: label,
        onclick: function () { STATE.filter.component = val; renderLibrary(); }
      });
      chips.appendChild(chip);
    };
    addChip(t("library.allComponentsShort"), "all");
    Object.keys(COMPONENTS).forEach(function (k) { addChip(COMPONENTS[k].label, k); });

    var sig = JSON.stringify(STATE.filter);
    if (STATE.librarySig !== sig) { STATE.librarySig = sig; STATE.libraryLimit = 24; }
    var list = filteredExercises();
    var grid = $("#exercise-grid");
    grid.innerHTML = "";
    var visible = list.slice(0, STATE.libraryLimit);
    visible.forEach(function (ex) { grid.appendChild(exerciseCard(ex)); });
    var moreHost = $("#library-more");
    if (moreHost) {
      moreHost.innerHTML = "";
      if (list.length > visible.length) {
        moreHost.appendChild(el("span", { class: "card-muted", style: "font-size:.78rem;", text: t("library.showing", { shown: visible.length, total: list.length }) }));
        moreHost.appendChild(el("button", {
          class: "btn btn-ghost btn-sm", type: "button", text: t("library.loadMore", { count: Math.min(24, list.length - visible.length) }),
          onclick: function () { STATE.libraryLimit += 24; renderLibrary(); }
        }));
      }
    }
    $("#library-empty").classList.toggle("hidden", list.length > 0);
    $("#lib-count").textContent = t("library.count", { shown: list.length, total: allExercises().length });
    updateLibraryFilterCount();
  }

  function updateLibraryFilterCount() {
    var badge = $("#library-filter-count");
    if (!badge) return;
    var f = STATE.filter || {};
    var count = ["component", "aft", "equipment"].filter(function (k) { return f[k] && f[k] !== "all"; }).length;
    badge.textContent = count ? String(count) : "";
    badge.classList.toggle("has-filters", count > 0);
  }

  function openExerciseModal(id) {
    openGuideModal("exercise", id);
  }

  function openDrillModal(id) {
    openGuideModal("drill", id);
  }

  function drillPhase(drillId) {
    var prep = ["pd", "4c", "ssd", "hsd", "mmd1", "mmd2"];
    var recovery = ["rd", "pmcs"];
    if (prep.indexOf(drillId) !== -1) return "prep";
    if (recovery.indexOf(drillId) !== -1) return "recovery";
    return "activity";
  }

  function openGuideModal(kind, id) {
    var ex = kind === "exercise" ? exerciseById(id) : null;
    var drill = kind === "drill" ? (DOC.drills || []).find(function (d) { return d.id === id; }) : null;
    var item = ex || drill;
    if (!item) return;
    rememberModalFocus();
    $("#ex-modal-name").textContent = item.name;
    var tags = $("#ex-modal-tags");
    tags.innerHTML = "";
    if (ex) {
      tags.appendChild(badge(ex.component));
      tags.appendChild(tag(ex.equipment || t("library.noEquipment")));
      if (ex.drill) tags.appendChild(tag(ex.drill));
      (ex.aft || []).forEach(function (a) { tags.appendChild(tag("AFT " + a)); });
      tags.appendChild(tag(sourceLabel(ex)));
    } else {
      (drill.components || [drill.component]).forEach(function (c) { tags.appendChild(badge(c)); });
      tags.appendChild(tag("Doctrine Drill"));
    }

    var body = $("#ex-modal-body");
    body.innerHTML = "";
    if (ex && window.BRExerciseCoach && window.BRExerciseCoach.render) {
      body.appendChild(window.BRExerciseCoach.render(ex, GUIDES[ex.id]));
    }
    var row = function (label, value) {
      body.appendChild(el("div", { style: "padding:10px 0;border-bottom:1px solid var(--border);" }, [
        el("p", { style: "font-size:.66rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);margin:0 0 6px;", text: label }),
        el("p", { style: "margin:0;font-size:.88rem;line-height:1.6;white-space:pre-line;", text: value })
      ]));
    };
    if (ex) {
      row(t("guide.form"), (ex.cues || []).map(function (c, i) { return (i + 1) + ". " + c; }).join("\n"));
      row(t("ui.programming"), ex.programming);
      row(t("guide.muscles"), ex.muscles);
      row(t("guide.safety"), ex.safety);
      /* Doctrine exercises quote or paraphrase a source; a custom one has no
       * citation, and saying so is the distinction. Never print an empty
       * "Source" row. */
      row(t("guide.source"), ex.citation || ex.source
        ? (ex.citation || ex.source) + "  [" + sourceLabel(ex) + "]"
        : t("guide.noCitation"));
    } else {
      row(t("guide.purpose"), drill.description || "");
      row(t("guide.exercises"), drill.exercises || "");
      row(t("guide.citation"), drill.citation || "");
    }
    $("#ex-modal-add").onclick = function () {
      if (ex) { addToSession(ex.id); }
      else { addDrillToSession(drill.id); }
      hideModal($("#ex-modal"));
    };
    $("#ex-modal-copy").onclick = function () {
      openCopyModal(ex ? exercisePlainText(ex) : drillPlainText(drill));
      hideModal($("#ex-modal"), false);
    };
    showModal($("#ex-modal"), $("#ex-modal-close"));
  }

  /* ==================== BUILDER ==================== */

  /* Reads go through the plan-share normalizers: a corrupt sessions.json
   * restored from Drive (or written by an older build) must never reach the
   * Builder as an unrenderable record. */
  function getSessions() {
    var list = load(KEYS.sessions, []);
    return (PLAN && PLAN.normalizeSessionList) ? PLAN.normalizeSessionList(list) : (Array.isArray(list) ? list : []);
  }
  function saveSessions(list) { store(KEYS.sessions, list); }
  function seedPresets() {
    var presets = window.BR_PRESET_WORKOUTS || [];
    if (!presets.length) return;
    var version = window.BR_PRESET_WORKOUTS_VERSION || 1;
    var stored = Number(load("br_presets_version", 0)) || 0;
    var hidden = load("br_presets_hidden", []);
    var existing = getSessions();
    /* Presets are locked in the Builder, so refreshing a seeded copy in place
     * is safe: custom sessions, duplicates, regiments, and tracker logs (which
     * keep their own snapshot) are not in this merge and stay untouched. */
    var res = PLAN && PLAN.mergePresetSessions
      ? PLAN.mergePresetSessions(existing, presets, { hidden: hidden, refresh: stored < version })
      : null;
    if (!res) {
      var ids = {};
      existing.forEach(function (s) { ids[s.id] = true; });
      res = { sessions: existing.slice(), added: 0, refreshed: 0 };
      presets.forEach(function (p) {
        if (ids[p.id] || hidden.indexOf(p.id) !== -1) return;
        res.sessions.push(JSON.parse(JSON.stringify(p)));
        ids[p.id] = true;
        res.added++;
      });
    }
    if (res.added || res.refreshed) saveSessions(res.sessions);
    if (stored !== version) store("br_presets_version", version);
  }
  function getRegiments() {
    var list = load(KEYS.regiments, []);
    return (PLAN && PLAN.normalizeRegimentList) ? PLAN.normalizeRegimentList(list) : (Array.isArray(list) ? list : []);
  }
  function saveRegiments(list) { store(KEYS.regiments, list); }

  function getAftResults() {
    if (!AFT_RESULTS) return [];
    var raw = load(KEYS.aft, []);
    if (!Array.isArray(raw)) return [];
    return raw.map(function (x) { return AFT_RESULTS.make(x); }).filter(Boolean);
  }
  function saveAftResults(list) { store(KEYS.aft, list); }
  function resolveTheme(pref) {
    if (pref === "light" || pref === "dark") return pref;
    try {
      if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) return "light";
    } catch (e) {}
    return "dark";
  }
  /* Apply the saved appearance preference to the document root. CSS tokens
   * react to [data-theme] and [data-accent], and the browser toolbar colour is
   * kept in sync for installed PWAs. */
  function applyTheme() {
    var s = getSettings();
    var resolved = resolveTheme(s.theme);
    document.documentElement.setAttribute("data-theme", resolved);
    document.documentElement.setAttribute("data-accent", s.accent);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", resolved === "light" ? "#F2F5FA" : "#0B0C0F");
  }
  function renderSettingsPreferences(statusText) {
    var s = getSettings();
    var unit = $("#settings-unit"), formula = $("#settings-formula"), effort = $("#settings-effort-scale");
    var weekStart = $("#settings-week-start");
    var theme = $("#settings-theme"), accent = $("#settings-accent");
    if (unit) unit.value = s.unit;
    if (formula) formula.value = s.formula;
    if (effort) effort.value = s.effortScale;
    if (weekStart) weekStart.value = s.weekStartsOn;
    if (theme) theme.value = s.theme;
    if (accent) accent.value = s.accent;
    populateLanguageSelect();
    var st = $("#settings-pref-status");
    var formulaNames = { epley: t("ui.epley"), brzycki: t("ui.brzycki"), lombardi: t("ui.lombardi") };
    var effortNames = { both: t("ui.rpeAndRir"), rpe: t("ui.rpeOnly"), rir: t("ui.rirOnly"), none: t("ui.off") };
    if (st) st.textContent = statusText || t("settings.prefStatus", { unit: s.unit.toUpperCase(), formula: formulaNames[s.formula] || s.formula, effort: effortNames[s.effortScale] || s.effortScale });
  }
  function openSettings() {
    renderSettingsPreferences();
    renderDriveSection();
    showModal($("#settings-modal"), $("#settings-unit") || $("#settings-modal-close"));
  }

  /* ---- Google Drive backup section (Settings modal) ---- */

  /* The reason a sign-in or a sync did not take, shown next to the button that
   * would fix it. Empty text hides the node rather than leaving a blank line. */
  function renderDriveError(text) {
    var el = $("#drive-error");
    if (!el) return;
    el.textContent = text || "";
    if (text) el.classList.remove("hidden");
    else el.classList.add("hidden");
  }

  function renderDriveSection() {
    var statusEl = $("#drive-status");
    var areaEl = $("#drive-auth-area");
    if (!statusEl || !areaEl) return;
    var cloud = window.BRCloud;
    var configured = Boolean(cloud && window.BRDrive && window.BRDrive.isDriveConfigured());
    var st = configured ? cloud.getStatus() : "off";
    var user = configured ? cloud.user() : null;
    var errText = "";
    if (configured && cloud.getLastError) {
      try { errText = cloud.getLastError() || ""; } catch (e) { errText = ""; }
    }
    /* The wording - including why a sign-in did not take - comes from the pure
     * module so it is testable; the DOM only renders what it returns. */
    var view = DRIVE_STATUS
      ? DRIVE_STATUS.describe({ configured: configured, status: st, user: user, lastError: errText })
      : { auth: !configured ? "none" : (st === "syncing" ? "none" : (user ? "account" : "signin")),
          statusText: !configured ? "Backups are off."
            : (st === "syncing" ? "Syncing with Google Drive…"
              : "Sign in to back up your workouts to your own Google Drive."),
          errorText: errText };
    statusEl.textContent = view.statusText;
    renderDriveError(view.errorText);
    if (view.auth === "none") {
      areaEl.innerHTML = "";
      return;
    }
    if (user) {
      areaEl.innerHTML = "";
      var info = document.createElement("div");
      info.style.cssText = "display:flex;align-items:center;gap:10px;";
      if (user.picture) {
        var img = document.createElement("img");
        img.src = user.picture;
        img.alt = "";
        img.width = 28;
        img.height = 28;
        img.style.cssText = "border-radius:50%;";
        info.appendChild(img);
      }
      info.appendChild(el("span", { text: user.name || user.email || "Google user" }));
      statusEl.textContent = "";
      areaEl.appendChild(info);
      var meta = document.createElement("span");
      meta.className = "card-muted";
      meta.style.cssText = "font-size:.72rem;";
      var pending = 0;
      if (cloud.getPendingCount) { try { pending = cloud.getPendingCount() || 0; } catch (e) {} }
      if (pending > 0) {
        meta.textContent = pending + " offline change" + (pending === 1 ? "" : "s") +
          " pending — saved on this device, syncing to Drive when back online.";
        var syncNowBtn = document.createElement("button");
        syncNowBtn.className = "btn btn-gold btn-sm";
        syncNowBtn.textContent = "Sync now";
        syncNowBtn.addEventListener("click", function () {
          syncNowBtn.disabled = true;
          syncNowBtn.textContent = "Syncing…";
          (cloud.flushPending ? cloud.flushPending() : cloud.syncNow()).then(function () {
            renderDriveSection();
          }).catch(function () { renderDriveSection(); });
        });
        areaEl.appendChild(meta);
        areaEl.appendChild(syncNowBtn);
      } else {
        meta.textContent = cloud.getLastSync()
          ? "Last synced " + new Date(cloud.getLastSync()).toLocaleTimeString()
          : (st === "error" ? "Sync failed (offline?) — will retry on next save." : "Backups go to your private “Battle Rhythm” Drive folder.");
        areaEl.appendChild(meta);
      }
      var signOutBtn = document.createElement("button");
      signOutBtn.className = "btn btn-ghost btn-sm";
      signOutBtn.textContent = "Sign out";
      signOutBtn.addEventListener("click", function () {
        cloud.signOut().catch(function () {});
      });
      areaEl.appendChild(signOutBtn);
    } else {
      var signInBtn = document.createElement("button");
      signInBtn.className = "btn btn-gold btn-sm";
      signInBtn.textContent = "Continue with Google";
      signInBtn.addEventListener("click", function () {
        signInBtn.disabled = true;
        signInBtn.textContent = "Signing in…";
        cloud.signIn().then(function () {
          renderDriveSection();
        }).catch(function (err) {
          renderDriveError(((DRIVE_STATUS && DRIVE_STATUS.SIGN_IN_PROBLEM_PREFIX) || "Could not complete sign-in: ") +
            ((err && err.message) ? err.message : "sign-in failed"));
          renderDriveSection();
        });
      });
      areaEl.innerHTML = "";
      areaEl.appendChild(signInBtn);
    }
  }

  function refreshView() {
    var v = STATE.view;
    if (v === "home") renderHome();
    else if (v === "library") renderLibrary();
    else if (v === "builder") renderBuilder();
    else if (v === "tracker") renderTracker();
    else if (v === "doctrine") renderDoctrine();
    else if (v === "progress") renderProgress();
  }

  /* ---- groups (saved tag bundles) ---- */
  function getGroups() { return load("br_groups", []); }
  function saveGroups(list) { store("br_groups", list); }
  function isPreset(s) { return FILTERS.isPreset(s, window.BR_PRESET_WORKOUTS || []); }
  function sessionTags(s) { return FILTERS.sessionTags(s); }
  function allTags() { return FILTERS.allTags(getSessions()); }
  function sessionMatchesGroup(s, group) { return FILTERS.matchesGroup(s, group); }

  function filteredSessions(opts) {
    opts = opts || {};
    var all = getSessions();
    if (STATE.groupFilter) {
      var group = getGroups().find(function (g) { return g.id === STATE.groupFilter; });
      all = all.filter(function (s) { return sessionMatchesGroup(s, group); });
    }
    if (opts.applySearch && SP) {
      all = SP.filterSessions(all, {
        query: STATE.sessionsQuery,
        category: STATE.sessionsCategory,
        isPreset: isPreset
      });
    }
    return all;
  }

  /* Preset names stay canonical in storage/logs; UI shows the descriptive
   * title first with the Workout number as secondary metadata. */
  function sessionTitleParts(s) {
    if (SP) return SP.titleParts(s, isPreset);
    return { title: s && s.name ? s.name : "", ref: "", raw: s && s.name ? s.name : "" };
  }
  function displaySessionTitle(s) {
    return sessionTitleParts(s).title;
  }
  function sessionCount(s) {
    var count = 0;
    PHASE_ORDER.forEach(function (k) {
      if (s && s.phases && s.phases[k] && s.phases[k].items) count += s.phases[k].items.length;
    });
    return count;
  }
  function sessionMetaLine(s, includeRef) {
    var parts = sessionTitleParts(s);
    var bits = [];
    if (includeRef && parts.ref) bits.push(parts.ref);
    bits.push((s.duration || 0) + " min");
    bits.push(componentLabel(s.focus));
    bits.push(sessionCount(s) + " " + t("tracker.items"));
    if (s.rpe) bits.push("RPE " + s.rpe);
    return bits.join(" \u00b7 ");
  }
  function populateSessionCategorySelect(sel, current) {
    if (!sel) return;
    sel.innerHTML = "";
    var choices = [
      { id: "all", label: t("picker.all") },
      { id: "preset", label: t("picker.presets") },
      { id: "custom", label: t("picker.mine") }
    ].concat(Object.keys(COMPONENTS).map(function (k) {
      return { id: k, label: COMPONENTS[k].label };
    }));
    choices.forEach(function (c) {
      sel.appendChild(el("option", { value: c.id, text: c.label }));
    });
    sel.value = choices.some(function (c) { return c.id === current; }) ? current : "all";
  }
  function viewSession(s) {
    if (!s) return;
    if (isPreset(s)) { openSessionPreview(s); return; }
    STATE.session = s;
    STATE.sessionReadOnly = false;
    STATE.builderTab = "sessions";
    nav("builder");
  }

  function duplicateSession(s) {
    var copy = JSON.parse(JSON.stringify(s));
    copy.id = uid();
    copy.name = (s.name || "Session") + " (copy)";
    copy.safetyConfirmed = false;
    return copy;
  }

  /* ---- groups modal ---- */
  function openGroupsModal() {
    STATE.editingGroup = null;
    resetGroupForm();
    renderGroupsModal();
    showModal($("#groups-modal"), $("#group-name") || $("#groups-modal-close"));
  }
  function selectedGroupTags() {
    return Array.prototype.slice.call($("#group-tag-picker").querySelectorAll("button.chip.active"))
      .map(function (c) { return c.getAttribute("data-tag"); });
  }
  function resetGroupForm() {
    $("#group-name").value = "";
    var chips = el("div", {});
    allTags().forEach(function (t) {
      chips.appendChild(el("button", { class: "chip", "data-tag": t, "aria-pressed": "false", text: t, onclick: function () { this.classList.toggle("active"); this.setAttribute("aria-pressed", this.classList.contains("active")); } }));
    });
    $("#group-tag-picker").innerHTML = "";
    $("#group-tag-picker").appendChild(chips);
    renderBuilder();
    renderHome();
  }
  function renderGroupsModal() {
    var host = $("#groups-list");
    host.innerHTML = "";
    var groups = getGroups();
    if (!groups.length) { host.appendChild(el("p", { class: "card-muted", text: "No groups yet." })); return; }
    groups.forEach(function (g) {
      host.appendChild(rowEl(
        el("span", { text: "G", style: "font-family:var(--font-display);font-size:1.1rem;" }),
        g.name,
        (g.tags || []).join(", "),
        [
          el("button", { class: "btn btn-ghost btn-sm", text: "Select", onclick: function () {
            STATE.editingGroup = g.id;
            STATE.groupFilter = g.id;
            $("#group-name").value = g.name;
            Array.prototype.slice.call($("#group-tag-picker").querySelectorAll(".chip")).forEach(function (c) {
              var on = (g.tags || []).indexOf(c.getAttribute("data-tag")) !== -1;
              c.classList.toggle("active", on);
              c.setAttribute("aria-pressed", String(on));
            });
          } })
        ]
      ));
    });
  }


  function blankSession() {
    return {
      id: uid(),
      name: "",
      duration: 60,
      focus: "muscular-strength",
      rpe: 7,
      format: "session",
      circuit: { rounds: 3, work: "45 sec", rest: "30 sec" },
      notes: "",
      tags: [],
      safetyConfirmed: false,
      phases: {
        prep: { name: "Preparation", items: [newItemFromDrill("pd", "prep")] },
        activity: { name: "Activity", items: [] },
        recovery: { name: "Recovery", items: [newItemFromDrill("rd", "recovery"), newItemFromDrill("pmcs", "recovery")] }
      }
    };
  }

  function addItemToPhase(session, key, item) {
    if (!session.phases[key]) session.phases[key] = { name: PHASE_LABEL[key], items: [] };
    session.phases[key].items.push(item);
  }

  function newItemFromExercise(ex) {
    return {
      id: uid(), type: "exercise", ref: ex.id, label: ex.name,
      sets: "3", reps: "10", duration: "", rest: "60s", machine: "none",
      mode: "reps", warmup: false, perside: false, bodyweight: false,
      superset: "", effort: "", setType: "normal"
    };
  }

  function newItemFromDrill(drillId, phase) {
    var drill = (DOC.drills || []).find(function (d) { return d.id === drillId; });
    var duration = phase === "recovery" ? "20-30 sec" : phase === "prep" ? "5-10 reps" : "Per drill";
    return {
      id: uid(), type: "drill", ref: drillId,
      label: drill ? drill.name : "Doctrine Drill",
      sets: "", reps: "", duration: duration, rest: ""
    };
  }

  function addToSession(exId) {
    var ex = exerciseById(exId);
    if (!ex) return;
    if (!STATE.session) STATE.session = blankSession();
    var key = ex.id === "mb8-recovery-drill-stretches" ? "recovery" : ex.component === "mobility-stability" ? "prep" : "activity";
    addItemToPhase(STATE.session, key, newItemFromExercise(ex));
    nav("builder");
    toast("Added " + ex.name + " to " + PHASE_LABEL[key]);
  }

  function addDrillToSession(drillId) {
    var drill = (DOC.drills || []).find(function (d) { return d.id === drillId; });
    if (!drill) return;
    if (!STATE.session) STATE.session = blankSession();
    var key = drillPhase(drillId);
    addItemToPhase(STATE.session, key, newItemFromDrill(drillId, key));
    nav("builder");
    toast("Added " + drill.name + " to " + PHASE_LABEL[key]);
  }

  function fillFocusSelect() {
    var sel = $("#session-focus");
    if (sel.dataset.filled) return;
    sel.dataset.filled = "1";
    sel.innerHTML = "";
    Object.keys(COMPONENTS).forEach(function (k) {
      sel.appendChild(el("option", { value: k, text: COMPONENTS[k].label }));
    });
  }
  function fillRpeSelect() {
    var sel = $("#session-rpe");
    if (sel.dataset.filled) return;
    sel.dataset.filled = "1";
    sel.innerHTML = "";
    (DOC.programming && DOC.programming.rpe && DOC.programming.rpe.levels || []).forEach(function (r) {
      sel.appendChild(el("option", { value: r.value, text: r.value + " - " + r.label }));
    });
  }
  function fillPeriodSelect() {
    var sel = $("#regiment-period");
    if (sel.dataset.filled) return;
    sel.dataset.filled = "1";
    sel.innerHTML = "";
    (DOC.programming && DOC.programming.periods || []).forEach(function (p) {
      sel.appendChild(el("option", { value: p.name, text: p.name }));
    });
  }

  function itemField(item, field, placeholder, readOnly) {
    var input = el("input", {
      class: "input", type: "text", value: item[field] || "", placeholder: placeholder,
      disabled: !!readOnly,
      oninput: function () { item[field] = input.value; }
    });
    return el("label", { style: "display:flex;flex-direction:column;gap:3px;font-size:.62rem;text-transform:uppercase;letter-spacing:.1em;color:var(--text-muted);" }, [
      document.createTextNode(placeholder), input
    ]);
  }

  function machineField(item, readOnly) {
    var select = el("select", { class: "select", "aria-label": "Target machine for " + item.label, disabled: !!readOnly });
    /* The vocabulary is the whole list. MACHINE_OPTIONS[0] is already the
       "none" row, so a hardcoded copy of it here rendered that label twice in
       an 11-option select for a 10-entry vocabulary. Build the select from the
       module alone so the two cannot drift apart again. */
    MACHINE_OPTIONS.forEach(function (o) {
      var opt = el("option", { value: o.value, text: o.label });
      opt.selected = item.machine === o.value;
      select.appendChild(opt);
    });
    select.addEventListener("change", function () { item.machine = select.value; });
    return el("label", { style: "display:flex;flex-direction:column;gap:3px;font-size:.62rem;text-transform:uppercase;letter-spacing:.1em;color:var(--text-muted);" }, [
      document.createTextNode(t("field.machine")), select
    ]);
  }

  function itemModeOf(item) {
    if (item && (item.mode === "time" || item.mode === "cardio" || item.mode === "reps")) return item.mode;
    return item && String(item.duration || "").trim() ? "time" : "reps";
  }

  function modeField(item, readOnly) {
    var select = el("select", { class: "select", "aria-label": "Logging mode for " + item.label, disabled: !!readOnly });
    [["reps", t("field.modeReps")], ["time", t("field.modeTime")], ["cardio", t("field.modeCardio")]].forEach(function (o) {
      var opt = el("option", { value: o[0], text: o[1] });
      if (itemModeOf(item) === o[0]) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener("change", function () {
      item.mode = select.value;
      if (item.mode === "time" && !String(item.duration || "").trim()) item.duration = "45 sec";
      if (item.mode === "cardio" && !String(item.duration || "").trim()) item.duration = "20 min";
      renderSessionEditor();
    });
    return el("label", { style: "display:flex;flex-direction:column;gap:3px;font-size:.62rem;text-transform:uppercase;letter-spacing:.1em;color:var(--text-muted);" }, [
      document.createTextNode(t("field.loggingMode")), select
    ]);
  }

  function itemToggle(item, field, label, readOnly) {
    var input = el("input", { type: "checkbox", checked: !!item[field], disabled: !!readOnly, "aria-label": label + " for " + item.label });
    input.addEventListener("change", function () { item[field] = input.checked; });
    return el("label", { style: "display:flex;align-items:center;gap:6px;font-size:.68rem;color:var(--text-muted);min-height:34px;" }, [
      input, el("span", { text: label })
    ]);
  }

  function renderPhaseItems(phase, readOnly) {
    var wrap = el("div", {});
    if (!phase.items.length) {
      wrap.appendChild(el("p", { class: "card-muted", style: "font-size:.8rem;", text: t("builder.noItems") }));
      return wrap;
    }
    phase.items.forEach(function (item, i) {
      var gridFields = [
        itemField(item, "sets", t("field.sets"), readOnly),
        itemField(item, "reps", t("field.repsTime"), readOnly),
        itemField(item, "duration", t("field.duration"), readOnly),
        itemField(item, "rest", t("field.rest"), readOnly)
      ];
      if (item.type === "exercise") {
        gridFields.push(modeField(item, readOnly));
        gridFields.push(machineField(item, readOnly));
        gridFields.push(setTypeField(item, readOnly));
        gridFields.push(itemField(item, "effort", t("field.effort"), readOnly));
        gridFields.push(itemToggle(item, "perside", t("field.perside"), readOnly));
        gridFields.push(itemToggle(item, "bodyweight", t("field.bodyweight"), readOnly));
      }
      var actions = el("div", { style: "display:flex;align-items:center;gap:6px;" });
      if (item.type === "exercise") {
        if (exerciseById(item.ref)) {
          actions.appendChild(el("button", { class: "btn-icon", html: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>', title: "Preview workout guide", "aria-label": "Preview " + item.label, onclick: function () { openExerciseModal(item.ref); } }));
        }
      } else if (item.type === "drill") {
        if ((DOC.drills || []).some(function (d) { return d.id === item.ref; })) {
          actions.appendChild(el("button", { class: "btn-icon", html: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>', title: "Preview drill guide", "aria-label": "Preview " + item.label, onclick: function () { openDrillModal(item.ref); } }));
        }
      }
      if (!readOnly) {
        if (item.type === "exercise" && i > 0 && SS) {
          actions.appendChild(el("button", { class: "btn btn-ghost btn-sm", text: "SS↑", title: "Make superset with previous", "aria-label": "Superset " + item.label + " with previous", onclick: function () {
            var res = SS.pairAdjacent(phase.items, i - 1, i);
            if (!res || !res.adjacent) { toast("Superset needs adjacent items (place them next to each other)."); return; }
            phase.items = res.items;
            renderSessionEditor();
          } }));
        }
        if (item.superset) {
          actions.appendChild(el("button", { class: "btn btn-ghost btn-sm", text: "unSS", title: "Unpair from superset", "aria-label": "Unpair " + item.label, onclick: function () {
            var r = SS.unpair(phase.items, i);
            phase.items = r.items;
            renderSessionEditor();
          } }));
        }
        actions.appendChild(el("button", { class: "btn-icon", text: "x", title: "Remove", "aria-label": "Remove " + item.label, onclick: function () {
          phase.items = phase.items.filter(function (k) { return k.id !== item.id; });
          renderSessionEditor();
        } }));
      }
      var metaBits = [];
      if (item.perside) metaBits.push(t("field.perside"));
      if (item.superset) metaBits.push(t("field.superset") + " " + item.superset);
      if (item.effort) metaBits.push(item.effort);
      if (item.bodyweight) metaBits.push(t("field.bodyweight"));
      var meta = metaBits.length
        ? el("div", { class: "tag-row", style: "margin-top:8px;" }, metaBits.map(function (m) { return tag(m); }))
        : null;
      var block = el("div", { class: "phase-item" }, [
        el("div", { class: "phase-item-row" }, [
          el("p", { class: "phase-item-name", text: item.label }),
          actions
        ]),
        el("div", { class: "phase-item-grid" }, gridFields),
        meta
      ]);
      wrap.appendChild(block);
    });
    return wrap;
  }

  function phaseAdder(key, readOnly) {
    if (readOnly) return el("div", {});
    var wrap = el("div", { class: "phase-add", style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center;" });
    var select = el("select", { class: "select", style: "flex:1;min-width:180px;" });
    select.appendChild(el("option", { value: "", text: t("builder.chooseItem") }));
    (DOC.drills || []).forEach(function (d) {
      select.appendChild(el("option", { value: "drill:" + d.id, text: "[Drill] " + d.name }));
    });
    allExercises().forEach(function (e) {
      select.appendChild(el("option", { value: "exercise:" + e.id, text: e.name + " (" + componentLabel(e.component) + ")" }));
    });
    var btn = el("button", { class: "btn btn-ghost btn-sm", text: t("action.add"), onclick: function () {
      var v = select.value;
      if (!v) { toast(t("toast.pickItem")); return; }
      if (v.indexOf("drill:") === 0) {
        var d = (DOC.drills || []).find(function (x) { return x.id === v.split(":")[1]; });
        if (d) addItemToPhase(STATE.session, key, newItemFromDrill(d.id, key));
      } else {
        var ex = allExercises().find(function (x) { return "exercise:" + x.id === v; });
        if (ex) addItemToPhase(STATE.session, key, newItemFromExercise(ex));
      }
      renderSessionEditor();
    } });
    var previewBtn = el("button", { class: "btn btn-ghost btn-sm", text: t("action.preview"), onclick: function () {
      var v = select.value;
      if (!v) { toast(t("toast.pickItem")); return; }
      if (v.indexOf("drill:") === 0) { openDrillModal(v.split(":")[1]); }
      else {
        var ex = allExercises().find(function (x) { return "exercise:" + x.id === v; });
        if (ex) openExerciseModal(ex.id);
      }
    } });
    wrap.appendChild(select);
    wrap.appendChild(previewBtn);
    wrap.appendChild(btn);
    return wrap;
  }

  function renderSessionEditor() {
    var editor = $("#session-editor");
    if (!STATE.session) { editor.classList.add("hidden"); return; }
    editor.classList.remove("hidden");
    var s = STATE.session;
    var readOnly = STATE.sessionReadOnly || isPreset(s);
    $("#session-name").value = s.name;
    $("#session-duration").value = s.duration;
    $("#session-focus").value = s.focus;
    $("#session-rpe").value = s.rpe;
    s.format = s.format || "session";
    s.circuit = s.circuit || { rounds: 3, work: "45 sec", rest: "30 sec" };
    $("#session-format").value = s.format;
    $("#circuit-rounds").value = s.circuit.rounds;
    $("#circuit-work").value = s.circuit.work;
    $("#circuit-rest").value = s.circuit.rest;
    $("#circuit-fields").classList.toggle("hidden", s.format !== "circuit");
    var roundsField = $("#circuit-round-field");
    if (roundsField) roundsField.classList.toggle("hidden", s.format !== "circuit");
    $("#session-notes").value = s.notes;
    $("#session-tags").value = sessionTags(s).join(", ");
    $("#session-safety-confirm").checked = !!s.safetyConfirmed;
    var exists = getSessions().some(function (x) { return x.id === s.id; });

    var lockBanner = $("#session-lock-banner");
    if (readOnly) {
      lockBanner.classList.remove("hidden");
      lockBanner.innerHTML = "";
      lockBanner.appendChild(el("p", { style: "margin:0;", text: t("builder.lockBanner") }));
    } else {
      lockBanner.classList.add("hidden");
    }

    ["session-name", "session-duration", "session-focus", "session-rpe", "session-format",
     "circuit-rounds", "circuit-work", "circuit-rest", "session-notes", "session-tags", "session-safety-confirm"]
      .forEach(function (id) { $("#" + id).disabled = readOnly; });

    if (readOnly) {
      $("#session-save").style.display = "none";
      $("#session-duplicate").style.display = "";
    } else {
      $("#session-save").style.display = "";
      $("#session-duplicate").style.display = "none";
      $("#session-save").textContent = exists ? t("builder.updateSession") : t("ui.saveSession");
    }

    var host = $("#session-structure");
    host.innerHTML = "";
    PHASE_ORDER.forEach(function (key) {
      var phase = s.phases[key] || { name: PHASE_LABEL[key], items: [] };
      if (!s.phases[key]) s.phases[key] = phase;
      var card = el("div", { class: "card", style: "padding:14px;margin-bottom:12px;" }, [
        el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;" }, [
          el("h4", { class: "phase-item-name", text: phase.name }),
          el("span", { class: "tags", text: key === "activity" ? "core of session" : (key === "prep" ? "dynamic warm-up" : "cool-down") })
        ]),
        renderPhaseItems(phase, readOnly),
        el("div", { style: "margin-top:10px;" }, [phaseAdder(key, readOnly)])
      ]);
      host.appendChild(card);
    });
  }

  function renderSessionsList() {
    var all = filteredSessions({ applySearch: true });
    var host = $("#sessions-list");
    host.innerHTML = "";
    var searching = !!(STATE.sessionsQuery || (STATE.sessionsCategory && STATE.sessionsCategory !== "all"));
    var emptyEl = $("#sessions-empty");
    emptyEl.classList.toggle("hidden", all.length > 0);
    if (emptyEl && emptyEl.querySelector("p")) {
      emptyEl.querySelector("p").textContent = searching ? t("picker.empty") : t("ui.noSavedSessionsYetStartBuilding");
    }
    renderGroupFilter("#session-group-filter", renderBuilder);
    all.forEach(function (s) {
      var count = sessionCount(s);
      var parts = sessionTitleParts(s);
      var tags = sessionTags(s);
      var sub = (parts.ref ? parts.ref + " | " : "") + s.duration + " min | RPE " + s.rpe + " | " + componentLabel(s.focus) + " | " + count + " items";
      var titleEl = [el("span", { text: parts.title }), isPreset(s) ? el("span", { class: "tags tag-preset", text: t("tag.preset") }) : null].filter(Boolean);
      if (tags.length) titleEl = titleEl.concat(tags.slice(0, 3).map(function (tagText) { return el("span", { class: "tags", text: tagText }); }));
      host.appendChild(rowEl(
        el("span", { class: "session-lead-mark", text: parts.ref ? parts.ref.replace(/^Workout\s+/i, "W") : (parts.title.charAt(0) || "S").toUpperCase() }),
        titleEl,
        sub,
        sessionActions(s, false)
      ));
    });
  }

  function renderGroupFilter(sel, onSelect) {
    var host = $(sel);
    if (!host) return;
    host.innerHTML = "";
    var groups = getGroups();
    var allChip = el("button", { class: "chip" + (STATE.groupFilter ? "" : " active"), "aria-pressed": String(!STATE.groupFilter), text: "All sessions", onclick: function () { STATE.groupFilter = null; onSelect(); } });
    host.appendChild(allChip);
    groups.forEach(function (g) {
      var chip = el("button", {
        class: "chip" + (STATE.groupFilter === g.id ? " active" : ""),
        "aria-pressed": String(STATE.groupFilter === g.id),
        text: g.name,
        onclick: function () { STATE.groupFilter = g.id; onSelect(); }
      });
      host.appendChild(chip);
    });
  }

  function setBuilderTab(tab) {
    var allowed = ["sessions", "programs", "regiments", "bodymap"];
    if (allowed.indexOf(tab) === -1) tab = "sessions";
    STATE.builderTab = tab;
    $$("[data-builder-tab]").forEach(function (b) {
      var active = b.getAttribute("data-builder-tab") === tab;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    $$("[data-builder-panel]").forEach(function (p) {
      p.classList.toggle("active", p.getAttribute("data-builder-panel") === tab);
    });
  }

  function renderBuilder() {
    populateSessionCategorySelect($("#sessions-filter"), STATE.sessionsCategory);
    fillFocusSelect();
    fillRpeSelect();
    fillPeriodSelect();
    renderPrograms();
    renderBodyMapBuilder();
    renderSessionEditor();
    renderSessionsList();
    renderRotationPlanner();
    renderRegimentEditor();
    renderRegimentsList();
    setBuilderTab(STATE.builderTab);
    var cs = $("#builder-count-sessions");
    if (cs) cs.textContent = String(getSessions().length);
    var cp = $("#builder-count-programs");
    if (cp) cp.textContent = String((PROGRAMS && PROGRAMS.PROGRAMS) ? PROGRAMS.PROGRAMS.length : 0);
    var cr = $("#builder-count-regiments");
    if (cr) cr.textContent = String(getRegiments().length);
  }

  function setTrackerTool(tool) {
    var allowed = ["stopwatch", "circuit", "freestyle"];
    if (allowed.indexOf(tool) === -1) tool = "stopwatch";
    STATE.trackerTool = tool;
    $$("[data-tracker-tool]").forEach(function (b) {
      var active = b.getAttribute("data-tracker-tool") === tool;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    $$("[data-tracker-tool-panel]").forEach(function (p) {
      p.classList.toggle("active", p.getAttribute("data-tracker-tool-panel") === tool);
    });
  }

  function setSettingsTab(tab) {
    $$("[data-settings-tab]").forEach(function (b) {
      var active = b.getAttribute("data-settings-tab") === tab;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    $$("[data-settings-panel]").forEach(function (p) {
      p.classList.toggle("active", p.getAttribute("data-settings-panel") === tab);
    });
  }

  /* ==================== TRAINING PROGRAMS ==================== */

  /* Curated multi-week programs (preset-programs.js) are descriptive; adding
   * one materializes ordinary saved regiments, one per week, with deterministic
   * ids. That reuses the existing Regiments UI, weekly plan, analytics and
   * Drive sync without a new persisted entity or storage key. */
  function renderPrograms() {
    var host = $("#programs-list");
    if (!host) return;
    host.innerHTML = "";
    var standaloneHost = $("#standalone-list");
    if (standaloneHost) standaloneHost.innerHTML = "";
    if (!PROGRAMS || !PROGRAMS.PROGRAMS || !PROGRAMS.PROGRAMS.length) {
      host.appendChild(el("p", { class: "card-muted", text: "Programs module not loaded." }));
      return;
    }
    var regs = getRegiments();
    var regIds = {};
    regs.forEach(function (r) { regIds[r.id] = true; });
    PROGRAMS.PROGRAMS.forEach(function (p) {
      var weeks = PROGRAMS.regimentsFor ? PROGRAMS.regimentsFor(p) : [];
      var inRegs = weeks.length > 0 && weeks.every(function (r) { return regIds[r.id]; });
      var tagRow = el("div", { class: "tag-row", style: "margin-bottom:8px;" }, [
        tag(p.weekCount + " weeks"),
        tag(p.daysPerWeek + " days/week")
      ]);
      if (inRegs) tagRow.appendChild(el("span", { class: "tags tag-preset", text: "In Regiments" }));
      host.appendChild(el("div", { class: "card card-accent" }, [
        tagRow,
        el("h3", { class: "card-title", text: p.name }),
        el("p", { class: "card-muted", style: "margin-bottom:8px;", text: p.goal }),
        el("p", { class: "card-muted", style: "font-size:.78rem;margin-bottom:8px;", text: "For: " + p.who }),
        el("div", { class: "tag-row" }, (p.tags || []).filter(function (tg) { return !/^\d+\s+weeks?$/i.test(String(tg).trim()); }).slice(0, 4).map(function (t) { return tag(t); })),
        el("div", { class: "exercise-card-actions" }, [
          el("button", { class: "btn btn-gold btn-sm", text: t("builder.openProgram"), onclick: function () { openProgramModal(p.id); } }),
          el("button", { class: "btn btn-ghost btn-sm", text: t("action.copy"), onclick: function () { openCopyModal(PROGRAMS.text(p, sessionName)); } })
        ])
      ]));
    });

    if (!standaloneHost) return;
    var sessions = getSessions();
    (PROGRAMS.STANDALONE || []).forEach(function (entry) {
      var s = sessions.filter(function (x) { return x.id === entry.sessionRef; })[0];
      if (!s) return;
      standaloneHost.appendChild(el("div", { class: "card" }, [
        el("div", { class: "tag-row", style: "margin-bottom:8px;" }, [
          el("span", { class: "tags tag-preset", text: t("builder.standalone") }),
          tag(s.duration + " min")
        ]),
        el("h3", { class: "card-title", style: "font-size:1.05rem;", text: s.name }),
        el("p", { class: "card-muted", style: "margin-bottom:8px;", text: entry.why }),
        el("div", { class: "exercise-card-actions" }, [
          el("button", { class: "btn btn-ghost btn-sm", text: t("builder.viewSession"), onclick: function () { openSessionPreview(s); } }),
          el("button", { class: "btn btn-ghost btn-sm", text: t("action.copy"), onclick: function () { openCopyModal(sessionPlainText(s)); } })
        ])
      ]));
    });
  }

  function programDetailLine(label, value) {
    if (!value) return null;
    return el("p", { class: "card-muted", style: "margin:0 0 10px;" }, [
      el("strong", { style: "color:var(--text);", text: label + ": " }),
      document.createTextNode(value)
    ]);
  }

  function openProgramModal(id) {
    if (!PROGRAMS) return;
    var p = PROGRAMS.programById(id);
    if (!p) return;
    rememberModalFocus();
    $("#program-modal-title").textContent = p.name;
    var tags = $("#program-modal-tags");
    tags.innerHTML = "";
    [p.weekCount + " weeks", p.daysPerWeek + " days/week"].forEach(function (t) { tags.appendChild(tag(t)); });
    (p.components || []).forEach(function (c) { tags.appendChild(tag(componentLabel(c))); });

    var body = $("#program-modal-body");
    body.innerHTML = "";
    [programDetailLine("Goal", p.goal), programDetailLine("For", p.who),
      programDetailLine("Equipment", p.equipment), programDetailLine("Progression", p.progression),
      programDetailLine("Scaling", p.scaling), programDetailLine("Safety", p.safety)]
      .forEach(function (node) { if (node) body.appendChild(node); });

    body.appendChild(el("div", { class: "divider", style: "margin:14px 0;" }));
    body.appendChild(el("h4", { style: "font-family:var(--font-display);text-transform:uppercase;letter-spacing:.06em;font-size:.85rem;color:var(--gold);margin:0 0 10px;", text: "Weekly schedule" }));

    (p.schedule || []).forEach(function (week) {
      var kids = [
        el("div", { class: "regiment-day-head" }, [
          el("h4", { class: "phase-item-name", style: "margin:0;font-size:.88rem;", text: "Week " + week.week + " \u00b7 " + week.period + (week.focus ? " \u2014 " + week.focus : "") }),
          el("button", { class: "btn btn-ghost btn-sm", text: t("builder.planWeek"), title: t("builder.planWeek") + " " + week.week, onclick: function () { planProgramWeek(p, week.week); } })
        ])
      ];
      if (week.notes) kids.push(el("p", { class: "card-muted", style: "margin:0 0 8px;font-size:.8rem;", text: week.notes }));
      (week.days || []).forEach(function (d) {
        kids.push(el("div", { style: "display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid var(--border);" }, [
          el("strong", { style: "font-size:.78rem;min-width:40px;", text: d.day }),
          el("span", { style: "flex:1;text-align:right;font-size:.86rem;", text: sessionName(d.sessionRef) }),
          d.cue ? el("span", { class: "card-muted", style: "font-size:.74rem;flex-basis:100%;text-align:right;", text: d.cue }) : null
        ]));
      });
      body.appendChild(el("div", { class: "regiment-day" }, kids));
    });

    var addBtn = $("#program-modal-add");
    var regIds = {};
    getRegiments().forEach(function (r) { regIds[r.id] = true; });
    var allThere = (PROGRAMS.regimentsFor(p) || []).length > 0 && PROGRAMS.regimentsFor(p).every(function (r) { return regIds[r.id]; });
    addBtn.textContent = allThere ? t("builder.weeksAlready") : t("builder.addAllWeeks");
    addBtn.onclick = function () { addProgramToRegiments(p); };
    $("#program-modal-copy").onclick = function () { openCopyModal(PROGRAMS.text(p, sessionName)); };
    showModal($("#program-modal"), $("#program-modal-close"));
  }

  function addProgramToRegiments(program) {
    if (!PROGRAMS || !PROGRAMS.mergeRegiments) return;
    var res = PROGRAMS.mergeRegiments(getRegiments(), program);
    if (!res.added) {
      toast("All " + res.skipped + " week regiment(s) are already in Regiments");
      return;
    }
    saveRegiments(res.regiments);
    toast(res.skipped
      ? "Added " + res.added + " week regiment(s); " + res.skipped + " existing left unchanged"
      : "Added " + res.added + " week regiment(s) to Regiments");
    renderBuilder();
    var p = PROGRAMS.programById(program.id);
    if (p) {
      var addBtn = $("#program-modal-add");
      if (addBtn) addBtn.textContent = t("builder.weeksAlready");
    }
  }

  function planProgramWeek(program, weekNumber) {
    if (!PROGRAMS || !PROGRAMS.weekRegiment) return;
    var reg = PROGRAMS.weekRegiment(program, weekNumber);
    if (!reg) { toast("Could not build that week."); return; }
    var all = getRegiments();
    var existing = all.filter(function (r) { return r.id === reg.id; })[0];
    if (!existing) {
      all.push(reg);
      saveRegiments(all);
      existing = reg;
    }
    generateWeekFromRegiment(existing);
    renderBuilder();
  }

  /* ==================== REGIMENTS ==================== */

  function blankRegiment() {
    var periods = (DOC.programming && DOC.programming.periods || []);
    return {
      id: uid(),
      name: "",
      period: periods.length ? periods[0].name : "Base",
      days: [
        { name: "Mon", sessions: [] },
        { name: "Tue", sessions: [] },
        { name: "Wed", sessions: [] },
        { name: "Thu", sessions: [] },
        { name: "Fri", sessions: [] }
      ]
    };
  }

  function renderRegimentEditor() {
    var editor = $("#regiment-editor");
    if (!STATE.regiment) { editor.classList.add("hidden"); return; }
    editor.classList.remove("hidden");
    var r = STATE.regiment;
    $("#regiment-name").value = r.name;
    $("#regiment-period").value = r.period;

    var host = $("#regiment-schedule");
    host.innerHTML = "";
    var saved = getSessions();
    if (!saved.length) {
      host.appendChild(el("p", { class: "card-muted", text: "Save some sessions first, then assign them to days." }));
      return;
    }
    (r.days || []).forEach(function (day) {
      var chips = el("div", { class: "chip-row" });
      if (!day.sessions) day.sessions = [];
      saved.forEach(function (s) {
        var active = day.sessions.indexOf(s.id) !== -1;
        var chip = el("button", {
          class: "chip" + (active ? " active" : ""),
          "aria-pressed": String(active),
          text: s.name,
          onclick: function () {
            var i = day.sessions.indexOf(s.id);
            if (i === -1) day.sessions.push(s.id); else day.sessions.splice(i, 1);
            renderRegimentEditor();
          }
        });
        chips.appendChild(chip);
      });
      host.appendChild(el("div", { class: "regiment-day" }, [
        el("div", { class: "regiment-day-head" }, [
          el("h4", { class: "phase-item-name", style: "margin:0;font-size:.85rem;", text: day.name }),
          el("span", { class: "tags", text: day.sessions.length + " sessions" })
        ]),
        chips
      ]));
    });
  }

  function renderRegimentsList() {
    var all = getRegiments();
    var host = $("#regiments-list");
    host.innerHTML = "";
    $("#regiments-empty").classList.toggle("hidden", all.length > 0);
    all.forEach(function (r) {
      var days = (r.days || []).filter(function (d) { return d.sessions && d.sessions.length; });
      var sub = days.length ? days.map(function (d) { return d.name + ": " + d.sessions.length + " sessions"; }).join("  |  ") : "No sessions assigned";
      var card = el("div", { class: "card card-accent" }, [
        el("div", { class: "tag-row", style: "margin-bottom:8px;" }, [tag(r.period)]),
        el("h3", { class: "card-title", text: r.name }),
        el("p", { class: "card-muted", style: "font-size:.82rem;", text: sub }),
        el("div", { class: "exercise-card-actions" }, [
                  el("button", { class: "btn btn-ghost btn-sm", text: "Edit", onclick: function () { STATE.regiment = r; renderBuilder(); } }),
                  el("button", { class: "btn btn-ghost btn-sm", text: t("builder.planWeek"), title: t("builder.planWeek"), onclick: function () { generateWeekFromRegiment(r); } }),
                  el("button", { class: "btn btn-ghost btn-sm", text: t("builder.analytics"), title: t("builder.analytics"), onclick: function () { STATE.regimentAnalytics = r.id; nav("progress"); } }),
                  el("button", { class: "btn btn-gold btn-sm", text: t("action.copy"), onclick: function () { openCopyModal(regimentPlainText(r)); } }),
          el("button", { class: "btn btn-danger btn-sm", text: "x", title: "Delete", onclick: function () {
            saveRegiments(getRegiments().filter(function (x) { return x.id !== r.id; }));
            renderBuilder();
          } })
        ])
      ]);
      host.appendChild(card);
    });
  }

  /* Push a regiment's schedule into the weekly plan the Tracker runs off.
   * The scheduling itself is weekly-plan.js (planFromRegiment); this only
   * supplies the current plan as the base and reports what did not fit, since
   * a plan holds one session per weekday and a regiment day can hold several. */
  function generateWeekFromRegiment(regiment) {
    if (!WP || typeof WP.planFromRegiment !== "function") { toast("Weekly-plan module not loaded."); return; }
    var res = WP.planFromRegiment(regiment, load("br_week", {}));
    if (!res.assigned.length) { toast("This regiment has no sessions assigned to a weekday."); return; }
    saveWeek(res.plan);
    var names = res.assigned.map(function (a) { return weekdayName(a.weekday) + ": " + sessionName(a.ref); }).join("  |  ");
    toast("Weekly plan updated \u2014 " + names);
    if (res.unassigned.length) {
      toast(res.unassigned.length + " session(s) not scheduled \u2014 a weekday holds one session. " +
        res.unassigned.map(function (u) { return (u.name || "day") + (u.ref ? ": " + sessionName(u.ref) : ""); }).join(", "));
    }
    renderWeeklyPlan();
  }

  /* ==================== TRACKER ==================== */

  function formatStopwatchTime(milliseconds) {
    var tenths = Math.floor(milliseconds / 100);
    var minutes = Math.floor(tenths / 600);
    var seconds = Math.floor(tenths / 10) % 60;
    return (minutes < 10 ? "0" : "") + minutes + ":" + (seconds < 10 ? "0" : "") + seconds + "." + (tenths % 10);
  }

  function stopwatchElapsed() {
    return STOPWATCH.running ? STOPWATCH.elapsed + performance.now() - STOPWATCH.startedAt : STOPWATCH.elapsed;
  }

  function renderStopwatchTime() {
    var display = formatStopwatchTime(stopwatchElapsed());
    var displayEl = $("#stopwatch-display");
    displayEl.textContent = display;
    displayEl.setAttribute("aria-label", "Elapsed time " + display);
  }

  function renderStopwatch() {
    var startButton = $("#stopwatch-start");
    var lapButton = $("#stopwatch-lap");
    var status = $("#stopwatch-status");
    var lapList = $("#stopwatch-lap-list");
    renderStopwatchTime();
    startButton.textContent = STOPWATCH.running ? t("circuit.pause") : t("ui.start");
    startButton.setAttribute("aria-pressed", String(STOPWATCH.running));
    lapButton.disabled = !STOPWATCH.running;
    status.textContent = STOPWATCH.running ? t("stopwatch.running") : STOPWATCH.elapsed ? t("stopwatch.paused") : t("stopwatch.stopped");
    lapList.textContent = "";
    STOPWATCH.laps.forEach(function (lap, index) {
      lapList.appendChild(el("li", { text: t("stopwatch.lap", { n: index + 1, time: formatStopwatchTime(lap) }) }));
    });
  }

  function updateStopwatch() {
    renderStopwatchTime();
    if (STOPWATCH.running) STOPWATCH.frame = requestAnimationFrame(updateStopwatch);
  }

  function startStopwatch() {
    if (STOPWATCH.running) {
      STOPWATCH.elapsed = stopwatchElapsed();
      STOPWATCH.running = false;
      cancelAnimationFrame(STOPWATCH.frame);
      STOPWATCH.frame = null;
      renderStopwatch();
      return;
    }
    STOPWATCH.startedAt = performance.now();
    STOPWATCH.running = true;
    STOPWATCH.frame = requestAnimationFrame(updateStopwatch);
    if (WLOCK) WLOCK.request(); /* keep the screen awake while the work runs */
    renderStopwatch();
  }

  function lapStopwatch() {
    if (!STOPWATCH.running) return;
    STOPWATCH.laps.push(stopwatchElapsed());
    renderStopwatch();
  }

  function resetStopwatch() {
    STOPWATCH.elapsed = 0;
    STOPWATCH.startedAt = 0;
    STOPWATCH.running = false;
    STOPWATCH.laps = [];
    if (STOPWATCH.frame !== null) cancelAnimationFrame(STOPWATCH.frame);
    STOPWATCH.frame = null;
    if (WLOCK) WLOCK.release();
    renderStopwatch();
  }

  function getLogs() {
    var v = load(KEYS.logs, null);
    if (typeof v !== "object" || v === null) v = {};
    if (TS_OK && TS.needsMigration && TS.needsMigration(v)) {
      /* Explicit v1 -> v2 migration, preserving existing workout history. */
      v = TS.migrateToV2(v);
    }
    Object.keys(v).forEach(function (date) {
      if (date === "schemaVersion") return;
      if (typeof v[date] !== "object" || v[date] === null || typeof v[date].sessions !== "object") {
        v[date] = { sessions: {} };
      }
    });
    return v;
  }
  function saveLogs(logs) {
    if (logs && typeof logs === "object") logs.schemaVersion = TRACKER_SCHEMA;
    store(KEYS.logs, logs);
  }
  function snapshotSession(session) { return JSON.parse(JSON.stringify(session)); }
  function ensureLogEntry(date, session) {
    var logs = getLogs();
    if (typeof logs[date] !== "object" || logs[date] === null) logs[date] = { sessions: {} };
    if (!logs[date].sessions) logs[date].sessions = {};
    if (!logs[date].sessions[session.id]) {
      if (TS_OK) {
        logs[date].sessions[session.id] = TS.newEntry(snapshotSession(session));
      } else {
        logs[date].sessions[session.id] = { schema: 2, complete: false, startedAt: null, completedAt: null, rpeActual: "", durationActual: "", notes: "", snapshot: snapshotSession(session), results: {} };
      }
    }
    return { logs: logs, entry: logs[date].sessions[session.id] };
  }

  var TIMER_STATE_PREFIX = "br_timer_state:";

  /* Durable active-session recovery: remember which session the tracker was
   * open on (and for which date) so a reload drops you back where you left off.
   * No backend or analytics — just a small browser-local record. */
  function loadTrackerActive() { return load(KEYS.trackerActive, null); }
  function saveTrackerActive() {
    var sel = $("#track-session");
    if (!sel || !sel.value) return;
    store(KEYS.trackerActive, { sessionId: sel.value, date: ($("#track-date").value || STATE.date) });
  }

  function renderTracker() {
    var dateInput = $("#track-date");
    var savedActive = loadTrackerActive();
    if (savedActive && savedActive.date) { dateInput.value = savedActive.date; STATE.date = savedActive.date; }
    else if (!dateInput.value) dateInput.value = STATE.date;
    var sel = $("#track-session");
    var sessions = getSessions();
    sel.innerHTML = "";
    var presets = window.BR_PRESET_WORKOUTS || [];
    function isPreset(sid) { return presets.some(function (p) { return p.id === sid; }); }
    var groupPresets = sessions.filter(function (s) { return isPreset(s.id); });
    var groupCustom = sessions.filter(function (s) { return !isPreset(s.id); });
    function appendGroup(label, list) {
      if (!list.length) return;
      var grp = el("optgroup", { label: label });
      list.forEach(function (s) { grp.appendChild(el("option", { value: s.id, text: s.name })); });
      sel.appendChild(grp);
    }
    appendGroup(t("tracker.groupPresets"), groupPresets);
    appendGroup(t("tracker.groupCustom"), groupCustom);
    /* Restore the previously selected active session, falling back to the first option. */
    if (savedActive && savedActive.sessionId && sessions.some(function (x) { return x.id === savedActive.sessionId; })) {
      sel.value = savedActive.sessionId;
    }
    if (!sessions.length) {
      sel.appendChild(el("option", { value: "", text: t("tracker.noSessions") }));
      $("#tracker-active").innerHTML = '<div class="empty-state"><p>' + esc(t("tracker.buildFirst")) + '</p></div>';
      renderCircuitTimer(null);
      renderFreestylePanel();
      renderTrackerLog();
      return;
    }
    renderFreestylePanel();
    renderTrackerActive();
    renderTrackerLog();
  }

  function renderTrackerActive() {
    var host = $("#tracker-active");
    var sel = $("#track-session");
    var s = getSessions().find(function (x) { return x.id === sel.value; });
    if (!s) { host.innerHTML = ""; renderCircuitTimer(null); return; }
    renderCircuitTimer(s);
    var date = $("#track-date").value || STATE.date;
    var logs = getLogs();
    var lastWorkouts = (ADAPT && SET_H && typeof SET_H.lastEntryFor === "function") ? historyWorkouts() : [];
    var entry = logs[date] && logs[date].sessions && logs[date].sessions[s.id] || (TS_OK && TS.newEntry ? TS.newEntry(snapshotSession(s)) : { schema: 2, complete: false, results: {} });

    /* Tear down any live workout timers before we wipe the container; each
     * widget clears its own interval so nothing keeps ticking detached DOM. */
    activeTimers.forEach(function (t) { if (t && typeof t.destroy === "function") t.destroy(); });
    activeTimers = [];

    host.innerHTML = "";
    var actions = el("div", { class: "tracker-header-actions", style: "display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;" });
    if (FOCUS) {
      actions.appendChild(el("button", {
        class: "btn " + (STATE.focus ? "btn-gold" : "btn-ghost") + " btn-sm",
        type: "button",
        text: STATE.focus ? t("tracker.exitFocus") : t("tracker.focusMode"),
        "aria-pressed": String(!!STATE.focus),
        onclick: function () {
          STATE.focus = STATE.focus ? null : { index: 0 };
          renderTrackerActive();
        }
      }));
    }
    if (PLATE) {
      actions.appendChild(el("button", {
        class: "btn btn-ghost btn-sm",
        type: "button",
        text: t("tracker.plateMath"),
        onclick: function () { openPlateModal(); }
      }));
    }
    actions.appendChild(el("button", {
      class: "btn btn-ghost btn-sm",
      type: "button",
      text: t("tracker.printLaneCard"),
      onclick: function () { printLaneCard(s, date, entry); }
    }));
    actions.appendChild(el("button", {
      class: "btn " + (entry.complete ? "btn-gold" : "btn-ghost") + " btn-sm",
      text: entry.complete ? t("tracker.completed") : t("tracker.markComplete"),
      onclick: function () {
        var saved = ensureLogEntry(date, s);
        saved.entry.complete = !saved.entry.complete;
        if (saved.entry.complete) {
          saved.entry.completedAt = new Date().toISOString();
          if (!saved.entry.startedAt) saved.entry.startedAt = new Date().toISOString();
        }
        saveLogs(saved.logs);
        renderTrackerActive();
        renderTrackerLog();
      }
    }));
    var header = el("div", { style: "display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:14px;" }, [
      el("div", {}, [
        el("h3", { class: "card-title", text: s.name }),
        el("p", { class: "card-muted", style: "margin:0;font-size:.8rem;", text: s.duration + " min | RPE " + s.rpe + " | " + componentLabel(s.focus) + (TS_OK && TS.entrySummary(entry) ? " | " + TS.entrySummary(entry) : "") })
      ]),
      actions
    ]);
    host.appendChild(header);
    var totals = sessionTotals(entry);
    if (totals.sets || totals.reps || totals.volume) {
      host.appendChild(el("div", { class: "tracker-live-summary", style: "display:flex;gap:14px;flex-wrap:wrap;font-size:.8rem;color:var(--gold);margin:2px 0 12px;" }, [
        el("span", { text: totals.sets + " " + t("tracker.sets") }),
        el("span", { text: totals.reps + " " + t("tracker.reps") }),
        totals.volume ? el("span", { text: t("tracker.volume") + " " + totals.volume }) : null
      ]));
    }
    if (s.notes) {
      var brief = el("details", { class: "tracker-session-brief" });
      brief.appendChild(el("summary", { text: t("tracker.sessionBrief") }));
      var briefBody = el("div", { class: "tracker-session-brief-body" });
      parseSessionNotes(s.notes).forEach(function (section) {
        briefBody.appendChild(el("div", { class: "session-brief-section" }, [
          el("h4", { text: section.label }),
          el("p", { text: section.text })
        ]));
      });
      if (!briefBody.children.length) briefBody.appendChild(el("p", { class: "card-muted", text: s.notes }));
      brief.appendChild(briefBody);
      host.appendChild(brief);
    }

    /* Focus mode replaces the checklist with one step at a time, but keeps the
     * same snapshot/results entry underneath so both views see the same data. */
    if (STATE.focus && FOCUS) {
      host.appendChild(buildFocusRunner(s, date, entry));
      return;
    }

    /* ---- session-level result logging (actual RPE, elapsed time, notes) ---- */
    host.appendChild(buildSessionResultForm(entry, date, s));

    var progressTotal = 0, progressDone = 0;
    PHASE_ORDER.forEach(function (key) {
      var phase = s.phases[key];
      if (!phase || !phase.items.length) return;
      host.appendChild(el("h4", { style: "font-family:var(--font-display);text-transform:uppercase;letter-spacing:.06em;font-size:.8rem;color:var(--gold);margin:14px 0 8px;", text: phase.name }));
      phase.items.forEach(function (item) {
        progressTotal++;
        var res = entry.results && entry.results[item.id];
        var done = !!(res && res.done);
        if (done) progressDone++;
        var row = el("div", { class: "list-item tracker-item" + (done ? " done" : "") });
        var toggle = el("button", { class: "tracker-toggle", type: "button", "aria-pressed": String(done), "aria-label": "Mark " + esc(item.label) + " " + (done ? "incomplete" : "complete") }, [
          el("span", { style: "font-size:1.05rem;text-align:center;color:" + (done ? "var(--ok)" : "var(--text-muted)") + ";", text: done ? "\u2713" : "\u25CB" })
        ]);
        toggle.addEventListener("click", function () {
          var saved = ensureLogEntry(date, s);
          var r = saved.entry.results[item.id];
          if (!r) { r = saved.entry.results[item.id] = TS_OK ? TS.newResult(item) : { done: false, actual: null }; }
          r.done = !r.done;
          if (!saved.entry.startedAt) saved.entry.startedAt = new Date().toISOString();
          saveLogs(saved.logs);
          renderTrackerActive();
        });
        row.appendChild(toggle);
        var actualTxt = TS_OK && res ? TS.actualSummary(res) : "";
        var lastText = item.type === "exercise" && item.ref ? lastPerformance(item.ref, lastWorkouts) : "";
        row.appendChild(el("div", { class: "content" }, [
          el("h4", { style: "margin:0;", text: item.label }),
          el("p", { class: "card-muted", style: "margin:0;font-size:.76rem;", text: itemText(item) || " " }),
          lastText ? el("p", { class: "tracker-last", text: lastText }) : null,
          actualTxt ? el("p", { class: "tracker-actual", text: t("tracker.actual") + ": " + actualTxt }) : null
        ]));
        var form = buildResultForm(item, res, date, s);
        row.appendChild(form);
        var logBtn = el("button", { class: "btn btn-ghost btn-sm", type: "button", text: TS_OK && res && TS.actualSummary(res) ? t("action.edit") : t("tracker.log") });
        logBtn.addEventListener("click", function () {
          form.classList.toggle("hidden");
          logBtn.textContent = form.classList.contains("hidden") ? (TS_OK && res && TS.actualSummary(res) ? t("action.edit") : t("tracker.log")) : t("tracker.hide");
        });
        row.appendChild(el("div", { class: "actions", style: "display:flex;gap:6px;align-items:center;" }, [logBtn]));
        buildItemTimers(item, row, s);
        host.appendChild(row);
      });
    });

    var pct = progressTotal ? Math.round((progressDone / progressTotal) * 100) : 0;
    host.appendChild(el("div", { style: "margin-top:16px;" }, [
      el("div", { style: "display:flex;justify-content:space-between;font-size:.76rem;color:var(--text-muted);margin-bottom:6px;" }, [
        el("span", { text: progressDone + "/" + progressTotal + " " + t("tracker.completedLower") }),
        el("span", { text: pct + "%" })
      ]),
      el("div", { class: "progress", role: "progressbar", "aria-label": "Session completion", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(pct) }, [el("div", { class: "progress-bar", style: "width:" + pct + "%;" })]),
      el("div", { style: "display:flex;gap:8px;justify-content:flex-end;margin-top:14px;" }, [
        el("button", { class: "btn btn-ghost btn-sm", text: t("ui.copyToNotes"), onclick: function () { openCopyModal(trackedSessionPlainText(s, date, ensureLogEntry(date, s).entry)); } })
      ])
    ]));
  }

  /* One-exercise-at-a-time runner. Reuses the existing result form, timers and
   * tracker entry; the pure ordering lives in js/data/focus-session.js. */
  function buildFocusRunner(s, date, entry) {
    var all = FOCUS.steps(s);
    var box = el("div", { class: "focus-runner" });
    if (!all.length) {
      box.appendChild(el("p", { class: "card-muted", text: t("tracker.noItemsToRun") }));
      return box;
    }

    var idx = FOCUS.clamp(STATE.focus.index, all.length);
    STATE.focus.index = idx;
    var step = all[idx];
    var item = step.item;
    var res = entry.results && entry.results[item.id];
    var done = !!(res && res.done);
    var prog = FOCUS.progress(s, entry);

    box.appendChild(el("div", { class: "focus-runner-head" }, [
      el("div", {}, [
        el("p", { class: "focus-kicker", text: step.phaseLabel + " · " + t("tracker.stepOf", { n: idx + 1, total: all.length }) }),
        el("h3", { class: "focus-title", text: item.label })
      ]),
      el("span", { class: "focus-progress-text", text: prog.done + "/" + prog.total + " " + t("tracker.doneLower") })
    ]));
    box.appendChild(el("div", { class: "progress", role: "progressbar", "aria-label": "Session completion", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(prog.pct) }, [
      el("div", { class: "progress-bar", style: "width:" + prog.pct + "%;" })
    ]));
    box.appendChild(el("p", { class: "focus-target", text: itemText(item) || t("tracker.completePlanned") }));

    var last = lastPerformance(item.ref || item.id);
    if (last) box.appendChild(el("p", { class: "focus-last", text: last }));

    var doneBtn = el("button", {
      class: "btn " + (done ? "btn-gold" : "btn-ghost") + " btn-sm",
      type: "button",
      text: done ? t("tracker.doneUndo") : t("tracker.markDone"),
      "aria-pressed": String(done)
    });
    doneBtn.addEventListener("click", function () {
      var saved = ensureLogEntry(date, s);
      var r = saved.entry.results[item.id];
      if (!r) { r = saved.entry.results[item.id] = TS_OK ? TS.newResult(item) : { done: false, actual: {} }; }
      r.done = !r.done;
      if (!saved.entry.startedAt) saved.entry.startedAt = new Date().toISOString();
      saveLogs(saved.logs);
      renderTrackerActive();
      renderTrackerLog();
    });
    box.appendChild(el("div", { class: "focus-actions" }, [doneBtn]));

    var form = buildResultForm(item, res, date, s, function () {
      STATE.focus.index = FOCUS.nextIndex(idx, all.length);
      renderTrackerActive();
      renderTrackerLog();
    });
    form.classList.remove("hidden");
    box.appendChild(form);
    buildItemTimers(item, box, s);

    var navRow = el("div", { class: "focus-nav" });
    var prev = el("button", { class: "btn btn-ghost btn-sm", type: "button", text: "← " + t("tracker.previous"), disabled: idx === 0 });
    prev.addEventListener("click", function () {
      STATE.focus.index = FOCUS.prevIndex(idx, all.length);
      renderTrackerActive();
    });
    var next = el("button", { class: "btn btn-gold btn-sm", type: "button", text: idx === all.length - 1 ? t("tracker.finish") : t("tracker.next") + " →" });
    next.addEventListener("click", function () {
      if (idx === all.length - 1) STATE.focus = null;
      else STATE.focus.index = FOCUS.nextIndex(idx, all.length);
      renderTrackerActive();
      renderTrackerLog();
    });
    navRow.appendChild(prev);
    navRow.appendChild(next);
    box.appendChild(navRow);
    return box;
  }

  /* Most recent completed working set for an item, for the focus runner's
   * "Last" line. Uses the same normalized history the Progress view reads. */
  function lastPerformance(itemId, preWorkouts) {
    if (!SET_H || typeof SET_H.lastEntryFor !== "function") return "";
    var workouts = preWorkouts || historyWorkouts();
    var last = SET_H.lastEntryFor(workouts, itemId);
    if (!last) return "";
    var sets = (last.sets || []).filter(function (x) { return !SET_H.isWarmupRow(x); });
    if (!sets.length) return "";
    var first = sets[0];
    var value = "";
    if (first.sec) value = SET_H.fmtSec(first.sec);
    else if (first.w || first.r) value = (first.w ? first.w + " x " : "") + (first.r ? first.r + " reps" : "");
    if (!value) return "";
    return t("tracker.last") + (last.d ? " (" + fmtDate(last.d) + ")" : "") + ": " + value;
  }

  /* Attach bounded guided-workout timers to a tracker item when the plan
   * declares a rest period and/or a timed set (a duration). Parsing + clamping
   * live in the pure BRTimerCore module; an unparseable or 0 value adds no
   * widget. Each instance is tracked so re-render tears it down cleanly. */
  function buildItemTimers(item, row, session) {
    if (!TIMER_CORE || !TIMER_CREATE) return;
    var restSec = TIMER_CORE.fromDurationStr(item.rest);
    var timedSec = TIMER_CORE.fromDurationStr(item.duration);
    if (!restSec && !timedSec) return;
    /* A stable per-workout/per-item storage key lets a running or paused timer
     * self-recover across reloads (durable active-session recovery). */
    var base = session ? TIMER_STATE_PREFIX + session.id + ":" + item.id + ":" : null;
    var box = el("div", { class: "tracker-timers" });
    if (restSec) {
      var restTimer = TIMER_CREATE({ mount: box, variant: "rest", label: "Rest", seconds: restSec, storageKey: base ? base + "rest" : null });
      if (restTimer) activeTimers.push(restTimer);
    }
    if (timedSec) {
      var setTimer = TIMER_CREATE({ mount: box, variant: "set", label: "Timed set", seconds: timedSec, storageKey: base ? base + "set" : null });
      if (setTimer) activeTimers.push(setTimer);
    }
    if (box.childNodes.length) row.appendChild(box);
  }

  /* Live aggregate of the session's logged items: sets / reps / volume. */
  function sessionTotals(entry) {
    var t = { sets: 0, reps: 0, volume: 0 };
    var results = (entry && entry.results) || {};
    Object.keys(results).forEach(function (id) {
      var r = results[id];
      if (!r || r.done !== true) return;
      var a = r.actual || {};
      if (Array.isArray(a.sets) && a.sets.length) {
        a.sets.forEach(function (x) {
          if (!x) return;
          var type = setTypeOf(x);
          t.sets += 1; /* warm-up sets still count as a set, just not toward reps/volume */
          var w = Number(x.weight) || 0;
          var rp = Number(x.reps) || 0;
          if (type === "warmup" || !setTypeCountsVolume(x)) return;
          if (w > 0) t.volume += w * rp;
          t.reps += rp;
        });
      } else {
        var w = Number(a.weight) || 0;
        var rp = Number(a.reps) || 0;
        if (rp) t.sets += 1;
        t.reps += rp;
        if (w > 0) t.volume += w * rp;
      }
    });
    return t;
  }

  function buildSessionResultForm(entry, date, s) {
    var box = el("div", { class: "session-result-form" });
    var grid = el("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;" });
    var fieldBox = function (label, input) {
      return el("label", { class: "field", style: "margin:0;" }, [el("span", { class: "field-label", text: label }), input]);
    };
    function textInput(val, ph) { return el("input", { class: "input", type: "text", value: val || "", placeholder: ph || "" }); }
    var rpeIn = textInput(entry.rpeActual, "e.g. 8");
    var durIn = textInput(entry.durationActual, "e.g. 42 min");
    var notesIn = textInput(entry.notes, "How did it feel?");
    grid.appendChild(fieldBox(t("tracker.actualRpe"), rpeIn));
    grid.appendChild(fieldBox(t("tracker.elapsedTime"), durIn));
    grid.appendChild(fieldBox(t("tracker.sessionNotes"), notesIn));
    box.appendChild(grid);
    var save = el("button", { class: "btn btn-ghost btn-sm", type: "button", text: t("tracker.saveDetails") });
    save.addEventListener("click", function () {
      var saved = ensureLogEntry(date, s);
      saved.entry.rpeActual = rpeIn.value.trim();
      saved.entry.durationActual = durIn.value.trim();
      saved.entry.notes = notesIn.value.trim();
      if (!saved.entry.startedAt) saved.entry.startedAt = new Date().toISOString();
      saveLogs(saved.logs);
      toast(t("toast.sessionResultsSaved"));
      renderTrackerActive();
    });
    box.appendChild(el("div", { style: "display:flex;justify-content:flex-end;margin-top:8px;" }, [save]));
    return box;
  }

  /* Suggested working weight/reps for an empty strength result form, derived
   from the automatic progression engine (last logged session + rule). */
  function suggestedStrengthSet(itemId) {
    if (!ADAPT || !PROG || !SET_H) return null;
    var workouts = ADAPT.workoutsFromLogs(getLogs());
    var lastE = null;
    for (var i = workouts.length - 1; i >= 0; i--) {
      var en = ((workouts[i] || {}).entries || []).filter(function (e) { return e.id === itemId; })[0];
      if (en && (en.sets || []).some(function (s) { return s.done; })) { lastE = en; break; }
    }
    if (!lastE) return null;
    var done = (lastE.sets || []).filter(function (s) { return s.done && !SET_H.isWarmupRow(s); });
    if (!done.length) return null;
    if (done.some(function (s) { return (s.sec || 0) > 0; })) return null; /* timed work: no weight prefill */
    var w = done.reduce(function (m, s) { return Math.max(m, Number(s.w) || 0); }, 0);
    if (!w) return null; /* bodyweight work progresses in reps, not load */
    var r = done.reduce(function (m, s) { return Math.max(m, Number(s.r) || 0); }, 0);
    var p = PROG.nextPrescription(workouts, { id: itemId, mode: "reps", prog: "linear", sets: done.length, reps: r, weight: w, inc: 5 }, {});
    if (!p || p.kind === "off" || p.kind === "hold") return null;
    return { weight: p.weight || w, reps: p.reps || r };
  }

  function isFreestyleSession(s) {
    return !!(s && (s.freestyle === true || (Array.isArray(s.tags) && s.tags.indexOf("Freestyle") !== -1) || /^freestyle-/.test(String(s.id || ""))));
  }

  /* Freestyle prefill: last logged values and progression rules, keyed by the
   * exercise ref (the tracker item's own id is unique per session). */
  function freestylePrefillFor(item, session) {
    if (!FP || !item || !session || !isFreestyleSession(session)) return null;
    var cfg = {
      id: item.ref, mode: itemModeOf(item), sets: Number(item.sets) || 1,
      reps: Number(item.reps) || 0, weight: 0, duration: item.duration,
      bodyweight: !!item.bodyweight, side: !!item.perside
    };
    try {
      var out = FP.prefillList([cfg], historyWorkouts())[0];
      return out || null;
    } catch (e) { return null; }
  }

  function buildResultForm(item, res, date, s, onSaved) {
    var kind = TS_OK ? TS.resultKind(item) : "generic";
    var a = (res && res.actual) || {};
    /* A planned set type (e.g. a drop or back-off set chosen in the Builder)
     * seeds new result rows; rows already logged keep their own stored types. */
    var plannedType = "normal";
    if (item && item.setType) plannedType = SET_TYPES ? SET_TYPES.normalizeType(item.setType) : String(item.setType);
    else if (item && item.warmup) plannedType = "warmup";
    var effortScale = getSettings().effortScale;
    var showRpe = effortScale === "both" || effortScale === "rpe";
    var showRir = effortScale === "both" || effortScale === "rir";
    var fp = freestylePrefillFor(item, s);
    var form = el("div", { class: "log-form hidden" });
    var inputs = {};
    var fieldBox = function (label, input) {
      return el("label", { style: "font-size:.72rem;color:var(--text-muted);display:flex;flex-direction:column;gap:3px;margin:0;" }, [el("span", { text: label }), input]);
    };
    function textInput(val, ph) { return el("input", { class: "input", type: "text", value: val || "", placeholder: ph || "" }); }

    if (fp && fp.source) {
      var srcLabel = fp.source === "progression" ? "progression" : fp.source === "last" ? "your last session" : "the plan";
      form.appendChild(el("p", { class: "card-muted", style: "margin:0 0 6px;font-size:.72rem;", text: "Prefilled from " + srcLabel + "." }));
    }

    var rowsHost, rows = [];
    function renderRows() {
      rowsHost.innerHTML = "";
      rows.forEach(function (row) {
        var wIn = textInput(row.weight, t("field.weight"));
        var rIn = textInput(row.reps, t("field.reps"));
        wIn.addEventListener("input", function () { row.weight = wIn.value; });
        rIn.addEventListener("input", function () { row.reps = rIn.value; });
        var type = row.type || (row.warmup ? "warmup" : "normal");
        var typeSel = setTypeSelect(type, t("field.setType"), function (value) {
          row.type = value;
          row.warmup = value === "warmup";
        });
        var remove = el("button", { class: "btn btn-ghost btn-sm", type: "button", text: "\u00d7", "aria-label": "Remove set" });
        remove.addEventListener("click", function () { rows.splice(rows.indexOf(row), 1); renderRows(); });
        var fields = [fieldBox(t("field.weight"), wIn), fieldBox(t("field.reps"), rIn), fieldBox(t("field.setType"), typeSel)];
        if (showRpe) {
          var rpeIn = textInput(row.rpe || "", t("field.rpeShort"));
          rpeIn.setAttribute("aria-label", "Set RPE");
          rpeIn.style.maxWidth = "66px";
          rpeIn.addEventListener("input", function () { row.rpe = rpeIn.value; });
          fields.push(fieldBox(t("field.rpeShort"), rpeIn));
        }
        if (showRir) {
          var rirIn = textInput(row.rir || "", t("field.rirShort"));
          rirIn.setAttribute("aria-label", "Set RIR");
          rirIn.style.maxWidth = "66px";
          rirIn.addEventListener("input", function () { row.rir = rirIn.value; });
          fields.push(fieldBox(t("field.rirShort"), rirIn));
        }
        fields.push(remove);
        rowsHost.appendChild(el("div", { style: "display:flex;gap:8px;align-items:end;flex-wrap:wrap;" }, fields));
      });
      var add = el("button", { class: "btn btn-ghost btn-sm", type: "button", text: t("tracker.addSet") });
      add.addEventListener("click", function () { rows.push({ weight: "", reps: "", warmup: plannedType === "warmup", type: plannedType, rpe: "", rir: "" }); renderRows(); });
      rowsHost.appendChild(el("div", { style: "margin-top:6px;" }, [add]));
    }

    if (kind === "strength") {
      if (Array.isArray(a.sets) && a.sets.length) {
        rows = a.sets.map(function (x) {
          var type = setTypeOf(x);
          return {
            weight: String(x ? (x.weight || "") : ""), reps: String(x ? (x.reps || "") : ""),
            warmup: type === "warmup", type: type,
            rpe: x && x.rpe != null ? String(x.rpe) : "", rir: x && x.rir != null ? String(x.rir) : ""
          };
        });
      } else if (fp && Array.isArray(fp.rows) && fp.rows.length) {
        rows = fp.rows.map(function (row) {
          return {
            weight: row.w != null ? String(row.w) : "", reps: row.r != null ? String(row.r) : "",
            warmup: false, type: plannedType, rpe: "", rir: ""
          };
        });
      } else {
        var sug = (a.weight || a.reps) ? null : suggestedStrengthSet(item.id);
        if (sug) {
          var n = Math.max(1, Number(item.sets) || 1);
          rows = [];
          for (var k = 0; k < n; k++) rows.push({ weight: String(sug.weight), reps: String(sug.reps), warmup: plannedType === "warmup", type: plannedType, rpe: "", rir: "" });
        } else {
          rows = [{ weight: a.weight || "", reps: a.reps || "", warmup: plannedType === "warmup", type: plannedType, rpe: "", rir: "" }];
        }
      }
      rowsHost = el("div", {});
      form.appendChild(rowsHost);
      renderRows();
    } else if (kind === "timed") {
      var target = fp && fp.target ? fp.target : null;
      inputs.duration = textInput(a.duration || (target && target.sec ? target.sec + " sec" : ""), t("ph.actualDuration"));
      inputs.distance = textInput(a.distance, t("ph.distanceResult"));
      form.appendChild(el("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;" }, [
        fieldBox(t("tracker.actualDuration"), inputs.duration),
        fieldBox(t("tracker.distanceResult"), inputs.distance)
      ]));
    } else if (kind === "cardio") {
      var ct = fp && fp.target ? fp.target : null;
      inputs.duration = textInput(a.duration || (ct && ct.min ? ct.min + " min" : ""), "e.g. 20 min");
      inputs.distance = textInput(a.distance, "e.g. 3 mi");
      inputs.speed = textInput(a.speed || (ct && ct.speed ? String(ct.speed) : ""), "e.g. 6 mph");
      form.appendChild(el("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;" }, [
        fieldBox(t("field.duration"), inputs.duration),
        fieldBox(t("field.distance"), inputs.distance),
        fieldBox(t("field.speedPace"), inputs.speed)
      ]));
    } else {
      inputs.notesFree = textInput(a.notes, "e.g. 3 rounds, full depth");
      form.appendChild(el("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;" }, [fieldBox(t("tracker.actualResult"), inputs.notesFree)]));
    }

    if (showRpe) {
      inputs.rpe = textInput(a.rpe, "e.g. 8");
      form.appendChild(el("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-top:8px;" }, [fieldBox(t("tracker.rpeOptional"), inputs.rpe)]));
    }
    if (showRir) {
      inputs.rir = textInput(a.rir, "e.g. 2");
      form.appendChild(el("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-top:8px;" }, [fieldBox(t("tracker.rirOptional"), inputs.rir)]));
    }

    var save = el("button", { class: "btn btn-gold btn-sm", type: "button", text: t("ui.saveResult") });
    save.addEventListener("click", function () {
      var priorWorkouts = (kind === "strength" && PR_RECORDS && typeof PR_RECORDS.newRecord === "function" && item && item.ref) ? historyWorkouts() : null;
      var saved = ensureLogEntry(date, s);
      var r = saved.entry.results[item.id];
      if (!r) { r = saved.entry.results[item.id] = TS_OK ? TS.newResult(item) : { done: false, actual: {} }; }
      var act = r.actual || (r.actual = {});
      if (kind === "strength") {
        var out = rows.filter(function (row) { return String(row.weight || "").trim() || String(row.reps || "").trim(); })
          .map(function (row) {
            var type = row.type || (row.warmup ? "warmup" : "normal");
            var savedSet = { weight: String(row.weight || "").trim(), reps: String(row.reps || "").trim(), warmup: type === "warmup" };
            if (type !== "normal") savedSet.type = type;
            var setRpe = String(row.rpe || "").trim();
            var setRir = String(row.rir || "").trim();
            if (setRpe) savedSet.rpe = setRpe;
            if (setRir) savedSet.rir = setRir;
            return savedSet;
          });
        act.sets = out;
        var first = out.find(function (x) { return !x.warmup; }) || out[0];
        if (first) { act.weight = first.weight; act.reps = first.reps; }
        else { act.weight = ""; act.reps = ""; }
      } else {
        if (inputs.duration) act.duration = inputs.duration.value.trim();
        if (inputs.distance) act.distance = inputs.distance.value.trim();
        if (inputs.speed) act.speed = inputs.speed.value.trim();
        if (inputs.notesFree) act.notes = inputs.notesFree.value.trim();
      }
      if (inputs.rpe) act.rpe = inputs.rpe.value.trim();
      if (inputs.rir) act.rir = inputs.rir.value.trim();
      var newPr = null;
      if (priorWorkouts && kind === "strength" && Array.isArray(act.sets)) {
        act.sets.forEach(function (loggedSet) {
          if (loggedSet.warmup) return;
          var rec = PR_RECORDS.newRecord(priorWorkouts, item.ref, Number(loggedSet.weight), Number(loggedSet.reps));
          if (rec && (!newPr || rec.weight > newPr.weight)) newPr = rec;
        });
      }
      r.done = true;
      if (!saved.entry.startedAt) saved.entry.startedAt = new Date().toISOString();
      saveLogs(saved.logs);
      toast(newPr ? t("toast.newPr", { weight: newPr.weight, reps: newPr.reps }) : t("toast.savedResult") + " " + item.label);
      if (onSaved) onSaved(r);
      else renderTrackerActive();
    });
    var clearBtn = el("button", { class: "btn btn-danger btn-sm", type: "button", text: t("ui.clear") });
    clearBtn.addEventListener("click", function () {
      var saved = ensureLogEntry(date, s);
      saved.entry.results[item.id] = TS_OK ? TS.newResult(item) : { done: false, actual: {} };
      saveLogs(saved.logs);
      toast(t("toast.clearedResult") + " " + item.label);
      renderTrackerActive();
    });
    form.appendChild(el("div", { style: "display:flex;gap:8px;justify-content:flex-end;margin-top:12px;" }, [clearBtn, save]));
    return form;
  }

  function renderTrackerLog() {
    var logs = getLogs();
    var host = $("#tracker-log");
    host.innerHTML = "";
    var sessions = getSessions();
    var entries = [];
    Object.keys(logs).sort().reverse().forEach(function (date) {
      Object.keys(logs[date].sessions || {}).forEach(function (sid) {
        var e = logs[date].sessions[sid];
        var s = e && e.snapshot || sessions.find(function (x) { return x.id === sid; });
        if (!s || !e || e === true || !e.complete) return;
        entries.push({ date: date, s: s, e: e });
      });
    });
    $("#tracker-empty").classList.toggle("hidden", entries.length > 0);
    entries.forEach(function (en) {
      var doneCount = 0, total = 0;
      PHASE_ORDER.forEach(function (k) { var p = en.s.phases[k]; if (p) { total += p.items.length; p.items.forEach(function (i) { var r = en.e.results && en.e.results[i.id]; if (r && r.done) doneCount++; }); } });
      var pct = total ? Math.round((doneCount / total) * 100) : 0;
      host.appendChild(rowEl(
        el("span", { text: en.e.complete ? "\u2713" : String(pct) + "%", style: "font-family:var(--font-display);font-size:1rem;" }),
        en.s.name,
        fmtDate(en.date) + " | " + doneCount + "/" + total + " " + t("tracker.items") + (en.e.complete ? " | " + t("tracker.completeLower") : ""),
        [
          el("button", { class: "btn btn-ghost btn-sm", text: t("action.copy"), onclick: function () { openCopyModal(trackedSessionPlainText(en.s, en.date, en.e)); } }),
          el("button", { class: "btn btn-ghost btn-sm", text: t("action.print"), onclick: function () { printLaneCard(en.s, en.date, en.e); } }),
          el("button", { class: "btn btn-danger btn-sm", text: "x", title: t("action.delete"), onclick: function () {
            var l = getLogs();
            if (l[en.date]) delete l[en.date].sessions[en.s.id];
            saveLogs(l);
            renderTracker();
          } })
        ]
      ));
    });
  }

  /* ==================== FIELD PARITY HELPERS ==================== */

  /* Plate / warm-up modal. Pure arithmetic lives in js/data/plate-math.js. */
  function plateUnit() {
    var sel = $("#plate-unit");
    return sel && sel.value === "kg" ? "kg" : "lb";
  }

  function fillPlateBars(keep) {
    var sel = $("#plate-bar");
    if (!sel || !PLATE) return;
    var prev = keep || sel.value;
    sel.innerHTML = "";
    PLATE.bars(plateUnit()).forEach(function (b) {
      sel.appendChild(el("option", { value: String(b.weight), text: b.label }));
    });
    var found = Array.prototype.slice.call(sel.options).some(function (o) { return o.value === prev; });
    if (found) sel.value = prev;
  }

  function plateInventory() {
    var input = $("#plate-inventory");
    var raw = input ? input.value : "";
    var parts = raw.split(/[,\s;]+/).map(function (x) { return parseFloat(x); })
      .filter(function (n) { return isFinite(n) && n > 0; });
    return parts.length ? parts : PLATE.defaultPlates(plateUnit());
  }

  function renderPlateMath() {
    var out = $("#plate-output");
    if (!out || !PLATE) return;
    out.innerHTML = "";
    var unit = plateUnit();
    var target = parseFloat($("#plate-target").value);
    var bar = parseFloat($("#plate-bar").value) || PLATE.defaultBarWeight(unit);
    var inventory = plateInventory();

    if (!isFinite(target) || target <= 0) {
      out.appendChild(el("p", { class: "card-muted", style: "margin:0;", text: "Enter a target weight to see plates per side and a warm-up ramp." }));
      return;
    }

    var load = PLATE.platesPerSide(target, { unit: unit, barWeight: bar, inventory: inventory });
    if (load.error) {
      out.appendChild(el("p", { class: "plate-error", text: load.error }));
      return;
    }

    if (load.perSide.length) {
      out.appendChild(el("p", { class: "plate-main" }, [
        el("strong", { text: load.loaded + " " + unit }),
        el("span", { text: " → " + load.perSideText + " " + unit + " per side" })
      ]));
    } else {
      out.appendChild(el("p", { class: "plate-main", text: load.loaded + " " + unit + " — bar only." }));
    }
    if (load.remainder) {
      var dir = load.remainder > 0 ? "short" : "over";
      out.appendChild(el("p", { class: "plate-warn", text: "Closest loadable with this inventory is " + load.loaded + " " + unit + " (" + Math.abs(load.remainder) + " " + unit + " " + dir + ")." }));
    }

    var ramp = PLATE.warmupRamp(target, { unit: unit, barWeight: bar, inventory: inventory });
    if (ramp.length) {
      out.appendChild(el("p", { class: "plate-ramp-title", text: "Warm-up ramp" }));
      var list = el("ul", { class: "plate-ramp" });
      ramp.forEach(function (step) {
        var pct = Math.round(step.pct * 100);
        list.appendChild(el("li", { text: pct + "% — " + step.weight + " " + unit + " × " + step.reps + " (" + step.perSideText + " per side)" }));
      });
      out.appendChild(list);
    }
  }

  function openPlateModal(prefillWeight) {
    if (!PLATE) { toast("Plate math module not loaded"); return; }
    var modal = $("#plate-modal");
    if (!modal) return;
    var unitSel = $("#plate-unit");
    var preferred = getSettings().unit;
    var inv = $("#plate-inventory");
    if (unitSel && unitSel.value !== preferred) {
      unitSel.value = preferred;
      if (inv) inv.value = PLATE.defaultPlates(preferred).join(", ");
    }
    var target = $("#plate-target");
    if (target && prefillWeight && !target.value) target.value = String(prefillWeight);
    if (inv && !inv.value) inv.value = PLATE.defaultPlates(plateUnit()).join(", ");
    fillPlateBars();
    renderPlateMath();
    showModal(modal, target || $("#plate-modal-close"));
  }

  /* Printable lane card: a phone-free plan a leader can carry to the lane.
   * Built into the hidden #print-area, then handed to the browser's print
   * dialog; @media print in css/styles.css hides everything else. */
  function printLaneCard(s, date, entry) {
    var host = $("#print-area");
    if (!host || !s) return;
    host.innerHTML = "";
    var card = el("div", { class: "lane-card" });
    card.appendChild(el("p", { class: "lane-card-kicker", text: "BATTLE RHYTHM - TRAINING LANE CARD" }));
    card.appendChild(el("h1", { class: "lane-card-title", text: s.name }));
    card.appendChild(el("p", { class: "lane-card-meta", text: fmtDate(date) + "  |  " + s.duration + " min  |  RPE " + s.rpe + "  |  " + componentLabel(s.focus) }));
    if (s.notes) card.appendChild(el("p", { class: "lane-card-notes", text: s.notes }));

    PHASE_ORDER.forEach(function (key) {
      var phase = s.phases && s.phases[key];
      if (!phase || !Array.isArray(phase.items) || !phase.items.length) return;
      card.appendChild(el("h2", { class: "lane-card-phase", text: phase.name || PHASE_LABEL[key] }));
      phase.items.forEach(function (item) {
        var res = entry && entry.results && entry.results[item.id];
        var done = !!(res && res.done);
        var row = el("div", { class: "lane-card-item" });
        row.appendChild(el("span", { class: "lane-card-box", text: done ? "[x]" : "[ ]" }));
        var body = el("div", {});
        body.appendChild(el("p", { class: "lane-card-item-name", text: item.label }));
        var target = itemText(item);
        if (target) body.appendChild(el("p", { class: "lane-card-item-target", text: target }));
        var actualTxt = TS_OK && res ? TS.actualSummary(res) : "";
        if (actualTxt) body.appendChild(el("p", { class: "lane-card-item-actual", text: "Actual: " + actualTxt }));
        row.appendChild(body);
        card.appendChild(row);
      });
    });

    if (entry) {
      var meta = [];
      if (entry.rpeActual) meta.push("RPE actual: " + entry.rpeActual);
      if (entry.durationActual) meta.push("Elapsed: " + entry.durationActual);
      if (entry.notes) meta.push("Notes: " + entry.notes);
      if (meta.length) card.appendChild(el("p", { class: "lane-card-meta", text: meta.join("  |  ") }));
    }
    card.appendChild(el("p", { class: "lane-card-safety", text: "Safety: apply risk management (ATP 5-19); respect profiles (DA 3349/DD 689) and environmental guidance (TB MED 507/508)." }));
    card.appendChild(el("p", { class: "lane-card-sign", text: "Leader: ____________________    Date: ____________    Notes: ________________________________" }));
    host.appendChild(card);
    window.print();
  }

  /* ==================== DOCTRINE ==================== */

  function resetAftResultForm() {
    var statusEl = $("#aft-result-status");
    if (statusEl) { statusEl.textContent = ""; statusEl.classList.remove("error-text"); }
    ["#aft-result-date", "#aft-result-value"].forEach(function (sel) {
      var field = $(sel); if (field) field.removeAttribute("aria-invalid");
    });
    $("#aft-result-id").value = "";
    $("#aft-result-date").value = todayStr();
    $("#aft-result-value").value = "";
    $("#aft-result-note").value = "";
    var event = $("#aft-result-event").value;
    $("#aft-result-unit").value = AFT_RESULTS.defaultUnit(event);
  }

  function renderAftResults() {
    if (!AFT_RESULTS) return;
    var eventSelect = $("#aft-result-event");
    var selected = eventSelect.value;
    eventSelect.innerHTML = "";
    AFT_RESULTS.EVENTS.forEach(function (event) {
      eventSelect.appendChild(el("option", { value: event.code, text: event.code + " — " + event.name }));
    });
    if (selected && AFT_RESULTS.eventFor(selected)) eventSelect.value = selected;
    if (!$("#aft-result-date").value) resetAftResultForm();

    var rows = AFT_RESULTS.sortByDate(getAftResults());
    $("#aft-results-summary").textContent = rows.length
      ? rows.length + " personal result" + (rows.length === 1 ? "" : "s") + " recorded."
      : "No personal AFT results recorded yet.";
    var list = $("#aft-results-list");
    list.innerHTML = "";
    rows.forEach(function (record) {
      var event = AFT_RESULTS.eventFor(record.event);
      list.appendChild(el("div", { class: "exercise-card" }, [
        el("div", { class: "exercise-card-main" }, [
          el("h3", { class: "card-title", text: record.event + " — " + (event ? event.name : record.event) }),
          el("p", { class: "card-muted", text: fmtDate(record.date) + " · " + record.value + (record.unit ? " " + record.unit : "") }),
          record.note ? el("p", { class: "card-muted", style: "margin-top:4px;", text: record.note }) : null
        ]),
        el("div", { class: "exercise-card-actions" }, [
          el("button", { class: "btn btn-ghost btn-sm", text: "Edit", onclick: function () {
            $("#aft-result-id").value = record.id;
            $("#aft-result-event").value = record.event;
            $("#aft-result-date").value = record.date;
            $("#aft-result-value").value = record.value;
            $("#aft-result-unit").value = record.unit || "";
            $("#aft-result-note").value = record.note || "";
            $("#aft-result-value").focus();
          } }),
          el("button", { class: "btn btn-danger btn-sm", text: "Delete", onclick: function () {
            saveAftResults(AFT_RESULTS.remove(getAftResults(), record.id).list);
            renderAftResults();
          } })
        ])
      ]));
    });
  }

  function renderDoctrineOverview() {
    var quoteHost = $("#doctrine-quote");
    if (quoteHost) {
      var quote = (DOC.overview || []).find(function (o) { return /movement lethality/i.test(o.title || ""); }) || (DOC.overview || [])[1];
      quoteHost.innerHTML = quote
        ? '<p>' + esc(stripQuotes(quote.text)) + '</p><footer>&mdash; ' + esc(quote.citation) + '</footer>'
        : "";
      quoteHost.classList.toggle("hidden", !quote);
    }
    var dom = $("#doctrine-domains");
    if (dom) {
      dom.innerHTML = "";
      (DOC.components || []).forEach(function (c) {
        dom.appendChild(el("div", { class: "card" }, [
          badge(c.id),
          el("h3", { class: "card-title", style: "margin-top:10px;", text: c.name }),
          el("p", { class: "card-muted", text: stripQuotes(stripPar(c.definition)) }),
          el("p", { class: "card-muted", style: "font-size:.74rem;margin:10px 0 0;", text: c.citation })
        ]));
      });
    }
    var pr = $("#doctrine-principles");
    if (pr) {
      pr.innerHTML = "";
      (DOC.principles || []).forEach(function (p) {
        pr.appendChild(el("div", { class: "card card-accent" }, [
          el("h3", { class: "card-title", text: p.title }),
          el("p", { class: "card-muted", text: stripQuotes(stripPar(p.text)) }),
          el("p", { class: "card-muted", style: "font-size:.74rem;margin:10px 0 0;", text: p.citation })
        ]));
      });
    }
    var sess = $("#doctrine-session-overview");
    if (sess) {
      sess.innerHTML = "";
      sess.appendChild(el("h3", { class: "card-title", text: t("home.oneSessionTitle") }));
      sess.appendChild(el("p", { class: "card-muted", text: t("home.oneSessionSub") }));
      (DOC.sessionStructure || []).forEach(function (s) {
        sess.appendChild(el("div", { style: "padding:10px 0;border-bottom:1px solid var(--border);" }, [
          el("div", { style: "display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;" }, [
            el("h4", { style: "margin:0;font-family:var(--font-display);text-transform:uppercase;letter-spacing:.05em;", text: s.name }),
            el("span", { class: "tags", text: s.duration })
          ]),
          el("p", { class: "card-muted", style: "margin:6px 0 0;", text: stripQuotes(stripPar(s.description)) }),
          el("p", { class: "card-muted", style: "font-size:.72rem;margin:4px 0 0;", text: s.citation })
        ]));
      });
    }
  }

  function renderDoctrine() {
    if (!DOC.aft) return;
    renderDoctrineOverview();
    var sum = DOC.aft.summary || {};
    $("#aft-summary").innerHTML =
      "<strong>" + esc(sum.name || "Army Fitness Test") + "</strong> - " + esc(sum.status || "") +
      "<br><br>" + esc(sum.events || "") + " | " + esc(sum.maxScore || "") +
      "<br><br>" + esc(sum.standards || "") +
      (sum.note ? "<br><br><em>" + esc(sum.note) + "</em>" : "");

    var tbody = $("#aft-table");
    tbody.innerHTML = "";
    (DOC.aft.events || []).forEach(function (e) {
      if (e.code === "cft") return;
      tbody.appendChild(el("tr", {}, [
        el("td", { html: "<strong>" + esc(e.code) + "</strong><br><span style='font-size:.78rem;color:var(--text-muted);'>" + esc(e.name) + "</span>" }),
        el("td", {}, [badge(e.component)]),
        el("td", { text: e.secondary || "-" })
      ]));
    });
    var cft = (DOC.aft.events || []).find(function (e) { return e.code === "cft"; });
    $("#cft-note").innerHTML = cft ? "<strong>" + esc(cft.name) + "</strong><br>" + esc(stripPar(cft.description)) + "<br><span style='font-size:.76rem;'>" + esc(cft.citation) + "</span>" : "";
    renderAftResults();

    var sess = $("#doctrine-session");
    sess.innerHTML = "";
    (DOC.sessionStructure || []).forEach(function (s) {
      sess.appendChild(el("li", {}, [
        el("div", { class: "timeline-label", text: s.duration }),
        el("div", { class: "timeline-title", text: s.name }),
        el("div", { class: "timeline-desc", text: stripQuotes(stripPar(s.description)) }),
        el("div", { class: "tags", style: "margin-top:6px;", text: s.citation })
      ]));
    });

    var drills = $("#doctrine-drills");
    drills.innerHTML = "";
    (DOC.drills || []).forEach(function (d) {
      drills.appendChild(el("div", { class: "card" }, [
        badge(d.component),
        el("h3", { class: "card-title", style: "margin-top:10px;", text: d.name }),
        el("p", { class: "card-muted", text: stripQuotes(stripPar(d.description)) }),
        el("p", { class: "card-muted", style: "font-size:.76rem;", text: d.exercises }),
        el("p", { class: "card-muted", style: "font-size:.72rem;", text: d.citation })
      ]));
    });

    var prog = $("#doctrine-programming");
    prog.innerHTML = "";
    var p = DOC.programming || {};

    prog.appendChild(el("h3", { class: "card-title", text: "Load & Rep Zones (FM 7-22 Table 6-4)" }));
    if (p.loadZones && p.loadZones.length) {
      var zt = el("div", { class: "table-wrap" }, [
        el("table", { class: "table" }, [
          el("thead", {}, [el("tr", {}, ["Goal", "Load", "Reps", "Sets", "Rest", "Recovery"].map(function (h) { return el("th", { text: h }); }))]),
          el("tbody", {}, p.loadZones.map(function (z) {
            return el("tr", {}, [z.goal, z.load, z.reps, z.sets, z.rest, z.recovery].map(function (c) { return el("td", { text: c }); }));
          }))
        ])
      ]);
      prog.appendChild(zt);
    }

    prog.appendChild(el("h3", { class: "card-title", style: "margin-top:22px;", text: "Heart Rate Zones (FM 7-22 Table 6-5)" }));
    var hrList = p.hrZones && (p.hrZones.zones || p.hrZones);
    if (hrList && hrList.length) {
      prog.appendChild(el("div", { class: "table-wrap" }, [
        el("table", { class: "table" }, [
          el("thead", {}, [el("tr", {}, ["Zone", "% HRmax", "Focus"].map(function (h) { return el("th", { text: h }); }))]),
          el("tbody", {}, hrList.map(function (z) {
            return el("tr", {}, [z.zone, z.range, z.label].map(function (c) { return el("td", { text: c }); }));
          }))
        ])
      ]));
      if (p.hrZones.note) prog.appendChild(el("p", { class: "card-muted", style: "font-size:.76rem;margin:6px 0 0;", text: stripPar(p.hrZones.note) + "  " + (p.hrZones.citation || "") }));
    }

    if (p.periods && p.periods.length) {
      prog.appendChild(el("h3", { class: "card-title", style: "margin-top:22px;", text: "Periodization" }));
      p.periods.forEach(function (per) {
        prog.appendChild(el("div", { style: "padding:8px 0;border-bottom:1px solid var(--border);" }, [
          el("h4", { style: "margin:0;font-family:var(--font-display);text-transform:uppercase;letter-spacing:.05em;", text: per.name }),
          el("p", { class: "card-muted", style: "margin:4px 0 0;font-size:.84rem;", text: stripQuotes(stripPar(per.text)) }),
          el("p", { class: "card-muted", style: "font-size:.72rem;margin:4px 0 0;", text: per.citation })
        ]));
      });
    }

    if (p.weeklySplit && p.weeklySplit.length) {
      prog.appendChild(el("h3", { class: "card-title", style: "margin-top:22px;", text: "Weekly Splits" }));
      p.weeklySplit.forEach(function (w) {
        prog.appendChild(el("p", { class: "card-muted", style: "font-size:.84rem;margin:6px 0;", text: w.name + ": " + stripQuotes(stripPar(w.text)) }));
      });
    }

    if (p.templates && p.templates.length) {
      prog.appendChild(el("h3", { class: "card-title", style: "margin-top:22px;", text: "Sample Session Templates" }));
      p.templates.forEach(function (t) {
        var kids = [
          el("h4", { style: "margin:0 0 4px;font-family:var(--font-display);text-transform:uppercase;letter-spacing:.05em;", text: t.title }),
          el("p", { class: "card-muted", style: "font-size:.8rem;margin:0 0 10px;", text: t.minutes + " minutes" })
        ];
        [t.preparation, t.activity, t.recovery].forEach(function (arr, ai) {
          var prefix = ai === 0 ? "Prep" : ai === 1 ? "Activity" : "Recovery";
          (arr || []).forEach(function (x) {
            kids.push(el("p", { style: "font-size:.82rem;margin:2px 0;", text: prefix + ": " + x }));
          });
        });
        prog.appendChild(el("div", { class: "card", style: "margin-bottom:12px;padding:14px;" }, kids));
      });
    }

    var strat = $("#doctrine-strategies");
    strat.innerHTML = "";
    (DOC.strategies || []).forEach(function (s) {
      strat.appendChild(el("div", { class: "card card-accent" }, [
        el("h3", { class: "card-title", text: s.name }),
        el("p", { class: "card-muted", text: stripQuotes(stripPar(s.description)) }),
        el("p", { class: "card-muted", style: "font-size:.72rem;", text: s.citation })
      ]));
    });

    var safety = $("#doctrine-safety");
    safety.innerHTML = "";
    (DOC.safety || []).forEach(function (s) {
      safety.appendChild(el("div", { style: "padding:10px 0;border-bottom:1px solid var(--border);" }, [
        el("h4", { style: "margin:0 0 4px;font-family:var(--font-display);text-transform:uppercase;letter-spacing:.04em;font-size:.92rem;", text: s.title }),
        el("p", { class: "card-muted", style: "margin:0;font-size:.84rem;", text: stripPar(s.text) }),
        el("p", { class: "card-muted", style: "font-size:.72rem;margin:4px 0 0;", text: s.citation })
      ]));
    });

    var src = $("#doctrine-sources");
    src.innerHTML = "";
    (DOC.sources || []).forEach(function (s) {
      src.appendChild(el("div", { style: "padding:8px 0;border-bottom:1px solid var(--border);" }, [
        el("a", { href: s.url, target: "_blank", rel: "noopener", style: "color:var(--gold);", text: s.title + " (" + (s.year || "n.d.") + ") " + s.publisher }),
        el("p", { class: "card-muted", style: "font-size:.76rem;margin:2px 0 0;", text: s.url })
      ]));
    });

    var doctrineDisclaimer = $("#doctrine-disclaimer");
    if (doctrineDisclaimer) doctrineDisclaimer.textContent = DOC.disclaimer || "";
    $("#footer-disclaimer").textContent = DOC.disclaimer || "";
  }

  /* ==================== PROGRESS (openGym-style charts) ==================== */

  function progressData() {
    if (!ONE_RM || !ADAPT || !SET_H) return { workouts: [], ids: [] };
    /* Log results are keyed by the tracker item uid, which is unique per
     * session, so the raw entries carry opaque ids that match no exercise and
     * split one exercise's history across sessions. historyWorkouts() relabels
     * them with the ref from the session snapshot taken when the entry was
     * created. */
    var keyed = historyWorkouts();
    return { workouts: keyed, ids: ADAPT.exercisesWithSetsIn(keyed) };
  }

  /* Find the exercise/drill ref for a tracker item id by scanning each logged
   * session's snapshot for the item. Snapshots are per-session, so the item id
   * is unique across the whole store and the first match is the only one. */
  function snapshotItemRef(logs, sessions, itemId) {
    var dates = Object.keys(logs || {}).filter(function (d) { return d !== "schemaVersion"; });
    for (var i = 0; i < dates.length; i++) {
      var day = logs[dates[i]];
      var sids = Object.keys((day && day.sessions) || {});
      for (var j = 0; j < sids.length; j++) {
        var entry = day.sessions[sids[j]];
        var snap = entry && entry.snapshot
          || sessions.filter(function (x) { return x.id === sids[j]; })[0];
        if (!snap || !snap.phases) continue;
        var keys = Object.keys(snap.phases);
        for (var k = 0; k < keys.length; k++) {
          var items = (snap.phases[keys[k]].items) || [];
          for (var m = 0; m < items.length; m++) {
            if (items[m] && items[m].id === itemId && items[m].ref) return items[m].ref;
          }
        }
      }
    }
    return "";
  }

  /* ---- Block analytics (#19) -------------------------------------------------
   * Rendering only. Every number comes from BR_REGIMENT_ANALYTICS.blockAnalytics,
   * which is the thing that decides what is reportable; this formats what it
   * returned and prints the module's own empty state when there is nothing.
   * A null in the report renders as "not enough data" \u2014 never as 0. */
  function regimentAnalyticsData(regiment) {
    if (!REGANA || !ADAPT) return null;
    var logs = getLogs();
    var raw = ADAPT.workoutsFromLogs(logs);
    var sessions = getSessions();
    var keyed = ADAPT.keyWorkoutsByRef(raw, function (itemId) {
      return snapshotItemRef(logs, sessions, itemId);
    });
    /* Session RPEs the user typed at finish, in chronological order. */
    var rpes = [];
    var dates = Object.keys(logs).filter(function (d) { return d !== "schemaVersion"; }).sort();
    dates.forEach(function (d) {
      var day = logs[d];
      Object.keys((day && day.sessions) || {}).forEach(function (sid) {
        var s = day.sessions[sid];
        if (s && s.complete === true && s.rpeActual != null && String(s.rpeActual).trim() !== "") rpes.push(s.rpeActual);
      });
    });
    var completed = [];
    dates.forEach(function (d) {
      var day = logs[d];
      Object.keys((day && day.sessions) || {}).forEach(function (sid) {
        if (day.sessions[sid] && day.sessions[sid].complete === true) completed.push(d);
      });
    });
    return REGANA.blockAnalytics({
      regiment: regiment,
      workouts: keyed,
      loggedDates: completed,
      rpes: rpes,
      bodyweight: loadBW()
    });
  }

  /* A stat tile. `value` is pre-formatted by the caller so no arithmetic
   * happens in the renderer. */
  function statTile(label, value, note) {
    return el("div", { class: "card", style: "padding:10px 12px;" }, [
      el("div", { class: "card-muted", style: "font-size:.72rem;text-transform:uppercase;letter-spacing:.06em;", text: label }),
      el("div", { style: "font-size:1.25rem;font-weight:700;margin:2px 0;", text: value }),
      note ? el("div", { class: "card-muted", style: "font-size:.74rem;", text: note }) : null
    ]);
  }

  var DIR_WORD = { up: "rising", down: "falling", flat: "flat", insufficient: "not enough data" };

  function pctText(pct) {
    if (pct == null) return "\u2014";
    return (pct > 0 ? "+" : "") + pct + "%";
  }

  function renderRegimentAnalytics() {
    var host = $("#regiment-analytics");
    if (!host) return;
    host.innerHTML = "";
    var regiments = getRegiments();
    if (!REGANA) { host.appendChild(el("p", { class: "card-muted", text: "Regiment analytics module not loaded." })); return; }

    var sel = el("select", { class: "select", style: "max-width:260px;", id: "regiment-analytics-pick" });
    sel.appendChild(el("option", { value: "", text: regiments.length ? "Choose a regiment\u2026" : "No regiments yet" }));
    regiments.forEach(function (r) { sel.appendChild(el("option", { value: r.id, text: r.name || "(unnamed regiment)" })); });
    var current = regiments.filter(function (r) { return r.id === STATE.regimentAnalytics; })[0] || null;
    if (current) sel.value = current.id;
    sel.addEventListener("change", function () { STATE.regimentAnalytics = sel.value; renderRegimentAnalytics(); });

    var head = el("div", { style: "display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px;" }, [
      el("label", { class: "field-label", for: "regiment-analytics-pick", text: "Regiment" }), sel
    ]);
    host.appendChild(head);

    if (!regiments.length) {
      host.appendChild(el("div", { class: "chart-empty", text: "Create a regiment in Plan to see how its block is going." }));
      return;
    }
    if (!current) {
      host.appendChild(el("div", { class: "chart-empty", text: "Pick a regiment to see volume, load and phase trend across its block." }));
      return;
    }

    var r = regimentAnalyticsData(current);
    if (!r) { host.appendChild(el("div", { class: "chart-empty", text: "Regiment analytics module not loaded." })); return; }

    host.appendChild(el("div", { class: "tag-row", style: "margin-bottom:8px;" }, [tag(current.period || "No period")]));
    host.appendChild(el("p", { class: "card-muted", style: "margin:0 0 10px;", text: r.sessionCount + " completed session(s) in the logged history." }));

    if (!r.hasData) {
      host.appendChild(el("div", { class: "chart-empty", text: "No completed sessions logged yet \u2014 there is nothing to analyse for this regiment. Complete sets in the Tracker and they will appear here." }));
      return;
    }

    var tiles = el("div", { class: "card-grid", style: "margin-bottom:12px;" }, [
      statTile("Volume per week", r.volume.first == null ? "\u2014" : Math.round(r.volume.first), DIR_WORD[r.volume.direction] + (r.volume.deltaPct == null ? "" : " (" + pctText(r.volume.deltaPct) + " vs first week)")),
      statTile("Est. strength", r.strength.last == null ? "\u2014" : Math.round(r.strength.last), DIR_WORD[r.strength.direction] + " across " + r.strength.exercises + " exercise(s)"),
      statTile("Block adherence", r.adherence.rate == null ? "\u2014" : r.adherence.rate + "%", r.adherence.expected == null ? "no schedule to measure against" : r.adherence.logged + " of " + r.adherence.expected + " scheduled"),
      statTile("Session RPE", r.rpe.avg == null ? "\u2014" : r.rpe.avg, r.rpe.n + " of " + (r.rpe.n + r.rpe.unrecorded) + " sessions recorded an RPE"),
      statTile("Body weight", r.bodyweight.delta == null ? "\u2014" : (r.bodyweight.delta > 0 ? "+" : "") + r.bodyweight.delta + " " + ((getBWGoal() && getBWGoal().unit) || "lb"), r.bodyweight.n + " weigh-in(s) in the block")
    ]);
    host.appendChild(tiles);

    /* The verdict, in the phase's own words, with the doctrine citation. */
    if (r.verdict) {
      var v = r.verdict;
      var verdictText = v.verdict === "matches"
        ? "Volume and load are moving the way the " + (v.phase.expectation.label || current.period) + " period calls for."
        : v.verdict === "off-phase"
          ? "Off-phase: " + v.offOn.join(" and ") + " moved against what the " + (v.phase.expectation.label || current.period) + " period calls for."
          : "Not enough logged sessions to judge this block against its phase yet.";
      var vEl = el("p", { class: "card-muted", style: "margin:0 0 10px;font-size:.84rem;", text: verdictText + (v.phase.expectation.citation ? "  (" + v.phase.expectation.citation + ")" : "") });
      host.appendChild(vEl);
    }

    /* Per-exercise e1RM across the block, with the sets the numbers came from. */
    if (!r.load.length) {
      host.appendChild(el("div", { class: "chart-empty", text: "No weight-and-rep sets logged for this block, so there is no e1RM progression to show." }));
      return;
    }
    var wrap = el("div", { class: "table-wrap" }, []);
    var table = el("table", { class: "table" }, [
      el("thead", {}, [el("tr", {}, [el("th", { text: "Exercise" }), el("th", { text: "Block e1RM" }), el("th", { text: "Change" })])]),
      el("tbody", {}, r.load.map(function (p) {
        var ex = exerciseIndex()[p.id];
        var span = p.from && p.to
          ? p.from.w + "\u00d7" + p.from.r + " (" + p.from.d + ") \u2192 " + p.to.w + "\u00d7" + p.to.r + " (" + p.to.d + ")"
          : "";
        return el("tr", {}, [
          el("td", { text: ex ? ex.name : p.id }),
          el("td", { text: p.first == null ? "\u2014" : p.first + (span ? "  \u2014  " + span : "") }),
          el("td", { text: p.direction === "insufficient" ? DIR_WORD[p.direction] + " (" + p.points + " session)" : pctText(p.deltaPct) + "  " + DIR_WORD[p.direction] })
        ]);
      }))
    ]);
    wrap.appendChild(table);
    host.appendChild(wrap);
  }

  function setProgressTab(tab, opts) {
    opts = opts || {};
    var allowed = ["overview", "strength", "endurance", "readiness"];
    if (allowed.indexOf(tab) === -1) tab = "overview";
    STATE.progressTab = tab;
    var activeTabEl = null;
    $$("[data-progress-tab]").forEach(function (b) {
      var active = b.getAttribute("data-progress-tab") === tab;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
      b.setAttribute("tabindex", active ? "0" : "-1");
      if (active) activeTabEl = b;
    });
    $$("[data-progress-panel]").forEach(function (p) {
      var active = p.getAttribute("data-progress-panel") === tab;
      p.classList.toggle("active", active);
      if (active) p.removeAttribute("hidden");
      else p.setAttribute("hidden", "hidden");
    });
    if (opts.focus && activeTabEl && typeof activeTabEl.focus === "function") {
      try { activeTabEl.focus({ preventScroll: true }); } catch (e) { activeTabEl.focus(); }
    }
  }

  function snapshotItemLabel(snapshot, itemId) {
    if (!snapshot || !snapshot.phases) return "";
    var keys = ["prep", "activity", "recovery"];
    for (var k = 0; k < keys.length; k++) {
      var phase = snapshot.phases[keys[k]];
      var items = phase && phase.items ? phase.items : [];
      for (var i = 0; i < items.length; i++) {
        if (items[i] && items[i].id === itemId) return items[i].label || items[i].ref || "";
      }
    }
    return "";
  }

  function renderProgressOverviewSummary(workouts) {
    var host = $("#progress-overview-summary");
    if (!host) return;
    host.innerHTML = "";
    if (!TI) { host.appendChild(el("p", { class: "card-muted", text: t("progress.modulesMissing") })); return; }
    var list = workouts || [];
    if (!list.length) { host.appendChild(el("p", { class: "card-muted", text: t("progress.noHistory") })); return; }
    var today = todayStr();
    var unit = getSettings().unit;
    var week = TI.weekSummary(list, today, { weekStartsOn: getSettings().weekStartsOn });
    var monthPrefix = today.slice(0, 7);
    var monthList = list.filter(function (w) { return w && w.d && String(w.d).slice(0, 7) === monthPrefix; });
    var monthVolume = 0, monthSets = 0, monthDays = {};
    monthList.forEach(function (w) {
      monthDays[w.d] = true;
      (w.entries || []).forEach(function (e) {
        (e.sets || []).forEach(function (s) {
          if (!TI.isWorkingSet(s)) return;
          monthSets++;
          monthVolume += (Number(s.w) || 0) * (Number(s.r) || 0);
        });
      });
    });
    var monthPrs = TI.newPrEvents(list).filter(function (e) { return String(e.d).slice(0, 7) === monthPrefix; }).length;
    function summaryBlock(label, values) {
      host.appendChild(el("h4", { class: "recap-subtitle", text: label }));
      var grid = el("div", { class: "recap-grid" });
      values.forEach(function (tile) {
        grid.appendChild(el("div", { class: "recap-tile" }, [
          el("strong", { text: tile[0] }),
          el("span", { class: "card-muted", text: tile[1] })
        ]));
      });
      host.appendChild(grid);
    }
    summaryBlock(t("today.thisWeek"), [
      [String(week.sessions), t("progress.yearSessions")],
      [String(week.activeDays), t("progress.yearActiveDays")],
      [compactNumber(week.volume) + " " + unit, t("progress.yearVolume")],
      [String(week.sets), t("progress.yearSets")],
      [String(week.prs), t("progress.yearPrs")]
    ]);
    summaryBlock(t("progress.thisMonth"), [
      [String(monthList.length), t("progress.yearSessions")],
      [String(Object.keys(monthDays).length), t("progress.yearActiveDays")],
      [compactNumber(monthVolume) + " " + unit, t("progress.yearVolume")],
      [String(monthSets), t("progress.yearSets")],
      [String(monthPrs), t("progress.yearPrs")]
    ]);
  }

  function renderEndurancePanel() {
    var summary = $("#progress-endurance-summary");
    var tbody = $("#progress-endurance-list");
    var empty = $("#progress-endurance-empty");
    var card = $("#progress-endurance-table-card");
    if (!tbody) return;
    var rows = (ADAPT && typeof ADAPT.enduranceRowsFromLogs === "function")
      ? ADAPT.enduranceRowsFromLogs(getLogs(), {
          sessions: getSessions(),
          exerciseFor: function (ref) { return exerciseById(ref); }
        })
      : [];
    tbody.innerHTML = "";
    rows.forEach(function (row) {
      tbody.appendChild(el("tr", {}, [
        el("td", { text: row.date }),
        el("td", { text: row.label }),
        el("td", { text: row.result })
      ]));
    });
    if (card) card.classList.toggle("hidden", rows.length === 0);
    if (empty) empty.classList.toggle("hidden", rows.length > 0);
    if (summary) summary.textContent = rows.length ? t("progress.enduranceCount", { count: rows.length }) : "";
  }

  function renderProgressAft() {
    var summary = $("#progress-aft-summary");
    var host = $("#progress-aft-list");
    var empty = $("#progress-aft-empty");
    if (!host) return;
    var rows = getAftResults();
    if (AFT_RESULTS && AFT_RESULTS.sortByDate) rows = AFT_RESULTS.sortByDate(rows);
    host.innerHTML = "";
    rows.forEach(function (record) {
      var event = AFT_RESULTS && AFT_RESULTS.eventFor ? AFT_RESULTS.eventFor(record.event) : null;
      host.appendChild(el("div", { class: "list-item" }, [
        el("div", { class: "content" }, [
          el("h4", { style: "margin:0;", text: record.event + " \u2014 " + (event ? event.name : record.event) }),
          el("p", { class: "card-muted", style: "margin:2px 0 0;", text: fmtDate(record.date) + " \u00b7 " + record.value + (record.unit ? " " + record.unit : "") }),
          record.note ? el("p", { class: "card-muted", style: "margin:2px 0 0;font-size:.76rem;", text: record.note }) : null
        ])
      ]));
    });
    if (summary) summary.textContent = rows.length ? t("progress.aftCount", { count: rows.length }) : "";
    if (empty) empty.classList.toggle("hidden", rows.length > 0);
  }

  function renderProgress() {
    renderRegimentAnalytics();
    var baseWorkouts = activityWorkouts();
    var hasWorkouts = baseWorkouts.length > 0;
    var hasStrength = false;
    if (hasWorkouts && ADAPT && typeof ADAPT.exercisesWithSetsIn === "function") {
      hasStrength = ADAPT.exercisesWithSetsIn(baseWorkouts).length > 0;
    }
    $("#progress-first-run").classList.toggle("hidden", hasWorkouts);
    $("#progress-overview-content").classList.toggle("hidden", !hasWorkouts);
    $("#progress-strength-content").classList.toggle("hidden", !hasStrength);
    $("#progress-strength-empty").classList.toggle("hidden", hasStrength);

    renderProgressOverviewSummary(baseWorkouts);
    renderPRRecords(baseWorkouts);
    renderCoachPanel($("#progress-coach"), baseWorkouts);
    renderYearRecap(baseWorkouts);
    renderEndurancePanel();
    renderProgressAft();
    renderHeat(baseWorkouts);
    renderRecovery(baseWorkouts);

    if (!ONE_RM || !ADAPT || !SET_H || !CHART) {
      var emptyEl = $("#progress-empty");
      if (emptyEl) emptyEl.textContent = t("progress.modulesMissing");
      setProgressTab(STATE.progressTab);
      return;
    }
    renderStructuralBalance(baseWorkouts);
    var select = $("#progress-ex");
    var exIndex = exerciseIndex();
    var P = progressData();
    var opts = P.ids.map(function (id) {
      var ex = exIndex[id];
      return { id: id, label: ex ? ex.name : id };
    }).filter(function (o) { return !!safeExId(o.id); })
      .sort(function (a, b) { return a.label < b.label ? -1 : a.label > b.label ? 1 : 0; });

    select.innerHTML = "";
    if (!opts.length) {
      select.innerHTML = '<option value="">' + esc(t("progress.noLoggedSets")) + '</option>';
      $("#progress-chart").innerHTML = '<div class="chart-empty">' + esc(t("progress.completeSetsHint")) + '</div>';
      $("#progress-best").textContent = "";
      $("#progress-history").innerHTML = "";
      $("#progress-empty").textContent = t("progress.noHistory");
      setProgressTab(STATE.progressTab);
      return;
    }
    opts.forEach(function (o) { select.appendChild(el("option", { value: o.id, text: o.label })); });
    var current = STATE.progressEx;
    if (!opts.some(function (o) { return o.id === current; })) current = opts[0].id;
    select.value = current;
    renderProgressFor(current);
    setProgressTab(STATE.progressTab);
  }

  /* Exercise ids reach the chart's aria-label and become DOM/localStorage keys,
   * so accept only the shape we actually generate. */
  var EX_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
  function safeExId(id) {
    return typeof id === "string" && EX_ID_RE.test(id) ? id : "";
  }

  function renderProgressFor(exId) {
    if (!exId) return;
    var labelId = safeExId(exId);
    var P = progressData();
    var exIndex = exerciseIndex();
    var formula = getSettings().formula;
    var points = ONE_RM.e1rmSeries(P.workouts, exId, formula);
    var best = ONE_RM.best1RM(P.workouts, exId, formula);
    var chartEl = $("#progress-chart");
    if (!points.length) {
      chartEl.innerHTML = '<div class="chart-empty">' + esc(t("progress.noEstimable")) + '</div>';
    } else {
      CHART.lineChart(chartEl, { points: points, h: 170, unit: "", goal: null, ariaLabel: (labelId || "exercise") + " " + t("progress.e1rm") });
    }
    $("#progress-best").textContent = best
      ? t("progress.bestAllTime", { est: best.est, w: best.w, r: best.r, d: best.d || "" })
      : t("progress.noBest");
    suggestNext(P.workouts, exId);

    var tbody = $("#progress-history");
    var empty = $("#progress-empty");
    tbody.innerHTML = "";
    var rows = 0;
    P.workouts.forEach(function (w) {
      var entry = (w.entries || []).filter(function (e) { return e.id === exId; })[0];
      if (!entry) return;
      var sets = entry.sets || [];
      var volume = SET_H.workoutVolume({ entries: [entry] });
      var reps = sets.reduce(function (n, s) { return n + (Number(s.r) || 0); }, 0);
      var bestIn = ONE_RM.bestSetOf(entry, formula);
      tbody.appendChild(el("tr", {}, [
        el("td", { text: w.d }),
        el("td", { text: String(sets.length) }),
        el("td", { text: String(reps) }),
        el("td", { text: String(volume) }),
        el("td", { text: bestIn ? String(bestIn.est) : "\u2014" })
      ]));
      rows++;
    });
    empty.textContent = rows ? "" : t("progress.noExerciseHistory");
  }

  /* ==================== REMAINING PARITY FEATURES ==================== */

  function setTypeOptions() {
    if (SET_TYPES) return SET_TYPES.TYPES.map(function (t) { return [t.id, t.label]; });
    return [["normal", "Working"], ["warmup", "Warm-up"], ["drop", "Drop set"], ["amrap", "AMRAP"], ["failure", "Failure"], ["backoff", "Back-off"]];
  }
  function setTypeOf(row) {
    if (SET_TYPES) return SET_TYPES.typeOf(row);
    return row && row.warmup ? "warmup" : "normal";
  }
  function setTypeCountsVolume(row) {
    if (SET_TYPES) return SET_TYPES.countsVolume(row);
    return setTypeOf(row) !== "warmup";
  }
  function setTypeSelect(current, label, onChange, readOnly) {
    var sel = el("select", { class: "select", "aria-label": label, disabled: !!readOnly, style: "min-width:90px;" });
    setTypeOptions().forEach(function (o) {
      var opt = el("option", { value: o[0], text: o[1] });
      if (o[0] === current) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener("change", function () { onChange(sel.value); });
    return sel;
  }
  function setTypeField(item, readOnly) {
    var current = SET_TYPES ? SET_TYPES.normalizeType(item.setType) : (item.setType || "normal");
    var sel = setTypeSelect(current, "Set type for " + item.label, function (value) {
      item.setType = value;
      item.warmup = value === "warmup";
    }, readOnly);
    return el("label", { style: "display:flex;flex-direction:column;gap:3px;font-size:.62rem;text-transform:uppercase;letter-spacing:.1em;color:var(--text-muted);" }, [
      document.createTextNode(t("field.setType")), sel
    ]);
  }

  /* Normalized, ref-keyed history used by Progress, PR records and the coach. */
  function historyWorkouts() {
    if (!ADAPT || !SET_H) return [];
    var logs = getLogs();
    var raw = ADAPT.workoutsFromLogs(logs);
    var sessions = getSessions();
    return ADAPT.keyWorkoutsByRef(raw, function (itemId) {
      return snapshotItemRef(logs, sessions, itemId);
    });
  }

  /* Completed-session activity history shared by Home and Progress: includes
   * sessions that had no normalized sets (distance-only, empty complete logs)
   * while keeping strength-specific callers on historyWorkouts(). */
  function activityWorkouts() {
    var keyed = historyWorkouts();
    return (ADAPT && typeof ADAPT.withCompletedSessions === "function")
      ? ADAPT.withCompletedSessions(keyed, getLogs())
      : keyed;
  }

  /* ---- per-rep-range PR records (Progress) ---- */
  function displayExerciseId(id) {
    var ex = exerciseIndex()[id];
    if (ex) return ex.name;
    return String(id || "").replace(/^imported:/, "").replace(/-/g, " ");
  }

  function renderPRRecords(workouts) {
    var host = $("#progress-prs");
    if (!host) return;
    host.innerHTML = "";
    if (!PR_RECORDS) { host.appendChild(el("p", { class: "card-muted", text: t("progress.prModuleMissing") })); return; }
    var groups = PR_RECORDS.allRecords(workouts || []);
    if (!groups.length) {
      host.appendChild(el("p", { class: "card-muted", style: "margin:0;", text: t("progress.prEmpty") }));
      return;
    }
    var table = el("table", { class: "table" }, [
      el("thead", {}, [el("tr", {}, [t("ui.exercise")].concat(PR_RECORDS.BUCKETS.map(function (b) { return b.label; })).map(function (h) { return el("th", { text: h }); }))]),
      el("tbody", {}, groups.map(function (group) {
        var by = {};
        group.records.forEach(function (r) { by[r.bucket] = r; });
        return el("tr", {}, [displayExerciseId(group.id)].concat(PR_RECORDS.BUCKETS.map(function (b) {
          var rec = by[b.id];
          return rec ? rec.weight + " \u00d7 " + rec.reps + (rec.date ? " (" + rec.date + ")" : "") : "\u2014";
        })).map(function (cell, idx) { return idx === 0 ? el("td", { text: cell }) : el("td", { text: cell }); }));
      }))
    ]);
    host.appendChild(el("div", { class: "table-wrap" }, [table]));
  }

  /* ---- local deterministic coach (Home + Progress) ---- */
  function coachInputWorkouts(workouts) {
    var exIndex = exerciseIndex();
    return (workouts || []).map(function (w) {
      return {
        d: w.d, t: w.t,
        entries: (w.entries || []).map(function (e) {
          var ex = exIndex[e.id];
          var mg = [];
          if (ex && MUSC && MUSC.musclesOf) {
            var m = MUSC.musclesOf(ex);
            mg = (m.primary || []).concat(m.secondary || []);
          }
          return { id: e.id, sets: e.sets, muscleGroups: mg };
        })
      };
    });
  }

  function renderCoachPanel(host, workouts) {
    if (!host) return;
    host.innerHTML = "";
    if (!COACH) { host.appendChild(el("p", { class: "card-muted", style: "margin:0;", text: t("coach.moduleMissing") })); return; }
    var tips = COACH.buildTips({ workouts: coachInputWorkouts(workouts), bodyweight: loadBW() }, { today: todayStr() });
    if (!tips || !tips.length) { host.appendChild(el("p", { class: "card-muted", style: "margin:0;", text: t("coach.steady") })); return; }
    var list = el("div", { class: "list" });
    tips.slice(0, 5).forEach(function (tip) {
      var color = tip.level === "warn" ? "var(--warn)" : tip.level === "good" ? "var(--ok)" : "var(--gold)";
      list.appendChild(el("div", { class: "list-item", style: "display:flex;gap:10px;align-items:flex-start;" }, [
        el("span", { style: "width:8px;height:8px;border-radius:50%;background:" + color + ";margin-top:7px;flex:0 0 auto;" }),
        el("div", { class: "content" }, [
          el("h4", { style: "margin:0;", text: tip.title }),
          el("p", { class: "card-muted", style: "margin:2px 0 0;font-size:.8rem;", text: tip.detail }),
          tip.why ? el("p", { class: "card-muted", style: "margin:2px 0 0;font-size:.7rem;", text: t("coach.why") + ": " + tip.why }) : null
        ])
      ]));
    });
    host.appendChild(list);
  }

  /* ---- calculator center ---- */
  function renderCalcHint() {
    var out = $("#calc-result");
    if (!out) return;
    out.innerHTML = "";
    out.appendChild(el("p", { class: "card-muted", style: "margin:0;", text: "Enter values and press Calculate to see the result." }));
  }

  function renderCalcResult() {
    var out = $("#calc-result");
    if (!out || !CALCS) return;
    out.innerHTML = "";
    var r = CALCS.compute(CALC_CURRENT, CALC_VALUES);
    if (!r) return;
    if (r.error) { out.appendChild(el("p", { class: "plate-error", text: r.primary })); return; }
    out.appendChild(el("p", { class: "plate-main" }, [el("strong", { text: r.primary })]));
    if (r.detail) out.appendChild(el("p", { class: "card-muted", style: "margin:4px 0;font-size:.8rem;", text: r.detail }));
    if (r.lines && r.lines.length) {
      var ul = el("ul", { class: "plate-ramp" });
      r.lines.forEach(function (line) { ul.appendChild(el("li", { text: String(line) })); });
      out.appendChild(ul);
    }
  }

  function calcFieldInput(field, value) {
    if (field.type === "select") {
      var sel = el("select", { class: "select", id: "calc-field-" + field.id, "aria-label": field.label });
      (field.options || []).forEach(function (o) {
        var opt = el("option", { value: o.value, text: o.label });
        if (String(value) === String(o.value)) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener("change", function () { CALC_VALUES[field.id] = sel.value; renderCalcResult(); });
      return sel;
    }
    var input = el("input", {
      class: "input", id: "calc-field-" + field.id, type: field.type === "number" ? "number" : "text",
      placeholder: field.placeholder || "", value: value == null ? "" : String(value), "aria-label": field.label
    });
    if (field.type === "number") input.setAttribute("step", "any");
    if (field.min != null) input.setAttribute("min", String(field.min));
    if (field.max != null) input.setAttribute("max", String(field.max));
    input.addEventListener("input", function () { CALC_VALUES[field.id] = input.value; renderCalcResult(); });
    return input;
  }

  function renderCalcFields() {
    var host = $("#calc-fields");
    if (!host || !CALCS) return;
    host.innerHTML = "";
    var calc = CALCS.byId(CALC_CURRENT);
    if (!calc) return;
    $("#calc-blurb").textContent = calc.blurb || "";
    CALC_VALUES = {};
    calc.fields.forEach(function (f) {
      var value = f.default != null ? f.default : "";
      if (CALC_CURRENT === "one-rm" && f.id === "formula") value = getSettings().formula;
      CALC_VALUES[f.id] = value;
      host.appendChild(el("div", { class: "field" }, [
        el("label", { class: "field-label", for: "calc-field-" + f.id, text: f.label }),
        calcFieldInput(f, value)
      ]));
    });
    renderCalcHint();
  }

  function openCalculatorModal(pick) {
    if (!CALCS) { toast("Calculators module not loaded."); return; }
    var modal = $("#calc-modal");
    if (!modal) return;
    var sel = $("#calc-pick");
    sel.innerHTML = "";
    CALCS.CALCULATORS.forEach(function (c) { sel.appendChild(el("option", { value: c.id, text: c.name })); });
    if (pick && CALCS.byId(pick)) CALC_CURRENT = pick;
    else if (!CALCS.byId(CALC_CURRENT)) CALC_CURRENT = CALCS.CALCULATORS[0].id;
    sel.value = CALC_CURRENT;
    renderCalcFields();
    showModal(modal, sel);
  }

  /* ---- CSV/JSON import (workouts + custom exercises) ---- */
  function exerciseIdByName(name) {
    var key = String(name || "").trim().toLowerCase();
    if (!key) return "";
    var hit = allExercises().filter(function (e) { return String(e.name || "").trim().toLowerCase() === key; })[0];
    return hit ? hit.id : "";
  }

  function setImportStatus(statusId, text, isError) {
    var node = statusId ? $("#" + statusId) : null;
    if (node) {
      node.textContent = text || "";
      node.style.color = isError ? "var(--warn)" : "";
    }
    if (text) toast(text);
  }

  function runWorkoutImportFile(file, statusId) {
    if (!file || !IMPORTERS) { setImportStatus(statusId, "Importer module not loaded.", true); return; }
    if (file.size > IMPORTERS.MAX_FILE_BYTES) { setImportStatus(statusId, "That file is too large (limit 2 MB).", true); return; }
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = IMPORTERS.parseWorkoutFile(String(reader.result));
        var out = IMPORTERS.workoutsToLogs(parsed.workouts, getLogs(), { exerciseIdFor: exerciseIdByName });
        if (out.added) saveLogs(out.logs);
        var warn = parsed.warnings && parsed.warnings.length ? " " + parsed.warnings.join(" ") : "";
        var msg;
        if (out.added) msg = "Imported " + out.added + " workout(s)" + (out.skipped ? ", " + out.skipped + " duplicate(s) skipped" : "") + ".";
        else if (out.skipped) msg = "No new workouts imported (" + out.skipped + " duplicate(s) skipped).";
        else msg = "No usable workouts found.";
        setImportStatus(statusId, msg + warn, !out.added && !out.skipped);
        if (out.added) {
          if (STATE.view === "tracker") renderTracker();
          else if (STATE.view === "progress") renderProgress();
          else if (STATE.view === "home") renderHome();
        }
      } catch (err) {
        setImportStatus(statusId, "Import failed: " + (err && err.message ? err.message : "could not read file"), true);
      }
    };
    reader.onerror = function () { setImportStatus(statusId, "Could not read that file.", true); };
    reader.readAsText(file);
  }

  function runExerciseImportFile(file, statusId) {
    if (!file || !IMPORTERS || !CUST) { setImportStatus(statusId, "Importer module not loaded.", true); return; }
    if (file.size > IMPORTERS.MAX_FILE_BYTES) { setImportStatus(statusId, "That file is too large (limit 2 MB).", true); return; }
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = IMPORTERS.parseExerciseFile(String(reader.result));
        if (!parsed.exercises.length) {
          setImportStatus(statusId, (parsed.warnings && parsed.warnings.join(" ")) || "No exercises found.", true);
          return;
        }
        var list = getCustom();
        var names = {};
        list.forEach(function (c) { names[String(c.name || "").toLowerCase()] = true; });
        var added = 0, skipped = 0;
        parsed.exercises.forEach(function (rec) {
          var key = String(rec.name || "").toLowerCase();
          if (names[key]) { skipped++; return; }
          var res = CUST.upsert(list, rec);
          if (res.changed) { list = res.list; names[key] = true; added++; }
        });
        if (added) saveCustom(list);
        var warn = parsed.warnings && parsed.warnings.length ? " " + parsed.warnings.join(" ") : "";
        var msg = added
          ? "Imported " + added + " custom exercise(s)" + (skipped ? ", " + skipped + " skipped" : "") + "."
          : "No new exercises imported" + (skipped ? " (" + skipped + " already exist)" : "") + ".";
        setImportStatus(statusId, msg + warn, !added);
        if (added) {
          var eqSel = $("#filter-equipment");
          if (eqSel) delete eqSel.dataset.filled;
          renderCustomExercises();
          renderLibrary();
        }
      } catch (err) {
        setImportStatus(statusId, "Import failed: " + (err && err.message ? err.message : "could not read file"), true);
      }
    };
    reader.onerror = function () { setImportStatus(statusId, "Could not read that file.", true); };
    reader.readAsText(file);
  }

  /* ---- body-map tap-to-build ---- */
  function buildSessionFromBodyMap(picks) {
    if (!BODY_BUILDER || !picks || !picks.length) return;
    var s = blankSession();
    s.name = "Body-map session (" + picks.length + " exercises)";
    s.phases.activity.items = BODY_BUILDER.buildItems(picks, uid);
    STATE.session = s;
    STATE.sessionReadOnly = false;
    STATE.builderTab = "sessions";
    renderBuilder();
    var editor = $("#session-editor");
    if (editor && editor.scrollIntoView) editor.scrollIntoView({ behavior: "smooth", block: "start" });
    toast(t("toast.bodyMapBuilt", { count: picks.length }));
  }

  function renderBodyMapBuilder() {
    var host = $("#body-map-builder");
    if (!host) return;
    host.innerHTML = "";
    if (!BODY_BUILDER || !MUSC) {
      host.appendChild(el("p", { class: "card-muted", text: t("bodyMap.moduleMissing") }));
      return;
    }
    var toolbar = el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;" });
    ["front", "back"].forEach(function (view) {
      toolbar.appendChild(el("button", {
        class: "chip" + (BODY_MAP.view === view ? " active" : ""), type: "button",
        "aria-pressed": String(BODY_MAP.view === view), text: view === "front" ? t("bodyMap.front") : t("bodyMap.back"),
        onclick: function () { BODY_MAP.view = view; renderBodyMapBuilder(); }
      }));
    });
    if (BODY_MAP.selected.length) {
      toolbar.appendChild(el("button", {
        class: "btn btn-ghost btn-sm", type: "button", text: t("bodyMap.clear"),
        onclick: function () { BODY_MAP.selected = BODY_BUILDER.clearSelection(); renderBodyMapBuilder(); }
      }));
    }
    host.appendChild(toolbar);

    var layout = el("div", { style: "display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start;" });
    var fig = el("div", { class: "body-map-figure", style: "position:relative;width:230px;height:460px;max-width:100%;flex:0 0 auto;", role: "group", "aria-label": "Muscle regions, " + BODY_MAP.view + " view" });
    fig.innerHTML = '<svg width="230" height="460" viewBox="0 0 100 200" aria-hidden="true"><path d="' + BODY_BUILDER.SILHOUETTE[BODY_MAP.view] + '" fill="#222a34" stroke="#3a4656" stroke-width="1"/></svg>';
    BODY_BUILDER.regionsForView(BODY_MAP.view).forEach(function (region) {
      var active = region.muscles.length > 0 && region.muscles.every(function (m) { return BODY_MAP.selected.indexOf(m) !== -1; });
      var btn = el("button", {
        type: "button", "aria-label": region.label, "aria-pressed": String(active), title: region.label,
        text: region.short || region.label, class: "body-map-region" + (active ? " active" : "")
      });
      btn.style.cssText = "position:absolute;left:" + region.x + "%;top:" + (region.y / 2) + "%;width:" + region.w + "%;height:" + (region.h / 2) + "%;" +
        "background:" + (active ? "rgba(212,166,68,.45)" : "transparent") + ";border:1px dashed rgba(212,166,68," + (active ? ".95" : ".4") + ");" +
        "border-radius:6px;color:var(--text);font-size:.48rem;line-height:1.05;padding:0 1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;";
      btn.addEventListener("click", function () {
        BODY_MAP.selected = BODY_BUILDER.toggleRegion(BODY_MAP.selected, region.id);
        renderBodyMapBuilder();
      });
      fig.appendChild(btn);
    });
    layout.appendChild(fig);

    var panel = el("div", { style: "flex:1;min-width:220px;" });
    var selectedLabels = BODY_MAP.selected.map(function (id) { return MUSC.labelOf(id); });
    panel.appendChild(el("p", { class: "card-muted", style: "margin:0 0 6px;font-size:.78rem;", text: selectedLabels.length ? t("bodyMap.selected", { list: selectedLabels.join(", ") }) : t("bodyMap.tap") }));
    if (BODY_MAP.selected.length) {
      var chips = el("div", { class: "tag-row", style: "margin-bottom:8px;" });
      BODY_MAP.selected.forEach(function (id) {
        chips.appendChild(el("button", {
          class: "tags", type: "button", title: t("action.remove") + " " + MUSC.labelOf(id), text: MUSC.labelOf(id) + " \u00d7",
          onclick: function () { BODY_MAP.selected = BODY_MAP.selected.filter(function (x) { return x !== id; }); renderBodyMapBuilder(); }
        }));
      });
      panel.appendChild(chips);
    }
    var matches = BODY_MAP.selected.length ? BODY_BUILDER.matchingExercises(allExercises(), BODY_MAP.selected, 12) : [];
    if (!BODY_MAP.selected.length) {
      panel.appendChild(el("p", { class: "card-muted", style: "font-size:.8rem;", text: t("bodyMap.hint") }));
    } else if (!matches.length) {
      panel.appendChild(el("p", { class: "card-muted", style: "font-size:.8rem;", text: t("bodyMap.noMatches") }));
    } else {
      panel.appendChild(el("p", { class: "card-muted", style: "margin:0 0 6px;font-size:.78rem;", text: t("bodyMap.matches", { count: matches.length }) }));
      var list = el("div", { class: "list" });
      matches.slice(0, 8).forEach(function (m) {
        var ex = m.exercise;
        list.appendChild(el("div", { class: "list-item", style: "display:flex;justify-content:space-between;gap:8px;align-items:center;" }, [
          el("div", { class: "content" }, [
            el("h4", { style: "margin:0;font-size:.9rem;", text: ex.name }),
            el("p", { class: "card-muted", style: "margin:0;font-size:.72rem;", text: (ex.equipment || t("library.noEquipment")) + " \u00b7 " + t("bodyMap.matchesLabel") + " " + m.hits.map(function (h) { return MUSC.labelOf(h); }).join(", ") })
          ]),
          el("button", { class: "btn btn-ghost btn-sm", type: "button", text: t("bodyMap.guide"), "aria-label": t("action.preview") + " " + ex.name, onclick: function () { openExerciseModal(ex.id); } })
        ]));
      });
      panel.appendChild(list);
      var picks = matches.slice(0, 6).map(function (m) { return m.exercise; });
      var build = el("button", { class: "btn btn-gold btn-sm", type: "button", style: "margin-top:8px;", text: t("bodyMap.build", { count: picks.length }) });
      build.addEventListener("click", function () { buildSessionFromBodyMap(picks); });
      panel.appendChild(build);
    }
    layout.appendChild(panel);
    host.appendChild(layout);
  }

  /* ---- rotations / deload planner ---- */
  function createRotationFromPlanner(ids, opts) {
    if (!CYCLES || !ids || !ids.length) return;
    var baseName = String(ROTATION.name || "").trim() || "Rotation";
    var res = CYCLES.materialize(baseName, ids, getSessions(), opts);
    var existing = getSessions();
    var known = {};
    existing.forEach(function (s) { known[s.id] = true; });
    var fresh = res.sessions.filter(function (s) { return !known[s.id]; });
    if (fresh.length) saveSessions(existing.concat(fresh));
    var regs = getRegiments();
    var regKnown = {};
    regs.forEach(function (r) { regKnown[r.id] = true; });
    var newRegs = res.regiments.filter(function (r) { return !regKnown[r.id]; });
    if (newRegs.length) saveRegiments(regs.concat(newRegs));
    if (newRegs.length) {
      toast(t("rotation.created", { weeks: newRegs.length, deloads: fresh.length }));
    } else {
      toast(t("rotation.alreadyCreated"));
    }
    renderBuilder();
  }

  function renderRotationPlanner() {
    var host = $("#rotation-planner");
    if (!host) return;
    host.innerHTML = "";
    if (!CYCLES) { host.appendChild(el("p", { class: "card-muted", text: t("rotation.moduleMissing") })); return; }
    host.appendChild(el("h3", { class: "card-title", style: "font-size:1rem;", text: t("rotation.title") }));
    host.appendChild(el("p", { class: "card-muted", style: "margin:0 0 10px;font-size:.8rem;", text: t("rotation.desc") }));

    var controls = el("div", { style: "display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:8px;" });
    var nameIn = el("input", { class: "input", type: "text", value: ROTATION.name, placeholder: t("rotation.namePh"), style: "max-width:240px;", "aria-label": t("rotation.nameAria") });
    nameIn.addEventListener("input", function () { ROTATION.name = nameIn.value; });
    controls.appendChild(nameIn);
    var weeksIn = el("input", { class: "input", type: "number", min: "1", max: "52", value: String(ROTATION.weeks), style: "max-width:78px;", "aria-label": "Rotation weeks" });
    weeksIn.addEventListener("input", function () { ROTATION.weeks = Math.max(1, Math.min(52, parseInt(weeksIn.value, 10) || 4)); });
    weeksIn.addEventListener("change", function () { renderRotationPlanner(); });
    controls.appendChild(el("label", { style: "font-size:.74rem;color:var(--text-muted);display:flex;align-items:center;gap:4px;" }, [el("span", { text: t("rotation.weeks") }), weeksIn]));
    var deloadIn = el("input", { class: "input", type: "number", min: "0", max: "12", value: String(ROTATION.deloadEvery), style: "max-width:68px;", "aria-label": "Deload every N weeks (0 = off)" });
    deloadIn.addEventListener("input", function () { ROTATION.deloadEvery = Math.max(0, Math.min(12, parseInt(deloadIn.value, 10) || 0)); });
    deloadIn.addEventListener("change", function () { renderRotationPlanner(); });
    controls.appendChild(el("label", { style: "font-size:.74rem;color:var(--text-muted);display:flex;align-items:center;gap:4px;" }, [el("span", { text: t("rotation.deloadEvery") }), deloadIn, el("span", { text: t("rotation.weeksOff") })]));
    var weekendBox = el("input", { type: "checkbox", checked: !!ROTATION.includeWeekends, "aria-label": "Include weekends" });
    weekendBox.addEventListener("change", function () { ROTATION.includeWeekends = weekendBox.checked; renderRotationPlanner(); });
    controls.appendChild(el("label", { style: "font-size:.74rem;color:var(--text-muted);display:flex;align-items:center;gap:4px;" }, [weekendBox, el("span", { text: t("rotation.includeWeekends") })]));
    var taperBox = el("input", { type: "checkbox", checked: !!ROTATION.taper, "aria-label": "Taper final week" });
    taperBox.addEventListener("change", function () { ROTATION.taper = taperBox.checked; renderRotationPlanner(); });
    controls.appendChild(el("label", { style: "font-size:.74rem;color:var(--text-muted);display:flex;align-items:center;gap:4px;" }, [taperBox, el("span", { text: t("rotation.taper") })]));
    host.appendChild(controls);

    var sessions = getSessions();
    var chips = el("div", { class: "chip-row", style: "margin:4px 0 10px;" });
    if (!sessions.length) chips.appendChild(el("p", { class: "card-muted", style: "margin:0;font-size:.8rem;", text: t("rotation.noSessions") }));
    sessions.forEach(function (s) {
      var on = !!ROTATION.selected[s.id];
      chips.appendChild(el("button", {
        class: "chip" + (on ? " active" : ""), type: "button", "aria-pressed": String(on), text: s.name,
        onclick: function () { if (ROTATION.selected[s.id]) delete ROTATION.selected[s.id]; else ROTATION.selected[s.id] = true; renderRotationPlanner(); }
      }));
    });
    host.appendChild(chips);

    var ids = sessions.filter(function (s) { return ROTATION.selected[s.id]; }).map(function (s) { return s.id; });
    var opts = { weeks: ROTATION.weeks, deloadEvery: ROTATION.deloadEvery, includeWeekends: ROTATION.includeWeekends, taper: ROTATION.taper };
    var preview = CYCLES.rotation(ids, opts);
    if (preview.length) {
      var box = el("div", { class: "plate-output", style: "margin:8px 0;" });
      preview.slice(0, 6).forEach(function (wk) {
        var dayText = wk.days.filter(function (d) { return d.sessions.length; }).map(function (d) {
          return d.name + ": " + d.sessions.map(function (id) { return sessionName(id); }).join(", ");
        }).join("  |  ");
        box.appendChild(el("p", { style: "margin:2px 0;font-size:.78rem;", text: t("rotation.week", { week: wk.week, phase: wk.phase, deload: wk.deload ? t("rotation.deloadSuffix") : "", days: dayText }) }));
      });
      if (preview.length > 6) box.appendChild(el("p", { class: "card-muted", style: "margin:2px 0;font-size:.74rem;", text: "+" + (preview.length - 6) + " " + t("rotation.moreWeeks") }));
      host.appendChild(box);
    }
    var create = el("button", {
      class: "btn btn-gold btn-sm", type: "button", disabled: !ids.length,
      text: ids.length ? t("rotation.create", { sessions: ids.length, weeks: opts.weeks }) : t("rotation.pick")
    });
    create.addEventListener("click", function () { createRotationFromPlanner(ids, opts); });
    host.appendChild(create);
  }

  /* ---- install prompt + Web Share (with copy fallback) ---- */
  function updateInstallButtons() {
    var show = !!installPromptEvent;
    ["#install-app-btn", "#settings-install-btn", "#drawer-install"].forEach(function (sel) {
      var node = $(sel);
      if (node) node.classList.toggle("hidden", !show);
    });
  }
  function initInstallPrompt() {
    window.addEventListener("beforeinstallprompt", function (event) {
      event.preventDefault();
      installPromptEvent = event;
      updateInstallButtons();
    });
    window.addEventListener("appinstalled", function () {
      installPromptEvent = null;
      updateInstallButtons();
      toast("Battle Rhythm installed");
    });
    updateInstallButtons();
  }
  function promptInstall() {
    if (!installPromptEvent) { toast("Use your browser menu's Install app / Add to Home Screen option."); return; }
    var ev = installPromptEvent;
    installPromptEvent = null;
    updateInstallButtons();
    try {
      ev.prompt();
      if (ev.userChoice && ev.userChoice.then) {
        ev.userChoice.then(function (choice) {
          toast(choice && choice.outcome === "accepted" ? "Installing Battle Rhythm" : "Install dismissed");
        });
      }
    } catch (e) { toast("Install prompt unavailable"); }
  }
  function fallbackShare(title, text, url) {
    openCopyModal((title ? title + "\n\n" : "") + text + (url ? "\n\n" + url : ""));
  }
  function shareText(title, text, url) {
    if (navigator.share) {
      try {
        return navigator.share({ title: title, text: text, url: url }).then(function () { toast("Shared"); }, function (err) {
          if (err && err.name === "AbortError") return;
          fallbackShare(title, text, url);
        });
      } catch (e) { fallbackShare(title, text, url); return; }
    }
    fallbackShare(title, text, url);
  }
  function shareSession(s) {
    if (!s) return;
    shareText(s.name, sessionPlainText(s), location.origin + location.pathname + "#builder");
  }
  function shareApp() {
    shareText("Battle Rhythm", "H2F workout planning and tracking for Army units \u2014 works offline.", location.origin + location.pathname);
  }

  /* ==================== FREESTYLE, CIRCUIT TIMER, PLAN LINKS ==================== */

  /* ---- freestyle session flow (Tracker) ---- */
  function renderFreestylePanel() {
    var panel = $("#freestyle-panel");
    var btn = $("#start-freestyle-btn");
    if (!panel) return;
    panel.classList.toggle("hidden", !FREESTYLE.open);
    if (btn) {
      btn.textContent = FREESTYLE.open ? t("freestyle.close") : t("freestyle.start");
      btn.setAttribute("aria-expanded", String(FREESTYLE.open));
    }
    if (!FREESTYLE.open) return;
    panel.innerHTML = "";
    var pickRow = el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center;" });
    var sel = el("select", { class: "select", id: "freestyle-exercise", style: "flex:1;min-width:220px;", "aria-label": "Exercise to add" });
    sel.appendChild(el("option", { value: "", text: t("freestyle.choose") }));
    allExercises().forEach(function (e) {
      sel.appendChild(el("option", { value: e.id, text: e.name + " (" + componentLabel(e.component) + ")" }));
    });
    var add = el("button", { class: "btn btn-gold btn-sm", type: "button", id: "freestyle-add", text: t("freestyle.add") });
    add.addEventListener("click", function () {
      var id = sel.value;
      if (!id) { toast(t("toast.pickExercise")); return; }
      if (FREESTYLE.picks.indexOf(id) === -1) FREESTYLE.picks.push(id);
      renderFreestylePanel();
    });
    pickRow.appendChild(sel);
    pickRow.appendChild(add);
    panel.appendChild(pickRow);

    if (!FREESTYLE.picks.length) {
      panel.appendChild(el("p", { class: "card-muted", style: "margin:10px 0 0;font-size:.8rem;", text: t("freestyle.empty") }));
      return;
    }
    var chips = el("div", { class: "chip-row", style: "margin-top:10px;" });
    FREESTYLE.picks.forEach(function (id) {
      var ex = exerciseById(id);
      if (!ex) return;
      var chip = el("span", { class: "tags", style: "display:inline-flex;align-items:center;gap:6px;" }, [
        document.createTextNode(ex.name),
        el("button", { class: "btn-icon", type: "button", text: "\u00d7", title: t("action.remove") + " " + ex.name, "aria-label": t("action.remove") + " " + ex.name, onclick: function () {
          FREESTYLE.picks = FREESTYLE.picks.filter(function (x) { return x !== id; });
          renderFreestylePanel();
        } })
      ]);
      chips.appendChild(chip);
    });
    panel.appendChild(chips);
    var start = el("button", { class: "btn btn-gold btn-sm", type: "button", id: "freestyle-start", style: "margin-top:10px;", text: t("freestyle.startCount", { count: FREESTYLE.picks.length }) });
    start.addEventListener("click", startFreestyleSession);
    panel.appendChild(start);
  }

  function startFreestyleSession() {
    if (!FREESTYLE.picks.length) return;
    var date = ($("#track-date") && $("#track-date").value) || STATE.date || todayStr();
    var s = blankSession();
    s.id = "freestyle-" + uid();
    s.name = "Freestyle " + fmtDate(date) + " (" + FREESTYLE.picks.length + ")";
    s.duration = 45;
    s.rpe = 7;
    s.format = "session";
    s.tags = ["Freestyle"];
    s.notes = "";
    s.safetyConfirmed = true;
    s.phases.activity.items = FREESTYLE.picks.map(function (id) {
      var ex = exerciseById(id);
      return ex ? newItemFromExercise(ex) : null;
    }).filter(Boolean);
    if (!s.phases.activity.items.length) { toast(t("toast.pickOneExercise")); return; }
    var all = getSessions();
    all.push(s);
    saveSessions(all);
    store(KEYS.trackerActive, { sessionId: s.id, date: date });
    STATE.date = date;
    STATE.focus = null;
    FREESTYLE.open = false;
    FREESTYLE.picks = [];
    renderTracker();
    renderFreestylePanel();
    toast(t("toast.freestyleStarted", { count: s.phases.activity.items.length }));
  }

  /* ---- circuit / interval timer (Tracker) ---- */
  function clearCircuitInterval() {
    if (CIRCUIT.timerId) { clearInterval(CIRCUIT.timerId); CIRCUIT.timerId = null; }
  }

  function circuitSeconds(text) {
    if (TIMER_CORE) return TIMER_CORE.fromDurationStr(String(text == null ? "" : text));
    var n = parseInt(text, 10);
    return isFinite(n) && n >= 0 ? n : 0;
  }

  function parseCircuitInputs() {
    return {
      rounds: parseInt(CIRCUIT.inputs.rounds, 10) || 3,
      work: circuitSeconds(CIRCUIT.inputs.work),
      rest: circuitSeconds(CIRCUIT.inputs.rest)
    };
  }

  function circuitPlan() {
    if (!CIRCUIT.plan) CIRCUIT.plan = CT.createPlan(parseCircuitInputs());
    return CIRCUIT.plan;
  }

  function circuitElapsedNow() {
    return CIRCUIT.running ? CIRCUIT.elapsed + (performance.now() - CIRCUIT.startedAt) : CIRCUIT.elapsed;
  }

  function updateCircuitDisplay() {
    var timeEl = $("#circuit-timer-time");
    if (!timeEl) return;
    var plan = circuitPlan();
    var st = CT.at(plan, circuitElapsedNow());
    if (st && st.done) {
      CIRCUIT.elapsed = plan.totalMs;
      if (CIRCUIT.running) { CIRCUIT.running = false; clearCircuitInterval(); }
      st = CT.at(plan, plan.totalMs);
    }
    var phaseEl = $("#circuit-timer-phase");
    var statusEl = $("#circuit-timer-status");
    var toggle = $("#circuit-timer-toggle");
    timeEl.textContent = CT.format(st ? st.remainingMs : 0);
    if (phaseEl) {
      phaseEl.textContent = st.done
        ? t("circuit.completeRounds", { count: st.totalRounds })
        : t("circuit.roundOf", { round: st.round, total: st.totalRounds, phase: st.kind === "work" ? t("circuit.work") : t("circuit.rest") });
    }
    if (statusEl) statusEl.textContent = st.done ? t("circuit.complete") : (CIRCUIT.running ? t("circuit.running") : (CIRCUIT.elapsed > 0 ? t("circuit.paused") : t("circuit.ready")));
    if (toggle) toggle.textContent = CIRCUIT.running ? t("circuit.pause") : (st.done ? t("circuit.restart") : (CIRCUIT.elapsed > 0 ? t("circuit.resume") : t("ui.start")));
  }

  function circuitTick() {
    var plan = circuitPlan();
    var st = CT.at(plan, circuitElapsedNow());
    if (st && st.done) {
      CIRCUIT.elapsed = plan.totalMs;
      CIRCUIT.running = false;
      clearCircuitInterval();
    }
    updateCircuitDisplay();
    if (!CIRCUIT.running) clearCircuitInterval();
  }

  function toggleCircuitTimer() {
    var plan = circuitPlan();
    if (CIRCUIT.running) {
      CIRCUIT.elapsed = Math.min(plan.totalMs, circuitElapsedNow());
      CIRCUIT.running = false;
      clearCircuitInterval();
      updateCircuitDisplay();
      return;
    }
    /* A fresh start or restart picks up unsaved config edits; a paused
     * mid-session timer keeps its original plan. */
    if (CIRCUIT.elapsed === 0 || CIRCUIT.elapsed >= plan.totalMs) {
      CIRCUIT.plan = CT.createPlan(parseCircuitInputs());
      plan = CIRCUIT.plan;
      CIRCUIT.elapsed = 0;
    }
    CIRCUIT.running = true;
    CIRCUIT.startedAt = performance.now();
    clearCircuitInterval();
    CIRCUIT.timerId = setInterval(circuitTick, 200);
    updateCircuitDisplay();
  }

  function resetCircuitTimerRun() {
    CIRCUIT.running = false;
    clearCircuitInterval();
    CIRCUIT.elapsed = 0;
    updateCircuitDisplay();
  }

  function applyCircuitInputs() {
    CIRCUIT.plan = CT.createPlan(parseCircuitInputs());
    CIRCUIT.running = false;
    clearCircuitInterval();
    CIRCUIT.elapsed = 0;
    updateCircuitDisplay();
  }

  function skipCircuitSegment() {
    var plan = circuitPlan();
    var now = circuitElapsedNow();
    var next = CT.nextSegmentStartMs(plan, now);
    if (CIRCUIT.running) {
      CIRCUIT.elapsed = next;
      CIRCUIT.startedAt = performance.now();
      if (next >= plan.totalMs) { CIRCUIT.elapsed = plan.totalMs; CIRCUIT.running = false; clearCircuitInterval(); }
    } else {
      CIRCUIT.elapsed = next;
    }
    updateCircuitDisplay();
  }

  function syncCircuitSession(session) {
    if (session && session.format === "circuit" && CIRCUIT.sessionId !== session.id) {
      CIRCUIT.sessionId = session.id;
      var c = session.circuit || {};
      CIRCUIT.inputs = {
        rounds: String(c.rounds || 3),
        work: String(c.work || "45 sec"),
        rest: String(c.rest || "30 sec")
      };
      CIRCUIT.plan = null;
      CIRCUIT.elapsed = 0;
      CIRCUIT.running = false;
      clearCircuitInterval();
    } else if (!session) {
      CIRCUIT.sessionId = null;
    }
  }

  function renderCircuitTimer(session) {
    var host = $("#circuit-timer");
    if (!host) return;
    host.innerHTML = "";
    if (!CT || !TIMER_CORE) {
      host.appendChild(el("p", { class: "card-muted", style: "margin:0;", text: t("circuit.moduleMissing") }));
      return;
    }
    syncCircuitSession(session);
    var fields = el("div", { style: "display:flex;gap:10px;flex-wrap:wrap;align-items:end;" });
    function cfgField(label, key, width) {
      var input = el("input", { class: "input", type: "text", value: CIRCUIT.inputs[key] || "", "aria-label": label, style: "max-width:" + width + "px;" });
      input.addEventListener("input", function () { CIRCUIT.inputs[key] = input.value; });
      return el("label", { style: "font-size:.72rem;color:var(--text-muted);display:flex;flex-direction:column;gap:3px;" }, [
        el("span", { text: label }), input
      ]);
    }
    fields.appendChild(cfgField(t("circuit.rounds"), "rounds", 70));
    fields.appendChild(cfgField(t("circuit.workInput"), "work", 130));
    fields.appendChild(cfgField(t("circuit.restInput"), "rest", 130));
    var apply = el("button", { class: "btn btn-ghost btn-sm", type: "button", text: t("circuit.apply") });
    apply.addEventListener("click", applyCircuitInputs);
    fields.appendChild(apply);
    host.appendChild(fields);

    var readout = el("div", { style: "display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-top:12px;" }, [
      el("time", { id: "circuit-timer-time", role: "timer", "aria-live": "off", style: "font-family:var(--font-display);font-size:2.2rem;font-weight:700;color:var(--gold);line-height:1;" }),
      el("div", {}, [
        el("div", { id: "circuit-timer-phase", style: "font-size:.82rem;color:var(--text);" }),
        el("div", { class: "card-muted", style: "font-size:.74rem;", text: t("circuit.hint") })
      ])
    ]);
    host.appendChild(readout);

    var controls = el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;" });
    var toggle = el("button", { class: "btn btn-gold btn-sm", type: "button", id: "circuit-timer-toggle", text: t("ui.start") });
    toggle.addEventListener("click", toggleCircuitTimer);
    var skip = el("button", { class: "btn btn-ghost btn-sm", type: "button", text: t("circuit.skip") });
    skip.addEventListener("click", skipCircuitSegment);
    var reset = el("button", { class: "btn btn-ghost btn-sm", type: "button", text: t("ui.reset") });
    reset.addEventListener("click", resetCircuitTimerRun);
    controls.appendChild(toggle);
    controls.appendChild(skip);
    controls.appendChild(reset);
    host.appendChild(controls);
    updateCircuitDisplay();
  }

  /* ---- plan link + QR share ---- */
  function customShareSessions() {
    return getSessions().filter(function (s) { return !isPreset(s); });
  }

  function openPlanShareModal() {
    if (!PLAN || typeof PLAN.encodePlanLink !== "function") { toast(t("plan.moduleMissing")); return; }
    var custom = customShareSessions();
    var regiments = getRegiments();
    if (!custom.length && !regiments.length) { toast(t("plan.nothingToShare")); return; }
    var payload = PLAN.encodePlanLink(custom, regiments);
    var url = location.href.split("#")[0] + "#plan=" + payload;
    var input = $("#plan-share-url");
    var qrHost = $("#plan-share-qr");
    var note = $("#plan-share-note");
    if (input) input.value = url;
    if (qrHost) qrHost.innerHTML = "";
    var qrOk = false;
    if (url.length > 2900) {
      if (note) note.textContent = t("plan.tooLarge");
    } else if (!QR) {
      if (note) note.textContent = t("plan.qrMissing");
    } else {
      try {
        var svg = QR.svg(url, { scale: 4, label: t("plan.qrLabel") });
        if (qrHost) qrHost.innerHTML = svg;
        qrOk = true;
      } catch (e) {
        if (note) note.textContent = t("plan.qrFailed");
      }
    }
    if (qrOk && note) {
      note.textContent = t("plan.qrNote", { sessions: custom.length, regiments: regiments.length, length: url.length });
    }
    var dl = $("#plan-share-qr-download");
    if (dl) dl.disabled = !qrOk;
    showModal($("#plan-share-modal"), input);
    if (input) { input.focus(); if (input.select) input.select(); }
  }

  function closePlanShareModal() {
    hideModal($("#plan-share-modal"));
  }

  function downloadPlanQr() {
    var host = $("#plan-share-qr");
    var svg = host && host.querySelector("svg");
    if (!svg) { toast(t("plan.noQrDownload")); return; }
    var blob = new Blob([svg.outerHTML], { type: "image/svg+xml" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = "battle-rhythm-plan-qr.svg";
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  function importPlanFromHash() {
    if (!PLAN || typeof PLAN.importPlanLink !== "function") return false;
    var hash = window.location.hash || "";
    if (hash.indexOf("plan=") === -1) return false;
    var imported = 0;
    try {
      var res = PLAN.importPlanLink(hash, { sessions: getSessions(), regiments: getRegiments() });
      imported = res.added || 0;
      if (imported) {
        saveSessions(res.sessions);
        saveRegiments(res.regiments);
        toast(t("plan.imported", { count: imported }));
      } else {
        toast(t("plan.alreadySaved"));
      }
    } catch (e) {
      toast(t("plan.importFailed", { reason: e && e.message ? e.message : "invalid link" }));
    }
    try { history.replaceState(null, "", "#builder"); } catch (err) {}
    return imported > 0;
  }

  /* ==================== TODAY HUB, QUICK START, RECAP, BALANCE ==================== */

  function formatTodayLabel(iso) {
    try {
      var d = new Date(iso + "T12:00:00");
      return d.toLocaleDateString(currentLocale() === "en" ? undefined : currentLocale(), { weekday: "long", month: "long", day: "numeric" });
    } catch (e) { return fmtDate(iso); }
  }

  function shortWeekdayLabel(iso) {
    try {
      var d = new Date(iso + "T12:00:00");
      return d.toLocaleDateString(currentLocale() === "en" ? undefined : currentLocale(), { weekday: "short" });
    } catch (e) { return weekdayName(TI ? TI.weekdayIndex(iso) : 0); }
  }

  function compactNumber(value) {
    var n = Math.round(Number(value) || 0);
    if (n >= 100000) return Math.round(n / 1000) + "k";
    if (n >= 10000) return (n / 1000).toFixed(1) + "k";
    try { return n.toLocaleString(currentLocale() === "en" ? undefined : currentLocale()); } catch (e) { return String(n); }
  }

  function renderHomeRoutines() {
    var host = $("#home-routines");
    if (!host) return;
    host.innerHTML = "";
    var sessions = getSessions();
    var empty = $("#home-routines-empty");
    if (!sessions.length) {
      host.appendChild(el("p", { class: "card-muted", text: t("today.noSessions") }));
      if (empty) empty.classList.add("hidden");
      return;
    }
    var filtered = SP
      ? SP.filterSessions(sessions, { query: STATE.routineQuery, category: STATE.routineCategory, isPreset: isPreset })
      : sessions;
    var searching = !!(STATE.routineQuery || (STATE.routineCategory && STATE.routineCategory !== "all"));
    var picks = filtered.slice(0, searching ? 24 : 8);
    if (empty) empty.classList.toggle("hidden", picks.length > 0);
    if (!picks.length) return;
    picks.forEach(function (s) {
      var count = sessionCount(s);
      var parts = sessionTitleParts(s);
      var card = el("div", { class: "routine-card" });
      var top = el("div", { class: "routine-card-top" }, [
        badge(s.focus),
        el("div", { class: "routine-card-tags" }, [
          parts.ref ? el("span", { class: "tags", text: parts.ref }) : null,
          el("span", { class: "tags", text: s.duration + " min" })
        ].filter(Boolean))
      ]);
      card.appendChild(top);
      card.appendChild(el("h3", { class: "routine-card-title", text: parts.title }));
      card.appendChild(el("p", { class: "card-muted", style: "margin:2px 0 10px;font-size:.74rem;", text: count + " " + t("tracker.items") + " \u00b7 RPE " + s.rpe }));
      var actions = el("div", { class: "routine-card-actions" });
      var start = el("button", { class: "btn btn-gold btn-sm", type: "button", text: t("today.startWorkout") });
      start.addEventListener("click", function () { openStartModal(s.id); });
      var view = el("button", { class: "btn btn-ghost btn-sm", type: "button", text: t("today.view") });
      view.addEventListener("click", function () { viewSession(s); });
      actions.appendChild(start); actions.appendChild(view);
      card.appendChild(actions);
      host.appendChild(card);
    });
  }

  function renderTodayHub(workouts) {
    if (!TI) return;
    var today = todayStr();
    var opts = { weekStartsOn: getSettings().weekStartsOn };
    var summary = TI.weekSummary(workouts, today, opts);
    var st = TI.streak(workouts, today, {});
    var logs = getLogs();
    var plan = load("br_week", {});
    var sessions = getSessions();

    var ref = WP ? WP.activeFor(plan, today) : null;
    var s = sessions.filter(function (x) { return x.id === ref; })[0] || null;
    var entry = s && logs[today] && logs[today].sessions && logs[today].sessions[s.id];
    var isDone = !!(entry && entry.complete);
    var changeBtn = $("#today-change-btn");
    if (changeBtn) changeBtn.classList.toggle("hidden", !s);

    var dateEl = $("#today-date-label");
    if (dateEl) dateEl.textContent = formatTodayLabel(today);

    var streakEl = $("#today-streak");
    if (streakEl) {
      streakEl.innerHTML = "";
      streakEl.classList.toggle("active", st.current > 0);
      streakEl.appendChild(el("span", { class: "streak-dot", "aria-hidden": "true" }));
      streakEl.appendChild(el("span", { text: st.current > 0 ? t("today.streak", { count: st.current }) : t("today.noStreak") }));
      streakEl.title = t("today.longestStreak", { count: st.longest });
    }

    var strip = $("#today-week-strip");
    if (strip) {
      strip.innerHTML = "";
      summary.dates.forEach(function (d) {
        var wd = TI.weekdayIndex(d);
        var plannedRef = plan ? plan[wd] : undefined;
        var daySessions = logs[d] && logs[d].sessions ? logs[d].sessions : {};
        var completeCount = Object.keys(daySessions).filter(function (k) { return daySessions[k] && daySessions[k].complete === true; }).length;
        var done = completeCount > 0;
        var cell = el("div", {
          class: "week-day" + (d === today ? " today" : "") + (done ? " done" : ""),
          role: "listitem"
        });
        cell.appendChild(el("span", { class: "week-day-name", text: shortWeekdayLabel(d) }));
        cell.appendChild(el("span", { class: "week-day-num", text: String(Number(d.slice(8, 10))) }));
        cell.appendChild(el("span", {
          class: "week-day-mark" + (done ? " done" : plannedRef ? " planned" : ""),
          text: done ? "\u2713" : plannedRef ? "\u2022" : "",
          "aria-hidden": "true"
        }));
        var titleBits = [formatTodayLabel(d)];
        if (plannedRef) titleBits.push(sessionName(plannedRef));
        if (done) titleBits.push(t("today.done"));
        cell.title = titleBits.join(" - ");
        cell.setAttribute("aria-label", titleBits.join(" - "));
        strip.appendChild(cell);
      });
    }

    var routine = $("#today-routine");
    if (routine) {
      routine.innerHTML = "";
      var count = 0;
      if (s) PHASE_ORDER.forEach(function (k) { if (s.phases && s.phases[k] && s.phases[k].items) count += s.phases[k].items.length; });
      var card = el("div", { class: "today-routine-card" });
      if (s) {
        card.appendChild(el("div", { class: "today-routine-top" }, [
          el("span", { class: "eyebrow", text: t("today.todayRoutine") }),
          isDone ? el("span", { class: "status-pill done", text: t("today.done") }) : el("span", { class: "status-pill", text: t("today.planned") })
        ]));
        var todayParts = sessionTitleParts(s);
        card.appendChild(el("h3", { class: "today-routine-title", text: todayParts.title }));
        card.appendChild(el("p", { class: "card-muted", style: "margin:4px 0 0;", text: (todayParts.ref ? todayParts.ref + " \u00b7 " : "") + s.duration + " min \u00b7 " + componentLabel(s.focus) + " \u00b7 " + count + " " + t("tracker.items") + " \u00b7 RPE " + s.rpe }));
        var actions = el("div", { class: "today-routine-actions" });
        var start = el("button", { class: "btn btn-gold", type: "button", id: "today-start-btn", text: isDone ? t("today.doAgain") : t("today.startWorkout") });
        start.addEventListener("click", function () { openStartModal(s.id); });
        var view = el("button", { class: "btn btn-ghost btn-sm", type: "button", text: t("today.view") });
        view.addEventListener("click", function () { viewSession(s); });
        actions.appendChild(start); actions.appendChild(view);
        card.appendChild(actions);
      } else {
        card.appendChild(el("span", { class: "eyebrow", text: t("today.todayRoutine") }));
        card.appendChild(el("h3", { class: "today-routine-title", text: t("today.restDayTitle") }));
        card.appendChild(el("p", { class: "card-muted", style: "margin:4px 0 12px;", text: t("today.restDaySub") }));
        var emptyActions = el("div", { class: "today-routine-actions" });
        var startEmpty = el("button", { class: "btn btn-gold", type: "button", id: "today-start-btn", text: t("today.startWorkout") });
        startEmpty.addEventListener("click", function () { openStartModal(); });
        emptyActions.appendChild(startEmpty);
        if (WP && sessions.length) {
          var planEmpty = el("button", { class: "btn btn-ghost", type: "button", id: "today-plan-btn", "aria-haspopup": "dialog", text: t("today.planSession") });
          planEmpty.addEventListener("click", function () { openWeeklyPicker(WP.weekdayFor(today), "today-start-btn"); });
          emptyActions.appendChild(planEmpty);
        }
        card.appendChild(emptyActions);
      }
      routine.appendChild(card);
    }

    var statsHost = $("#today-week-stats");
    if (statsHost) {
      statsHost.innerHTML = "";
      var scheduled = WP ? WP.weekdays(plan).length : 0;
      var target = scheduled || 7;
      var pct = Math.min(100, Math.round((summary.activeDays / target) * 100));
      var card = el("div", { class: "today-stats-card" });
      card.appendChild(el("h3", { class: "card-title", style: "font-size:.95rem;", text: t("today.thisWeek") }));
      var grid = el("div", { class: "today-stats-grid" });
      [
        [t("today.volume"), compactNumber(summary.volume) + " " + getSettings().unit],
        [t("today.sets"), String(summary.sets)],
        [t("today.prs"), String(summary.prs)]
      ].forEach(function (item) {
        grid.appendChild(el("div", { class: "today-stat" }, [
          el("div", { class: "today-stat-value", text: item[1] }),
          el("div", { class: "card-muted today-stat-label", text: item[0] })
        ]));
      });
      card.appendChild(grid);
      var ring = el("div", { class: "week-ring", style: "--pct:" + pct + ";" });
      ring.innerHTML = '<svg viewBox="0 0 36 36" aria-hidden="true"><circle class="week-ring-track" cx="18" cy="18" r="15.5"/><circle class="week-ring-fill" cx="18" cy="18" r="15.5" stroke-dasharray="' + pct + ' 100"/></svg><div class="week-ring-label"><strong>' + summary.activeDays + '/' + target + '</strong><span>' + esc(t("today.daysLabel")) + '</span></div>';
      card.appendChild(ring);
      statsHost.appendChild(card);
    }

    renderHomeRoutines();
  }

  function closeStartModal() {
    hideModal($("#start-modal"));
  }

  function syncStartSessionDisplay() {
    var sel = $("#start-session");
    var nameEl = $("#start-session-pick-name");
    var metaEl = $("#start-session-pick-meta");
    if (!nameEl || !metaEl) return;
    var s = sel && sel.value ? getSessions().filter(function (x) { return x.id === sel.value; })[0] : null;
    if (!s) {
      nameEl.textContent = t("picker.chooseSession");
      metaEl.textContent = "";
      return;
    }
    var parts = sessionTitleParts(s);
    nameEl.textContent = parts.title;
    metaEl.textContent = [parts.ref, s.duration + " min", componentLabel(s.focus), sessionCount(s) + " " + t("tracker.items")].filter(Boolean).join(" \u00b7 ");
  }

  function openStartModal(presetSessionId) {
    var modal = $("#start-modal");
    if (!modal) return;
    var dateIn = $("#start-date");
    if (dateIn) dateIn.value = todayStr();
    var sel = $("#start-session");
    if (!sel) return;
    sel.innerHTML = "";
    var sessions = getSessions();
    var hint = $("#start-hint");
    var confirm = $("#start-confirm");
    var pickBtn = $("#start-session-pick");
    if (!sessions.length) {
      sel.appendChild(el("option", { value: "", text: t("today.noSessions") }));
      if (hint) hint.textContent = t("today.noSessions");
      if (confirm) confirm.disabled = true;
      if (pickBtn) pickBtn.disabled = true;
      syncStartSessionDisplay();
    } else {
      var presets = window.BR_PRESET_WORKOUTS || [];
      function isP(sid) { return presets.some(function (p) { return p.id === sid; }); }
      function addGroup(label, list) {
        if (!list.length) return;
        var grp = el("optgroup", { label: label });
        list.forEach(function (s) { grp.appendChild(el("option", { value: s.id, text: s.name })); });
        sel.appendChild(grp);
      }
      addGroup(t("tracker.groupPresets"), sessions.filter(function (s) { return isP(s.id); }));
      addGroup(t("tracker.groupCustom"), sessions.filter(function (s) { return !isP(s.id); }));
      var plan = load("br_week", {});
      var planRef = WP && dateIn ? WP.activeFor(plan, dateIn.value) : null;
      var active = loadTrackerActive();
      var want = presetSessionId
        || (planRef && sessions.some(function (x) { return x.id === planRef; }) ? planRef : null)
        || (active && active.sessionId && sessions.some(function (x) { return x.id === active.sessionId; }) ? active.sessionId : null)
        || sessions[0].id;
      sel.value = want;
      if (hint) hint.textContent = t("today.startHint");
      if (confirm) confirm.disabled = false;
      if (pickBtn) pickBtn.disabled = false;
      syncStartSessionDisplay();
    }
    showModal(modal, sessions.length ? $("#start-session-pick") : ($("#start-date") || $("#start-modal-close")));
  }

  /* ---- Shared searchable session picker (Start workout + weekly schedule) ---- */
  function pickerCategoryList() {
    return [
      { id: "all", label: t("picker.all") },
      { id: "preset", label: t("picker.presets") },
      { id: "custom", label: t("picker.mine") }
    ].concat(Object.keys(COMPONENTS).map(function (k) {
      return { id: k, label: COMPONENTS[k].label };
    }));
  }

  function renderPickerCategories() {
    var host = $("#session-picker-cats");
    if (!host) return;
    host.innerHTML = "";
    pickerCategoryList().forEach(function (cat) {
      var active = PICKER.category === cat.id;
      var chip = el("button", {
        class: "chip" + (active ? " active" : ""), type: "button", "aria-pressed": String(active), text: cat.label
      });
      chip.addEventListener("click", function () {
        PICKER.category = cat.id;
        $$("button", host).forEach(function (button) {
          var active = button === chip;
          button.classList.toggle("active", active);
          button.setAttribute("aria-pressed", String(active));
        });
        renderSessionPickerList();
      });
      host.appendChild(chip);
    });
  }

  function choosePickerSession(id) {
    var mode = PICKER.mode;
    var cb = PICKER.onPick;
    var focusTarget = null;
    if (mode === "start") {
      var sel = $("#start-session");
      if (sel) { sel.value = id; syncStartSessionDisplay(); }
    } else if (typeof cb === "function") focusTarget = cb(id);
    hideModal($("#session-picker-modal"));
    if (focusTarget) focusIfVisible(focusTarget);
  }

  function renderSessionPickerList() {
    var host = $("#session-picker-list");
    if (!host) return;
    host.innerHTML = "";
    var sessions = getSessions();
    var filtered = SP
      ? SP.filterSessions(sessions, { query: PICKER.query, category: PICKER.category, isPreset: isPreset })
      : sessions;
    $("#session-picker-empty").classList.toggle("hidden", filtered.length > 0);
    $("#session-picker-count").textContent = t("picker.count", { count: filtered.length });
    var activeIndex = filtered.findIndex(function (s) { return s.id === PICKER.selectedId; });
    filtered.forEach(function (s, index) {
      var parts = sessionTitleParts(s);
      var selected = s.id === PICKER.selectedId;
      var tags = sessionTags(s).slice(0, 3);
      var btn = el("button", {
        class: "picker-option" + (selected ? " selected" : ""), type: "button", role: "option",
        "aria-selected": String(selected), "data-session-id": s.id, tabindex: index === Math.max(0, activeIndex) ? "0" : "-1"
      });
      btn.appendChild(el("span", { class: "picker-option-mark", "aria-hidden": "true", text: selected ? "\u2713" : "S" }));
      var copy = el("span", { class: "picker-option-copy" }, [
        el("strong", { text: parts.title }),
        el("span", { class: "picker-option-meta", text: [parts.ref, s.duration + " min", componentLabel(s.focus), sessionCount(s) + " " + t("tracker.items"), "RPE " + s.rpe].filter(Boolean).join(" \u00b7 ") })
      ]);
      if (tags.length) {
        var tagRow = el("span", { class: "picker-option-tags" });
        if (isPreset(s)) tagRow.appendChild(el("span", { class: "tags tag-preset", text: t("tag.preset") }));
        tags.forEach(function (tg) { tagRow.appendChild(el("span", { class: "tags", text: tg })); });
        copy.appendChild(tagRow);
      }
      btn.appendChild(copy);
      btn.addEventListener("click", function () { choosePickerSession(s.id); });
      host.appendChild(btn);
    });
  }

  function focusPickerOption(option) {
    var prev = $("#session-picker-list .picker-option[tabindex='0']");
    if (prev) prev.tabIndex = -1;
    option.tabIndex = 0;
    option.focus();
  }

  function openSessionPicker(opts) {
    opts = opts || {};
    PICKER = {
      mode: opts.mode || "start",
      weekday: typeof opts.weekday === "number" ? opts.weekday : null,
      selectedId: opts.selectedId || "",
      query: "",
      category: "all",
      onPick: opts.onPick || null
    };
    var search = $("#session-picker-search");
    if (search) search.value = "";
    var title = $("#session-picker-title");
    var sub = $("#session-picker-sub");
    if (title) title.textContent = PICKER.mode === "schedule"
      ? t("picker.scheduleTitle", { day: weekdayName(PICKER.weekday) })
      : t("picker.title");
    if (sub) sub.textContent = PICKER.mode === "schedule"
      ? t("picker.scheduleSub", { day: weekdayName(PICKER.weekday) })
      : t("picker.sub");
    var clearBtn = $("#session-picker-clear");
    if (clearBtn) clearBtn.classList.toggle("hidden", PICKER.mode !== "schedule");
    renderPickerCategories();
    renderSessionPickerList();
    showModal($("#session-picker-modal"), search || $("#session-picker-close"));
  }

  /* ---- Read-only workout preview ---- */
  function capitalizeNoteLine(str) {
    return String(str || "").replace(/^([a-z])/, function (m) { return m.toUpperCase(); });
  }

  function parseSessionNotes(notes) {
    var sections = [];
    var current = null;
    var known = /^(Goal|How|Scaling|Alternate|Safety)\s*:\s*(.*)$/i;
    String(notes || "").split(/\r?\n/).forEach(function (line) {
      var trimmed = line.trim();
      if (!trimmed) return;
      var m = known.exec(trimmed);
      if (m) {
        current = { label: m[1], lines: m[2] ? [capitalizeNoteLine(m[2])] : [] };
        sections.push(current);
      } else {
        if (!current) {
          current = { label: t("preview.notes"), lines: [] };
          sections.push(current);
        }
        current.lines.push(capitalizeNoteLine(trimmed));
      }
    });
    return sections.map(function (s) { return { label: s.label, text: s.lines.join("\n") }; });
  }

  var PREVIEW_SCHEDULE = { sessionId: "", weekday: 0 };
  function previewScheduleSession() {
    return getSessions().filter(function (x) { return x.id === PREVIEW_SCHEDULE.sessionId; })[0] || null;
  }

  function renderPreviewSchedule(focusDay) {
    var s = previewScheduleSession();
    if (!s) return;
    var parts = sessionTitleParts(s);
    $("#preview-schedule-title").textContent = parts.title;
    $("#preview-schedule-meta").textContent = [parts.ref, s.duration + " min", componentLabel(s.focus), sessionCount(s) + " " + t("tracker.items")].filter(Boolean).join(" \u00b7 ");
    var plan = load("br_week", {});
    var sessions = getSessions();
    var host = $("#preview-schedule-days");
    host.innerHTML = "";
    var selectedExistingRef = plan ? plan[PREVIEW_SCHEDULE.weekday] : undefined;
    var selectedExisting = selectedExistingRef ? sessions.filter(function (x) { return x.id === selectedExistingRef; })[0] : null;
    var selectedExistingName = selectedExisting ? displaySessionTitle(selectedExisting) : selectedExistingRef;
    [0, 1, 2, 3, 4, 5, 6].forEach(function (wd) {
      var existingRef = plan ? plan[wd] : undefined;
      var existing = existingRef ? sessions.filter(function (x) { return x.id === existingRef; })[0] : null;
      var existingName = existing ? displaySessionTitle(existing) : existingRef;
      var statusText;
      if (!existingRef) statusText = t("preview.dayOpen");
      else if (existingRef === s.id) statusText = t("preview.daySame", { name: existingName });
      else statusText = t("preview.dayOccupied", { name: existingName });
      var selected = wd === PREVIEW_SCHEDULE.weekday;
      var btn = el("button", {
        class: "schedule-day-option" + (selected ? " selected" : ""), type: "button", role: "radio",
        "aria-checked": String(selected), tabindex: selected ? "0" : "-1", "data-weekday": String(wd)
      });
      btn.appendChild(el("span", { class: "schedule-day-radio", "aria-hidden": "true" }));
      btn.appendChild(el("span", { class: "schedule-day-copy" }, [
        el("strong", { text: weekdayName(wd) }),
        el("span", { class: "schedule-day-current" + (!existingRef ? " is-open" : existingRef !== s.id ? " is-occupied" : ""), text: statusText })
      ]));
      btn.addEventListener("click", function () {
        PREVIEW_SCHEDULE.weekday = wd;
        renderPreviewSchedule(true);
      });
      host.appendChild(btn);
    });
    var note = $("#preview-schedule-note");
    if (note) {
      note.classList.remove("replace-warning");
      if (!selectedExistingRef) {
        note.textContent = t("preview.scheduleOpen", { day: weekdayName(PREVIEW_SCHEDULE.weekday) });
      } else if (selectedExistingRef === s.id) {
        note.textContent = t("preview.scheduleSame", { day: weekdayName(PREVIEW_SCHEDULE.weekday) });
      } else {
        note.textContent = t("preview.scheduleReplace", { day: weekdayName(PREVIEW_SCHEDULE.weekday), name: selectedExistingName });
        note.classList.add("replace-warning");
      }
    }
    var clearBtn = $("#preview-schedule-clear");
    if (clearBtn) clearBtn.classList.toggle("hidden", !selectedExistingRef);
    if (focusDay) {
      var active = host.querySelector('.schedule-day-option[aria-checked="true"]');
      if (active) {
        try { active.focus({ preventScroll: true }); } catch (e) { active.focus(); }
      }
    }
  }

  function openPreviewSchedule(session) {
    if (!session) return;
    PREVIEW_SCHEDULE.sessionId = session.id;
    PREVIEW_SCHEDULE.weekday = (WP && WP.weekdayFor) ? WP.weekdayFor(todayStr()) : 0;
    renderPreviewSchedule(false);
    showModal($("#preview-schedule-modal"), $("#preview-schedule-days .schedule-day-option[aria-checked='true']") || $("#preview-schedule-confirm"));
  }

  function commitPreviewSchedule() {
    var s = previewScheduleSession();
    if (!s || !WP) return;
    var plan = load("br_week", {});
    saveWeek(WP.assign(plan, PREVIEW_SCHEDULE.weekday, s.id));
    renderWeeklyPlan();
    renderTodayHub(activityWorkouts());
    hideModal($("#preview-schedule-modal"));
    toast(t("weekly.scheduledToast", { name: displaySessionTitle(s) }));
  }

  function clearPreviewScheduleDay() {
    var s = previewScheduleSession();
    if (!s || !WP) return;
    var wd = PREVIEW_SCHEDULE.weekday;
    var plan = load("br_week", {});
    saveWeek(WP.clear(plan, wd));
    renderWeeklyPlan();
    renderTodayHub(activityWorkouts());
    hideModal($("#preview-schedule-modal"));
    toast(t("weekly.clearedToast", { day: weekdayName(wd) }));
  }

  function openSessionPreview(session) {
    var s = typeof session === "string" ? getSessions().filter(function (x) { return x.id === session; })[0] : session;
    if (!s || !$("#session-preview-modal")) return;
    var parts = sessionTitleParts(s);
    $("#session-preview-title").textContent = parts.title;
    var tags = $("#session-preview-tags");
    tags.innerHTML = "";
    tags.appendChild(tag(isPreset(s) ? t("preview.builtIn") : t("preview.personal")));
    if (parts.ref) tags.appendChild(tag(parts.ref));
    tags.appendChild(tag((s.duration || 0) + " min"));
    tags.appendChild(tag(componentLabel(s.focus)));
    if (s.rpe) tags.appendChild(tag("RPE " + s.rpe));
    tags.appendChild(tag(sessionCount(s) + " " + t("tracker.items")));

    var body = $("#session-preview-body");
    body.innerHTML = "";
    body.appendChild(el("p", { class: "card-muted session-preview-meta", text: parts.ref
      ? t("preview.metaWithRef", { ref: parts.ref, duration: s.duration || 0, focus: componentLabel(s.focus) })
      : t("preview.meta", { duration: s.duration || 0, focus: componentLabel(s.focus) }) }));

    parseSessionNotes(s.notes).forEach(function (section) {
      body.appendChild(el("section", { class: "session-preview-note" }, [
        el("h4", { text: section.label }),
        el("p", { text: section.text })
      ]));
    });

    PHASE_ORDER.forEach(function (key) {
      var phase = s.phases && s.phases[key];
      if (!phase) return;
      var items = Array.isArray(phase.items) ? phase.items : [];
      var section = el("section", { class: "session-preview-phase", "data-phase": key });
      section.appendChild(el("h4", { text: phase.name || PHASE_LABEL[key] }));
      if (!items.length) {
        section.appendChild(el("p", { class: "card-muted", text: t("preview.noItems") }));
      } else {
        var list = el("div", { class: "session-preview-items" });
        items.forEach(function (item) {
          var ex = item.ref ? exerciseById(item.ref) : null;
          var drill = item.ref ? (DOC.drills || []).filter(function (d) { return d.id === item.ref; })[0] : null;
          var clickable = !!(ex || drill);
          var row;
          if (clickable) {
            row = el("button", {
              class: "session-preview-item clickable", type: "button",
              "aria-label": (item.label || "") + " \u2014 " + t("preview.openGuide")
            });
            row.addEventListener("click", function () { openGuideModal(ex ? "exercise" : "drill", item.ref); });
          } else {
            row = el("div", { class: "session-preview-item" });
          }
          row.appendChild(el("span", { class: "session-preview-item-copy" }, [
            el("strong", { text: item.label || PHASE_LABEL[key] }),
            el("span", { class: "session-preview-item-meta", text: itemText(item) || t("preview.completeAsPrescribed") })
          ]));
          if (clickable) row.appendChild(el("span", { class: "session-preview-item-guide", text: t("preview.guide") }));
          list.appendChild(row);
        });
        section.appendChild(list);
      }
      body.appendChild(section);
    });

    $("#session-preview-start").onclick = function () {
      var id = s.id;
      hideModal($("#session-preview-modal"), false);
      startWorkoutSession(id, todayStr());
    };
    $("#session-preview-back").onclick = function () { hideModal($("#session-preview-modal")); };
    $("#session-preview-duplicate").onclick = function () {
      var copy = duplicateSession(s);
      hideModal($("#session-preview-modal"), false);
      STATE.session = copy;
      STATE.sessionReadOnly = false;
      STATE.builderTab = "sessions";
      nav("builder");
    };
    $("#session-preview-copy").onclick = function () { openCopyModal(sessionPlainText(s)); };
    $("#session-preview-share").onclick = function () { shareSession(s); };
    $("#session-preview-schedule").onclick = function () { openPreviewSchedule(s); };
    showModal($("#session-preview-modal"), $("#session-preview-close"));
  }

  function startWorkoutSession(sessionId, date) {
    var s = getSessions().filter(function (x) { return x.id === sessionId; })[0];
    if (!s) { toast(t("toast.pickSession")); return; }
    var when = date || todayStr();
    store(KEYS.trackerActive, { sessionId: sessionId, date: when });
    STATE.date = when;
    STATE.focus = FOCUS ? { index: 0 } : null;
    STATE.trackerTool = "stopwatch";
    closeStartModal();
    nav("tracker");
    toast(t("toast.workoutStarted", { name: s.name }));
  }

  function renderYearRecap(workouts) {
    var host = $("#progress-year");
    if (!host) return;
    host.innerHTML = "";
    if (!TI) { host.appendChild(el("p", { class: "card-muted", text: t("progress.modulesMissing") })); return; }
    var year = todayStr().slice(0, 4);
    var y = TI.yearSummary(workouts, year);
    var exIndex = exerciseIndex();
    var topName = y.topExercise ? (exIndex[y.topExercise.id] ? exIndex[y.topExercise.id].name : displayExerciseId(y.topExercise.id)) : t("progress.yearNone");
    var grid = el("div", { class: "recap-grid" });
    [
      [t("progress.yearSessions"), String(y.sessions)],
      [t("progress.yearActiveDays"), String(y.activeDays)],
      [t("progress.yearVolume"), compactNumber(y.volume) + " " + getSettings().unit],
      [t("progress.yearSets"), String(y.sets)],
      [t("progress.yearPrs"), String(y.prs)],
      [t("progress.yearStreak"), String(y.longestStreak)],
      [t("progress.yearTopExercise"), topName]
    ].forEach(function (tile) {
      grid.appendChild(el("div", { class: "recap-tile" }, [
        el("strong", { text: tile[1] }),
        el("span", { class: "card-muted", text: tile[0] })
      ]));
    });
    host.appendChild(grid);
    host.appendChild(el("h4", { class: "recap-subtitle", text: t("progress.milestonesTitle") }));
    var row = el("div", { class: "milestone-row" });
    TI.milestones(workouts, todayStr()).forEach(function (m) {
      row.appendChild(el("span", {
        class: "milestone" + (m.earned ? " earned" : ""),
        title: m.value + "/" + m.target,
        text: (m.earned ? "\u2713 " : "") + t(["milestone", m.id].join("."))
      }));
    });
    host.appendChild(row);
  }

  function renderStructuralBalance(workouts) {
    var host = $("#progress-balance");
    if (!host) return;
    host.innerHTML = "";
    if (!SB || !ONE_RM) { host.appendChild(el("p", { class: "card-muted", text: t("progress.modulesMissing") })); return; }
    var formula = getSettings().formula;
    var matchers = {
      bench: /^bench press$/i,
      squat: /^squat$/i,
      deadlift: /^deadlift$/i,
      press: /^(overhead push-press|dumbbell shoulder press|overhead press)$/i,
      row: /^(bent-over row|one-arm dumbbell row)$/i
    };
    var entries = [];
    allExercises().forEach(function (ex) {
      Object.keys(matchers).forEach(function (key) {
        if (!matchers[key].test(String(ex.name || ""))) return;
        var best = ONE_RM.best1RM(workouts, ex.id, formula);
        if (best) entries.push({ id: key, est: best.est, exId: ex.id });
      });
    });
    var res = SB.analyze(SB.bestByKey(entries));
    if (!res.ok) {
      host.appendChild(el("p", { class: "card-muted", style: "margin:0;", text: t("progress.balanceNeedBench") }));
      return;
    }
    var table = el("table", { class: "table" }, [
      el("thead", {}, [el("tr", {}, [
        el("th", { text: t("progress.balanceLift") }),
        el("th", { text: t("progress.balanceE1rm") }),
        el("th", { text: t("progress.balanceRatio") }),
        el("th", { text: t("progress.balanceTarget") }),
        el("th", { text: t("progress.balanceStatus") })
      ])]),
      el("tbody", {}, res.rows.map(function (row) {
        var statusText = row.status === "missing" ? t("balance.missing") : row.status === "weak" ? t("balance.weak") : row.status === "strong" ? t("balance.strong") : t("balance.balanced");
        var ratioTxt = row.ratio == null ? "\u2014" : Math.round(row.ratio * 100) + "%";
        return el("tr", {}, [
          el("td", { text: t(["lift", row.id].join(".")) }),
          el("td", { text: row.value ? Math.round(row.value) + " " + getSettings().unit : "\u2014" }),
          el("td", { text: ratioTxt }),
          el("td", { text: Math.round(row.min * 100) + "\u2013" + Math.round(row.max * 100) + "%" }),
          el("td", { text: statusText, class: "balance-status " + row.status })
        ]);
      }))
    ]);
    host.appendChild(el("div", { class: "table-wrap" }, [table]));
    if (res.weakest) host.appendChild(el("p", { class: "card-muted", style: "margin:12px 0 0;", text: t("progress.balanceWeakest", { lift: t(["lift", res.weakest].join(".")) }) }));
  }

  /* ==================== INIT / EVENTS ==================== */

  function suggestNext(workouts, exId) {
    var el2 = $("#progress-next");
    if (!el2) return;
    el2.textContent = "";
    if (!PROG) return;
    var lastE = null;
    for (var i = (workouts || []).length - 1; i >= 0; i--) {
      var en = ((workouts[i] || {}).entries || []).filter(function (e) { return e.id === exId; })[0];
      if (en && (en.sets || []).some(function (s) { return s.done; })) { lastE = en; break; }
    }
    if (!lastE) return;
    var done = (lastE.sets || []).filter(function (s) { return s.done && !SET_H.isWarmupRow(s); });
    if (!done.length) return;
    var timed = done.some(function (s) { return (s.sec || 0) > 0; });
    var w = done.reduce(function (m, s) { return Math.max(m, Number(s.w) || 0); }, 0);
    var cfg = timed
      ? { id: exId, mode: "time", prog: "time", sets: done.length, weight: w,
          sec: done.reduce(function (m, s) { return Math.max(m, Number(s.sec) || 0); }, 0) }
      : { id: exId, mode: "reps", prog: "linear", sets: done.length, reps: done.reduce(function (m, s) { return Math.max(m, Number(s.r) || 0); }, 0), weight: w, inc: 5 };
    var p = PROG.nextPrescription(workouts, cfg, {});
    if (!p || p.kind === "off") return;
    var head = p.kind === "deload" ? t("progress.deloadTo") : p.kind === "up" ? t("progress.suggestedNext") : t("progress.nextTarget");
    var val = timed ? String(p.sec || cfg.sec) + "s"
      : p.weight ? String(p.weight) + " \u00d7 " + (p.reps || cfg.reps)
      : String(p.reps || cfg.reps) + " reps";
    var growth = (p.sets && p.sets !== cfg.sets) ? " (" + p.sets + " " + t("tracker.sets") + ")" : "";
    el2.textContent = head + ": " + val + growth + " (" + t("progress.autoProgression") + ")";
  }

  /* WCAG 1.4.11: every level-1..4 cell must clear 3:1 against --bg so
   * "trained once" is distinguishable from "no training". The old ramp failed
   * at level 1 (1.46:1) and, once level 1 was lifted to 3:1, level 2 would
   * have collapsed onto it (3.19:1), so the ramp is re-spaced:
   * 3.26 / 4.65 / 7.07 / 10.63 — monotonic and clearly stepped. */
  function heatColor(level) {
    return ["transparent", "#57675c", "#508764", "#6ba97b", "#86d08b"][level] || "transparent";
  }

  function renderHeat(workouts) {
    var host = $("#progress-heat");
    if (!host) return;
    host.innerHTML = "";
    if (!HEAT) return;
    var weeks = HEAT.buildYearGrid(workouts);
    var grid = el("div", { style: "display:grid;grid-template-rows:repeat(7,9px);grid-auto-flow:column;gap:2px;overflow-x:auto;" });
    weeks.forEach(function (week) {
      week.forEach(function (cell) {
        grid.appendChild(el("span", {
          style: "width:9px;height:9px;border-radius:2px;background:" + heatColor(cell.level) + ";",
          title: cell.iso || "",
          "aria-label": cell.iso || t("progress.noTraining")
        }));
      });
    });
    host.appendChild(grid);
    var legend = el("div", { style: "display:flex;gap:6px;align-items:center;font-size:.72rem;color:var(--text-muted);margin-top:8px;" });
    legend.appendChild(el("span", { text: t("progress.less") }));
    [0, 1, 2, 3, 4].forEach(function (l) {
      legend.appendChild(el("span", { style: "width:9px;height:9px;border-radius:2px;background:" + heatColor(l) + ";", "aria-hidden": "true" }));
    });
    legend.appendChild(el("span", { text: t("progress.more") }));
    host.appendChild(legend);
  }

  function renderRecovery(baseWorkouts) {
    var host = $("#progress-recovery");
    if (!host) return;
    host.innerHTML = "";
    if (!REC || !MUSC) return;
    var exIndex = exerciseIndex();
    var enriched = (baseWorkouts || []).map(function (w) {
      return {
        d: w.d, t: w.t,
        entries: (w.entries || []).map(function (e) {
          var ex = exIndex[e.id];
          var mg = ex ? (MUSC.musclesOf(ex).primary || []).concat(MUSC.musclesOf(ex).secondary || []) : [];
          return { id: e.id, sets: e.sets, muscleGroups: mg };
        })
      };
    });
    var rec = REC.muscleRecovery(enriched);
    var ids = Object.keys(rec).filter(function (id) { return id !== "_workout_only"; }).sort();
    if (!ids.length) { host.appendChild(el("p", { class: "card-muted", text: t("recovery.empty") })); return; }
    host.appendChild(el("p", { class: "card-muted", text: t("recovery.info") }));
    var list = el("div", { class: "list" });
    ids.forEach(function (id) {
      var r = rec[id];
      var color = r.fresh ? "#7fd08b" : r.tired ? "#e07b52" : "#d8b45a";
      var state = r.fresh ? t("recovery.fresh") : r.tired ? t("recovery.tired") : t("recovery.recovering");
      list.appendChild(el("div", { class: "list-item", style: "display:flex;align-items:center;gap:10px;" }, [
        el("span", { style: "width:10px;height:10px;border-radius:50%;background:" + color + ";" }),
        el("div", { class: "content" }, [
          el("h4", { style: "margin:0;", text: MUSC.labelOf(id) || id }),
          el("p", { class: "card-muted", style: "margin:0;font-size:.74rem;", text: t("recovery.line", { state: state, days: Math.round(r.days), fatigue: Math.round(r.fatigue * 100) }) })
        ])
      ]));
    });
    host.appendChild(list);
  }

  function bindEvents() {
    window.addEventListener("hashchange", function () {
      var target = initialView();
      if (target !== STATE.view) nav(target);
    });
    document.addEventListener("click", function (ev) {
      var target = ev.target;
      var trigger = target && target.closest ? target.closest("button, a[href], [role='button']") : null;
      if (trigger) lastModalTrigger = trigger;
    }, true);
    $$("button[data-view]").forEach(function (b) {
      b.addEventListener("click", function () { nav(b.dataset.view); });
    });
    $$("[data-view-link]").forEach(function (a) {
      a.addEventListener("click", function (ev) { ev.preventDefault(); nav(a.dataset.viewLink); });
    });

    $$("[data-builder-tab]").forEach(function (b) {
      b.addEventListener("click", function () { setBuilderTab(b.getAttribute("data-builder-tab")); });
    });
    $$("[data-tracker-tool]").forEach(function (b) {
      b.addEventListener("click", function () { setTrackerTool(b.getAttribute("data-tracker-tool")); });
    });
    $$("[data-settings-tab]").forEach(function (b) {
      b.addEventListener("click", function () { setSettingsTab(b.getAttribute("data-settings-tab")); });
    });

    var routineSearch = $("#home-routines-search");
    if (routineSearch) routineSearch.addEventListener("input", function () {
      STATE.routineQuery = routineSearch.value.trim();
      renderHomeRoutines();
    });
    var routineFilter = $("#home-routines-filter");
    if (routineFilter) routineFilter.addEventListener("change", function () {
      STATE.routineCategory = routineFilter.value;
      renderHomeRoutines();
    });
    var sessionsSearch = $("#sessions-search");
    if (sessionsSearch) sessionsSearch.addEventListener("input", function () {
      STATE.sessionsQuery = sessionsSearch.value.trim();
      renderSessionsList();
    });
    var sessionsFilter = $("#sessions-filter");
    if (sessionsFilter) sessionsFilter.addEventListener("change", function () {
      STATE.sessionsCategory = sessionsFilter.value;
      renderSessionsList();
    });
    var progressTabEls = $$("[data-progress-tab]");
    var progressTabIds = progressTabEls.map(function (b) { return b.getAttribute("data-progress-tab"); });
    progressTabEls.forEach(function (b) {
      b.addEventListener("click", function () { setProgressTab(b.getAttribute("data-progress-tab"), { focus: true }); });
      b.addEventListener("keydown", function (ev) {
        var cur = progressTabIds.indexOf(b.getAttribute("data-progress-tab"));
        if (cur === -1) return;
        var next = cur;
        if (ev.key === "ArrowRight" || ev.key === "ArrowDown") next = (cur + 1) % progressTabIds.length;
        else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") next = (cur - 1 + progressTabIds.length) % progressTabIds.length;
        else if (ev.key === "Home") next = 0;
        else if (ev.key === "End") next = progressTabIds.length - 1;
        else if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          setProgressTab(progressTabIds[cur], { focus: true });
          return;
        } else return;
        ev.preventDefault();
        setProgressTab(progressTabIds[next], { focus: true });
      });
    });
    var progressStart = $("#progress-start-btn");
    if (progressStart) progressStart.addEventListener("click", function () { openStartModal(); });
    var progressLog = $("#progress-log-btn");
    if (progressLog) progressLog.addEventListener("click", function () { nav("tracker"); });
    var progressAftOpen = $("#progress-aft-open");
    if (progressAftOpen) progressAftOpen.addEventListener("click", function () { nav("doctrine"); });

    var search = $("#search-input");
    if (search) search.addEventListener("input", function () { STATE.filter.q = search.value.trim(); renderLibrary(); });
    $("#filter-component").addEventListener("change", function () { STATE.filter.component = this.value; renderLibrary(); });
    $("#filter-aft").addEventListener("change", function () { STATE.filter.aft = this.value; renderLibrary(); });
    $("#filter-equipment").addEventListener("change", function () { STATE.filter.equipment = this.value; renderLibrary(); });
    var pex = $("#progress-ex");
    if (pex) pex.addEventListener("change", function () { STATE.progressEx = pex.value; renderProgressFor(pex.value); });

    var pexport = $("#plan-export");
    if (pexport && PLAN) pexport.addEventListener("click", function () {
      var doc = PLAN.exportPlan(getSessions(), getRegiments());
      var blob = new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = "battle-rhythm-plan.json"; document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
      toast("Plan exported");
    });
    var pimport = $("#plan-import");
    if (pimport && PLAN) pimport.addEventListener("change", function (event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      if (PLAN.MAX_FILE_BYTES && file.size > PLAN.MAX_FILE_BYTES) {
        toast("That plan file is too large to import.");
        pimport.value = "";
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var res = PLAN.importPlan(String(reader.result), { sessions: getSessions(), regiments: getRegiments() });
          saveSessions(res.sessions); saveRegiments(res.regiments);
          toast(res.added ? "Imported " + res.added + " new plan" : "Nothing new to import");
          renderBuilder();
        } catch (err) { toast("Import failed: " + err.message); }
        pimport.value = "";
      };
      reader.readAsText(file);
    });

    /* ---- full data export / import (Settings) ----
     * The guest-mode safety net: every stored collection as one JSON file, with
     * no Drive involved. Both directions go through js/data/data-export.js,
     * which sanitizes on the way out and on the way in, so a restored file
     * lands in the shape the app already writes. */
    function dataCollections() {
      return {
        sessions: getSessions(),
        regiments: getRegiments(),
        tracker: getLogs(),
        aftResults: getAftResults(),
        bodyweight: loadBW(),
        groups: getGroups(),
        customExercises: getCustom(),
        settings: load("br_settings", {})
      };
    }
    /* The modules that own each record shape, handed to the pure module so an
     * import is normalized by the same code that reads localStorage. */
    function dataExportCtx() {
      return { planShare: PLAN, trackerSchema: TS, aft: AFT_RESULTS, bodyweight: BW, custom: CUST };
    }
    /* Apply a validated envelope. Writes go through store() so the Drive mirror
     * and outbox see them like any other save. */
    function applyDataImport(data) {
      DATA.COLLECTIONS.forEach(function (c) {
        store(c.localKey, data.collections[c.key]);
      });
      /* Imported data can leave the view pointing at a record it no longer has. */
      STATE.session = null;
      STATE.groupFilter = null;
      STATE.editingGroup = null;
      refreshView();
    }

    var dexport = $("#data-export");
    if (dexport && DATA) dexport.addEventListener("click", function () {
      var doc = DATA.buildExport(dataCollections(), dataExportCtx());
      var blob = new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = "battle-rhythm-data.json"; document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
      toast("Exported " + doc.counts.sessions + " sessions and " + doc.counts.trackerEntries + " log entries");
    });
    var dimport = $("#data-import");
    if (dimport && DATA) dimport.addEventListener("change", function (event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      if (file.size > DATA.MAX_FILE_BYTES) {
        toast("That backup file is too large to import.");
        dimport.value = "";
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var res = DATA.parseImport(String(reader.result), dataExportCtx());
        if (!res.ok) { toast("Import failed: " + res.error); dimport.value = ""; return; }
        var c = res.data.counts;
        var msg = "Restore " + c.sessions + " sessions, " + c.regiments + " regiments, " +
          c.trackerEntries + " log entries, " + c.bodyweight + " weigh-ins, " +
          c.aftResults + " AFT results and " + c.customExercises + " custom exercises?\n\n" +
          "This replaces the local data on this device.";
        if (!window.confirm(msg)) { dimport.value = ""; return; }
        applyDataImport(res.data);
        toast("Imported " + c.sessions + " sessions and " + c.trackerEntries + " log entries");
        dimport.value = "";
      };
      reader.onerror = function () { toast("Could not read that file."); dimport.value = ""; };
      reader.readAsText(file);
    });

    /* ---- remaining parity: imports, calculators, install/share ---- */
    function wireFileInput(id, handler, statusId) {
      var input = $("#" + id);
      if (!input) return;
      input.addEventListener("change", function (event) {
        var file = event.target.files && event.target.files[0];
        if (!file) return;
        handler(file, statusId);
        input.value = "";
      });
    }
    wireFileInput("tracker-import-workout", runWorkoutImportFile, "tracker-import-status");
    wireFileInput("settings-import-workout", runWorkoutImportFile, "settings-import-status");
    wireFileInput("library-import-exercises", runExerciseImportFile, "library-import-status");
    wireFileInput("settings-import-exercises", runExerciseImportFile, "settings-import-status");

    var calcOpen = $("#calc-open-btn");
    if (calcOpen) calcOpen.addEventListener("click", function () { openCalculatorModal(); });
    var calcProgress = $("#calc-open-progress");
    if (calcProgress) calcProgress.addEventListener("click", function () { openCalculatorModal(); });
    var calcClose = $("#calc-modal-close");
    if (calcClose) calcClose.addEventListener("click", function () { hideModal($("#calc-modal")); });
    var calcDone = $("#calc-close");
    if (calcDone) calcDone.addEventListener("click", function () { hideModal($("#calc-modal")); });
    var calcPick = $("#calc-pick");
    if (calcPick) calcPick.addEventListener("change", function () { CALC_CURRENT = calcPick.value; renderCalcFields(); });
    var calcRun = $("#calc-run");
    if (calcRun) calcRun.addEventListener("click", function () { renderCalcResult(); });

    var menuBtn = $("#menu-btn");
    if (menuBtn) menuBtn.addEventListener("click", function () { openDrawer(); });
    var drawerClose = $("#drawer-close");
    if (drawerClose) drawerClose.addEventListener("click", function () { closeDrawer(); });
    var drawerOverlay = $("#drawer-overlay");
    if (drawerOverlay) drawerOverlay.addEventListener("click", function () { closeDrawer(); });
    var drawerCalc = $("#drawer-calc");
    if (drawerCalc) drawerCalc.addEventListener("click", function () { closeDrawer(false); openCalculatorModal(); });
    var drawerSettings = $("#drawer-settings");
    if (drawerSettings) drawerSettings.addEventListener("click", function () { closeDrawer(false); openSettings(); });
    var drawerInstall = $("#drawer-install");
    if (drawerInstall) drawerInstall.addEventListener("click", function () { closeDrawer(false); promptInstall(); });
    document.addEventListener("keydown", function (ev) {
      if (!drawerOpen) return;
      if (ev.key === "Escape") { ev.preventDefault(); closeDrawer(); return; }
      if (ev.key !== "Tab") return;
      var drawer = $("#nav-drawer");
      if (!drawer) return;
      var nodes = $$("button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])", drawer).filter(function (n) { return n.offsetParent !== null || n === document.activeElement; });
      if (!nodes.length) return;
      var first = nodes[0], last = nodes[nodes.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    });

    var filterToggle = $("#library-filter-toggle");
    var filterToolbar = $("#library-filter-toolbar");
    if (filterToggle && filterToolbar) {
      filterToggle.addEventListener("click", function () {
        var open = filterToolbar.classList.toggle("filters-open");
        filterToggle.setAttribute("aria-expanded", String(open));
      });
    }

    var startFree = $("#start-freestyle-btn");
    if (startFree) startFree.addEventListener("click", function () {
      FREESTYLE.open = !FREESTYLE.open;
      renderFreestylePanel();
    });

    var todayChange = $("#today-change-btn");
    if (todayChange) todayChange.addEventListener("click", function () { openStartModal(); });
    var todaySchedule = $("#today-schedule-btn");
    if (todaySchedule) todaySchedule.addEventListener("click", focusWeeklySchedule);
    var seeAllRoutines = $("#home-see-all-routines");
    if (seeAllRoutines) seeAllRoutines.addEventListener("click", function () {
      STATE.builderTab = "sessions";
      nav("builder");
    });
    var mobileStart = $("#mobile-start-btn");
    if (mobileStart) mobileStart.addEventListener("click", function () { openStartModal(); });
    var startClose = $("#start-modal-close");
    if (startClose) startClose.addEventListener("click", closeStartModal);
    var startCancel = $("#start-cancel");
    if (startCancel) startCancel.addEventListener("click", closeStartModal);
    var startConfirm = $("#start-confirm");
    if (startConfirm) startConfirm.addEventListener("click", function () {
      var sel = $("#start-session");
      var date = $("#start-date");
      startWorkoutSession(sel ? sel.value : "", date ? date.value : todayStr());
    });
    var startSessionPick = $("#start-session-pick");
    if (startSessionPick) startSessionPick.addEventListener("click", function () {
      var sel = $("#start-session");
      openSessionPicker({ mode: "start", selectedId: sel ? sel.value : "" });
    });
    var startSessionSel = $("#start-session");
    if (startSessionSel) startSessionSel.addEventListener("change", syncStartSessionDisplay);

    var pickerClose = $("#session-picker-close");
    if (pickerClose) pickerClose.addEventListener("click", function () { hideModal($("#session-picker-modal")); });
    var pickerCancel = $("#session-picker-cancel");
    if (pickerCancel) pickerCancel.addEventListener("click", function () { hideModal($("#session-picker-modal")); });
    var pickerClear = $("#session-picker-clear");
    if (pickerClear) pickerClear.addEventListener("click", function () {
      if (PICKER.mode === "schedule") choosePickerSession("");
    });
    var pickerSearch = $("#session-picker-search");
    if (pickerSearch) {
      pickerSearch.addEventListener("input", function () {
        PICKER.query = pickerSearch.value;
        renderSessionPickerList();
      });
      pickerSearch.addEventListener("keydown", function (ev) {
        if (ev.key === "ArrowDown") {
          var firstOpt = $("#session-picker-list .picker-option");
          if (firstOpt) { ev.preventDefault(); focusPickerOption(firstOpt); }
        } else if (ev.key === "Enter") {
          var only = $$("#session-picker-list .picker-option");
          if (only.length === 1 && !ev.isComposing) { ev.preventDefault(); only[0].click(); }
        }
      });
    }
    var pickerList = $("#session-picker-list");
    if (pickerList) pickerList.addEventListener("keydown", function (ev) {
      var keys = ["ArrowDown", "ArrowUp", "Home", "End"];
      if (keys.indexOf(ev.key) === -1) return;
      var options = $$(".picker-option", pickerList);
      if (!options.length) return;
      var idx = options.indexOf(document.activeElement);
      if (ev.key === "ArrowDown") idx = Math.min(options.length - 1, idx + 1);
      else if (ev.key === "ArrowUp") idx = Math.max(0, idx - 1);
      else if (ev.key === "Home") idx = 0;
      else if (ev.key === "End") idx = options.length - 1;
      ev.preventDefault();
      focusPickerOption(options[idx]);
    });
    var previewClose = $("#session-preview-close");
    if (previewClose) previewClose.addEventListener("click", function () { hideModal($("#session-preview-modal")); });
    var previewScheduleClose = $("#preview-schedule-close");
    if (previewScheduleClose) previewScheduleClose.addEventListener("click", function () { hideModal($("#preview-schedule-modal")); });
    var previewScheduleCancel = $("#preview-schedule-cancel");
    if (previewScheduleCancel) previewScheduleCancel.addEventListener("click", function () { hideModal($("#preview-schedule-modal")); });
    var previewScheduleConfirm = $("#preview-schedule-confirm");
    if (previewScheduleConfirm) previewScheduleConfirm.addEventListener("click", commitPreviewSchedule);
    var previewScheduleClear = $("#preview-schedule-clear");
    if (previewScheduleClear) previewScheduleClear.addEventListener("click", clearPreviewScheduleDay);
    var previewScheduleDays = $("#preview-schedule-days");
    if (previewScheduleDays) previewScheduleDays.addEventListener("keydown", function (ev) {
      var keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
      if (keys.indexOf(ev.key) === -1) return;
      ev.preventDefault();
      var next = PREVIEW_SCHEDULE.weekday;
      if (ev.key === "ArrowRight" || ev.key === "ArrowDown") next = (next + 1) % 7;
      else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") next = (next + 6) % 7;
      else if (ev.key === "Home") next = 0;
      else if (ev.key === "End") next = 6;
      PREVIEW_SCHEDULE.weekday = next;
      renderPreviewSchedule(true);
    });

    var planLinkOpen = $("#plan-link-open");
    if (planLinkOpen) planLinkOpen.addEventListener("click", openPlanShareModal);
    var planShareClose = $("#plan-share-close");
    if (planShareClose) planShareClose.addEventListener("click", closePlanShareModal);
    var planShareCloseBtn = $("#plan-share-close-btn");
    if (planShareCloseBtn) planShareCloseBtn.addEventListener("click", closePlanShareModal);
    var planShareCopy = $("#plan-share-copy");
    if (planShareCopy) planShareCopy.addEventListener("click", function () {
      var input = $("#plan-share-url");
      if (input && input.value) doCopy(input.value);
    });
    var planShareDl = $("#plan-share-qr-download");
    if (planShareDl) planShareDl.addEventListener("click", downloadPlanQr);

    var installBtn = $("#install-app-btn");
    if (installBtn) installBtn.addEventListener("click", promptInstall);
    var settingsInstall = $("#settings-install-btn");
    if (settingsInstall) settingsInstall.addEventListener("click", promptInstall);
    var settingsShare = $("#settings-share-btn");
    if (settingsShare) settingsShare.addEventListener("click", shareApp);

    var cexAdd = $("#cex-add");
    if (cexAdd && CUST) cexAdd.addEventListener("click", function () {
      var name = $("#cex-name").value.trim();
      var rec = CUST.make({
        name: name,
        equipment: $("#cex-equipment").value.trim(),
        muscles: $("#cex-muscles").value.trim(),
        component: $("#cex-component") ? $("#cex-component").value : "",
        cues: $("#cex-cues") ? $("#cex-cues").value.split(";") : [],
        safety: $("#cex-safety") ? $("#cex-safety").value.trim() : "",
        programming: $("#cex-programming") ? $("#cex-programming").value.trim() : "",
        plateUrl: $("#cex-plate") ? $("#cex-plate").value.trim() : ""
      });
      if (!rec) { toast("Enter an exercise name."); return; }
      var res = CUST.upsert(getCustom(), rec);
      saveCustom(res.list);
      ["cex-name", "cex-equipment", "cex-muscles", "cex-cues", "cex-safety", "cex-programming", "cex-plate"]
        .forEach(function (id) { var f = $("#" + id); if (f) f.value = ""; });
      renderCustomExercises();
      renderLibrary();
      toast("Added custom exercise: " + rec.name);
    });

    $("#new-session-btn").addEventListener("click", function () { STATE.session = blankSession(); STATE.sessionReadOnly = false; STATE.builderTab = "sessions"; renderBuilder(); });
    $("#session-cancel").addEventListener("click", function () { STATE.session = null; STATE.sessionReadOnly = false; renderBuilder(); });
    $("#session-duplicate").addEventListener("click", function () { if (STATE.session) { STATE.session = duplicateSession(STATE.session); STATE.sessionReadOnly = false; renderBuilder(); } });

    function syncSessionFromForm() {
      if (!STATE.session) return;
      STATE.session.name = $("#session-name").value.trim();
      STATE.session.duration = Math.max(10, parseInt($("#session-duration").value, 10) || 60);
      STATE.session.focus = $("#session-focus").value;
      STATE.session.rpe = parseInt($("#session-rpe").value, 10) || 7;
      STATE.session.format = $("#session-format").value;
      STATE.session.circuit = {
        rounds: Math.max(1, parseInt($("#circuit-rounds").value, 10) || 3),
        work: $("#circuit-work").value.trim() || "45 sec",
        rest: $("#circuit-rest").value.trim() || "30 sec"
      };
      STATE.session.notes = $("#session-notes").value.trim();
      STATE.session.tags = $("#session-tags").value.split(/[,;]/).map(function (x) { return x.trim(); }).filter(Boolean);
      STATE.session.safetyConfirmed = $("#session-safety-confirm").checked;
    }
    ["session-name", "session-duration", "session-focus", "session-rpe", "session-format", "circuit-rounds", "circuit-work", "circuit-rest", "session-notes", "session-tags"].forEach(function (id) {
      $("#" + id).addEventListener("input", syncSessionFromForm);
    });
    $("#session-format").addEventListener("change", function () {
      syncSessionFromForm();
      if (STATE.session && STATE.session.format === "circuit" && STATE.session.rpe > 5) STATE.session.rpe = 5;
      renderSessionEditor();
    });
    $("#session-safety-confirm").addEventListener("change", syncSessionFromForm);

    $("#session-save").addEventListener("click", function () {
      if (!STATE.session) return;
      if (STATE.sessionReadOnly || isPreset(STATE.session)) { toast("Built-in workouts are locked. Duplicate to edit."); return; }
      syncSessionFromForm();
      var s = STATE.session;
      if (!s.name) { toast("Name the session"); return; }
      if (!s.safetyConfirmed) { toast("Confirm profile, risk, supervision, and environmental controls"); return; }
      if (!s.phases.prep.items.length || !s.phases.activity.items.length || !s.phases.recovery.items.length) {
        toast("Every session requires preparation, activity, and recovery");
        return;
      }
      if (s.format === "circuit") {
        if (s.rpe > 5) { toast("Active-recovery circuits require a target RPE of 5 or lower"); return; }
        if (s.phases.activity.items.length < 2) { toast("Add at least two activity stations to the circuit"); return; }
      }
      var all = getSessions();
      var idx = all.findIndex(function (x) { return x.id === s.id; });
      if (idx === -1) all.push(s); else all[idx] = s;
      saveSessions(all);
      toast("Session saved");
      STATE.session = null;
      STATE.sessionReadOnly = false;
      renderBuilder();
    });

    $("#new-regiment-btn").addEventListener("click", function () { STATE.regiment = blankRegiment(); renderBuilder(); });
    $("#regiment-cancel").addEventListener("click", function () { STATE.regiment = null; renderBuilder(); });

    $("#regiment-name").addEventListener("input", function () { if (STATE.regiment) STATE.regiment.name = this.value.trim(); });
    $("#regiment-period").addEventListener("change", function () { if (STATE.regiment) STATE.regiment.period = this.value; });

    $("#regiment-save").addEventListener("click", function () {
      if (!STATE.regiment) return;
      var r = STATE.regiment;
      r.name = $("#regiment-name").value.trim();
      r.period = $("#regiment-period").value;
      if (!r.name) { toast("Name the regiment"); return; }
      var all = getRegiments();
      var idx = all.findIndex(function (x) { return x.id === r.id; });
      if (idx === -1) all.push(r); else all[idx] = r;
      saveRegiments(all);
      toast("Regiment saved");
      STATE.regiment = null;
      renderBuilder();
    });

    $("#aft-result-event").addEventListener("change", function () {
      $("#aft-result-unit").value = AFT_RESULTS.defaultUnit(this.value);
    });
    $("#aft-result-form").addEventListener("submit", function (event) {
      event.preventDefault();
      if (!AFT_RESULTS) return;
      var dateEl = $("#aft-result-date"), valueEl = $("#aft-result-value");
      var statusEl = $("#aft-result-status");
      var saved = AFT_RESULTS.upsert(getAftResults(), {
        id: $("#aft-result-id").value,
        event: $("#aft-result-event").value,
        date: dateEl.value,
        value: valueEl.value,
        unit: $("#aft-result-unit").value,
        note: $("#aft-result-note").value
      });
      if (!saved.changed) {
        if (!dateEl.value) { dateEl.setAttribute("aria-invalid", "true"); dateEl.focus(); }
        else { valueEl.setAttribute("aria-invalid", "true"); valueEl.focus(); }
        if (statusEl) { statusEl.textContent = "Enter an AFT event, date, and result."; statusEl.classList.add("error-text"); }
        return;
      }
      saveAftResults(saved.list);
      resetAftResultForm();
      renderAftResults();
      var statusAfter = $("#aft-result-status");
      if (statusAfter) { statusAfter.textContent = "AFT result saved."; statusAfter.classList.remove("error-text"); }
      toast("AFT result saved");
    });
    $("#aft-result-cancel").addEventListener("click", resetAftResultForm);

    $("#track-date").addEventListener("change", function () { STATE.date = this.value; saveTrackerActive(); renderTrackerActive(); renderTrackerLog(); });
    $("#track-session").addEventListener("change", function () { STATE.focus = null; saveTrackerActive(); renderTrackerActive(); });

    /* Plate / warm-up modal bindings (guarded: the modal is optional markup). */
    var plateClose = $("#plate-modal-close");
    if (plateClose) plateClose.addEventListener("click", function () { hideModal($("#plate-modal")); });
    var plateDone = $("#plate-modal-done");
    if (plateDone) plateDone.addEventListener("click", function () { hideModal($("#plate-modal")); });
    var plateUnitSel = $("#plate-unit");
    if (plateUnitSel) plateUnitSel.addEventListener("change", function () {
      var inv = $("#plate-inventory");
      if (inv) inv.value = PLATE ? PLATE.defaultPlates(plateUnit()).join(", ") : "";
      fillPlateBars();
      renderPlateMath();
    });
    ["plate-bar", "plate-target", "plate-inventory"].forEach(function (id) {
      var node = $("#" + id);
      if (!node) return;
      node.addEventListener("input", renderPlateMath);
      node.addEventListener("change", renderPlateMath);
    });
    $("#stopwatch-start").addEventListener("click", startStopwatch);
    $("#stopwatch-lap").addEventListener("click", lapStopwatch);
    $("#stopwatch-reset").addEventListener("click", resetStopwatch);

    $("#ex-modal-close").addEventListener("click", function () { hideModal($("#ex-modal")); });
    $("#copy-modal-close").addEventListener("click", closeCopyModal);
    $("#copy-btn").addEventListener("click", function () { doCopy(copyModalText); });
    var programClose = $("#program-modal-close");
    if (programClose) programClose.addEventListener("click", function () { hideModal($("#program-modal")); });

    /* settings + groups bindings */
    ["settings-unit", "settings-formula", "settings-effort-scale", "settings-week-start", "settings-theme", "settings-accent", "settings-language"].forEach(function (id) {
      var node = $("#" + id);
      if (!node) return;
      node.addEventListener("change", function () {
        if (id === "settings-language") {
          setLocale(node.value);
          renderSettingsPreferences(t("settings.saved"));
          return;
        }
        var patch = {};
        if (id === "settings-unit") patch.unit = node.value;
        else if (id === "settings-formula") patch.formula = node.value;
        else if (id === "settings-week-start") patch.weekStartsOn = node.value;
        else if (id === "settings-theme") patch.theme = node.value;
        else if (id === "settings-accent") patch.accent = node.value;
        else patch.effortScale = node.value;
        saveSettingsPatch(patch);
        applyTheme();
        renderSettingsPreferences(t("settings.saved"));
        if (STATE.view === "progress") renderProgress();
        else if (STATE.view === "tracker") renderTrackerActive();
        else if (STATE.view === "home") renderHome();
      });
    });
    $("#settings-btn").addEventListener("click", function () { openSettings(); });
    $("#settings-modal-close").addEventListener("click", function () { hideModal($("#settings-modal")); });
    $("#settings-cancel").addEventListener("click", function () { hideModal($("#settings-modal")); });

    $("#manage-groups-btn").addEventListener("click", function () { openGroupsModal(); });
    $("#groups-modal-close").addEventListener("click", function () { hideModal($("#groups-modal")); });
    $("#group-add").addEventListener("click", function () {
      var name = $("#group-name").value.trim();
      var tags = selectedGroupTags();
      if (!name) { toast("Name the group"); return; }
      if (!tags.length) { toast("Pick at least one tag"); return; }
      var groups = getGroups();
      groups.push({ id: uid(), name: name, tags: tags });
      saveGroups(groups);
      resetGroupForm();
      renderGroupsModal();
      renderBuilder();
      renderHome();
    });
    $("#group-update").addEventListener("click", function () {
      var name = $("#group-name").value.trim();
      var editing = getGroups().find(function (g) { return g.id === STATE.editingGroup; });
      if (!editing) { toast("Select a group to update"); return; }
      var tags = selectedGroupTags();
      if (!name) { toast("Name the group"); return; }
      if (!tags.length) { toast("Pick at least one tag"); return; }
      editing.name = name;
      editing.tags = tags;
      saveGroups(getGroups());
      resetGroupForm();
      renderGroupsModal();
      renderBuilder();
      renderHome();
    });
    $("#group-delete").addEventListener("click", function () {
      if (!STATE.editingGroup) { toast("Select a group to delete"); return; }
      saveGroups(getGroups().filter(function (g) { return g.id !== STATE.editingGroup; }));
      if (STATE.groupFilter === STATE.editingGroup) STATE.groupFilter = null;
      STATE.editingGroup = null;
      resetGroupForm();
      renderGroupsModal();
      renderBuilder();
      renderHome();
    });

    $$(".modal").forEach(function (m) {
      if (m) m.addEventListener("click", function (ev) {
        if (ev.target.classList.contains("modal")) hideModal(ev.target);
      });
    });
    document.addEventListener("keydown", function (event) {
      var openModal = modalStack.length ? modalStack[modalStack.length - 1].modal : $$(".modal").find(function (modal) { return !modal.classList.contains("hidden"); });
      if (!openModal) return;
      if (event.key === "Escape") {
        event.preventDefault();
        hideModal(openModal);
        return;
      }
      if (event.key === "Tab") {
        var focusable = modalFocusable(openModal);
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (!openModal.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* Startup capability check (issue #13). A script tag that fails to load is
     * otherwise silent: the browser logs the failed file and every feature fed
     * by that global is simply absent. Report what actually loaded, once, in one
     * dismissible notice naming the missing module, so a partial deploy (a stale
     * cached sibling script, a rename) is diagnosable from the UI. Optional
     * modules are still named: their features are disabled and the user should
     * know why. Deliberately not a framework - one element, no state. */

  function startCapabilities() {
    if (!CAPABILITIES) {
      console.error("capabilities.js failed to load - module check unavailable");
      return;
    }
    var report = CAPABILITIES.inspect(window);
    if (!report.missing.length) return;
    console.error("Battle Rhythm: " + CAPABILITIES.message(report));
    renderCapabilityNotice(CAPABILITIES.message(report));
  }

  function renderCapabilityNotice(text) {
    if ($("#capability-notice")) return;
    var notice = el("div", {
      id: "capability-notice",
      class: "capability-notice",
      /* role=alert so the message is announced. Nothing in the notice is
         * focusable except Dismiss, so it does not pull focus away from the
         * user's place in the page. */
      role: "alert"
    }, [
      el("span", { class: "capability-notice-text", text: text + " Reload the page to retry." }),
      el("button", {
        type: "button",
        class: "btn btn-ghost btn-sm",
        id: "capability-notice-dismiss",
        text: "Dismiss"
      })
    ]);
    notice.querySelector("#capability-notice-dismiss").addEventListener("click", function () { notice.remove(); });
    document.body.appendChild(notice);
  }

  /* Load every catalog that shipped with the page, then restore the visitor's
   * chosen locale from localStorage. Registration is explicit and static — a
   * new language is one more catalog module plus one more <script> tag, with
   * no build step and no loader convention to learn. Everything here is
   * local-only: no network, no credentials, guest mode unaffected. */
  /* The page's catalog manifest: the locale tag is declared HERE, next to the
   * <script> tag that loads the file, rather than inferred from the file's
   * contents. A flat { key: "text" } catalog can then be dropped in as
   * plain JSON-shaped JS with no metadata convention to learn. */
  var CATALOGS = [
    ["en", "BR_LOCALE_EN"],
    ["es", "BR_LOCALE_ES"],
    ["fr", "BR_LOCALE_FR"],
    ["de", "BR_LOCALE_DE"],
    ["pt", "BR_LOCALE_PT"]
  ];

  function initI18n() {
    if (!I18N) return;
    CATALOGS.forEach(function (entry) {
      var bundle = window[entry[1]];
      if (bundle) I18N.register(entry[0], bundle);
    });
    var saved = load(LOCALE_KEY, null);
    if (saved) I18N.setLocale(saved);
  }

  /* Offline shell (PWA). The service worker precaches the app shell and
   * runtime-caches same-origin plates; Google Drive stays network-only. Skipped
   * on loopback so the E2E harness and local dev do not race a fresh cache
   * unless ?sw=1 is passed deliberately. */
  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    var local = location.hostname === "localhost" || location.hostname === "127.0.0.1";
    var force = /[?&]sw=1(?:&|$)/.test(location.search);
    if (local && !force) return;
    if (location.protocol !== "https:" && !local) return;
    navigator.serviceWorker.register("sw.js").then(function (reg) {
      function watch(worker) {
        if (!worker) return;
        worker.addEventListener("statechange", function () {
          if (worker.state === "installed" && navigator.serviceWorker.controller) showUpdateNotice(reg);
        });
      }
      if (reg.waiting) showUpdateNotice(reg);
      watch(reg.installing);
      reg.addEventListener("updatefound", function () { watch(reg.installing); });
    }).catch(function () { /* offline shell is best-effort */ });
  }

  function showUpdateNotice(registration) {
    if ($("#update-notice")) return;
    var reloading = false;
    function reload() {
      if (reloading) return;
      reloading = true;
      location.reload();
    }
    var btn = el("button", { class: "btn btn-gold btn-sm", type: "button", text: "Reload" });
    btn.addEventListener("click", function () {
      if (registration && registration.waiting) registration.waiting.postMessage({ type: "SKIP_WAITING" });
      if (navigator.serviceWorker) navigator.serviceWorker.addEventListener("controllerchange", reload, { once: true });
      setTimeout(reload, 1500);
    });
    document.body.appendChild(el("div", {
      id: "update-notice",
      class: "capability-notice update-notice",
      role: "status"
    }, [
      el("span", { class: "capability-notice-text", text: "A new Battle Rhythm version is ready." }),
      btn
    ]));
  }

  function init() {
    initI18n();
    applyStaticTranslations();
    applyTheme();
    try {
      if (window.matchMedia) {
        var themeMq = window.matchMedia("(prefers-color-scheme: light)");
        if (themeMq && themeMq.addEventListener) themeMq.addEventListener("change", function () {
          if (getSettings().theme === "system") applyTheme();
        });
      }
    } catch (e) {}
    startCapabilities();
    seedPresets();
    importPlanFromHash();
    initInstallPrompt();
    bindEvents();
    nav(initialView(), { replace: true });
    if (window.BRCloud) startCloud();
    registerServiceWorker();
  }

  function startCloud() {
    if (!window.BRCloud) return;
    window.BRCloud.init(function (dataChanged) {
      if (dataChanged && !hasOpenModal()) refreshView();
      renderDriveSection();
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
