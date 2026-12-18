"use strict";
/* Goal-driven multi-week programs built from the complete preset workouts
 * (js/data/preset-workouts.js). Pure data + pure helpers: no DOM, no storage,
 * so the browser (window.BR_PRESET_PROGRAMS) and node:test share one source.
 *
 * A program is descriptive: weeks carry a doctrine period and weekday schedule
 * of preset session ids. The app materializes a program into ordinary saved
 * regiments (one per week) with deterministic ids, so the existing Regiments
 * UI, weekly plan, analytics, and Drive sync all work unchanged. Re-adding a
 * program is idempotent: existing regiments with those ids are never
 * overwritten, which keeps a user's edits safe.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BR_PRESET_PROGRAMS = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  var WEEKDAY_ORDER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  var PROGRAMS = [
    {
      id: "prog-foundation-strength",
      name: "Foundation Strength & Conditioning",
      goal: "Build general strength, muscle endurance, and an aerobic base that transfers to AFT events and daily physical work.",
      who: "Soldiers starting a structured block or returning after a break; ideal for 3-5 days/week of training availability.",
      weekCount: 4,
      daysPerWeek: 4,
      components: ["muscular-strength", "muscular-endurance", "aerobic-endurance", "mobility-stability"],
      equipment: "Barbell or dumbbells, basic gym machines, open road or track",
      tags: ["Strength", "Aerobic Base", "4 Weeks", "Gym + Road"],
      progression: "Weeks 1-2 establish technique and baseline volume; Weeks 3-4 add a pace run and a 2-mile benchmark while keeping the same 4-day rhythm.",
      scaling: "Cut lifting sets from 3 to 2, swap runs for bike/rower, or replace a lifting day with RAMP recovery when sore. Keep at least one full-body strength day and one aerobic day each week.",
      safety: "Use a spotter for heavy bench, keep 2-3 reps in reserve on main lifts, and follow profile/environmental limits. RAMP recovery is a real session, not optional filler.",
      schedule: [
        {
          week: 1,
          period: "Base",
          focus: "Baseline technique and work capacity",
          notes: "Learn the movement standards and record loads you can repeat for all sets.",
          days: [
            { day: "Mon", sessionRef: "pw-1-upper-strength", cue: "Own the tempo; leave 2-3 reps in reserve." },
            { day: "Wed", sessionRef: "pw-3-lower-strength", cue: "Hinge and squat with a neutral spine." },
            { day: "Fri", sessionRef: "pw-2-zone2-cardio", cue: "Conversational pace only." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Easy mobility and active recovery." }
          ]
        },
        {
          week: 2,
          period: "Base",
          focus: "Add volume with full-body and lower emphasis",
          notes: "Second strength exposure of the week uses free weights and a squat/deadlift emphasis.",
          days: [
            { day: "Mon", sessionRef: "pw-17-gym-strength", cue: "Add 5 lbs only if all reps were clean last week." },
            { day: "Wed", sessionRef: "pw-7-lower-emphasis", cue: "Control the eccentric on squats and lunges." },
            { day: "Fri", sessionRef: "pw-5-zone2-core", cue: "Run easy, then brace hard on the core circuit." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Walk, stretch, and reset for Week 3." }
          ]
        },
        {
          week: 3,
          period: "Build",
          focus: "Add pace work and repeat the strength pair",
          notes: "Intensity rises on the treadmill pace run; strength sets stay at RPE 7-8.",
          days: [
            { day: "Mon", sessionRef: "pw-1-upper-strength", cue: "Small load increase on main lifts." },
            { day: "Wed", sessionRef: "pw-3-lower-strength", cue: "Keep deadlift bar speed crisp." },
            { day: "Fri", sessionRef: "pw-14-treadmill-pace", cue: "Hold target 2-mile passing pace." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Recovery focus before the benchmark week." }
          ]
        },
        {
          week: 4,
          period: "Build",
          focus: "Benchmark and consolidate",
          notes: "Finish with the AFT 2-mile rehearsal and a solid full-body strength day.",
          days: [
            { day: "Mon", sessionRef: "pw-17-gym-strength", cue: "Quality reps; no max attempts." },
            { day: "Wed", sessionRef: "pw-7-lower-emphasis", cue: "Match or beat Week 2 loads with clean form." },
            { day: "Fri", sessionRef: "pw-15-prep-2mile", cue: "Record your 2-mile time and even splits." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Close the block with easy movement." }
          ]
        }
      ]
    },
    {
      id: "prog-aft-run-prep",
      name: "AFT / 2-Mile Run Prep",
      goal: "Improve 2-mile run time and AFT run confidence through a measured mix of easy volume, pace work, and track intervals.",
      who: "Soldiers preparing for the AFT 2-mile event or a unit run assessment.",
      weekCount: 4,
      daysPerWeek: 4,
      components: ["aerobic-endurance", "anaerobic-endurance", "mobility-stability"],
      equipment: "Track or measured route, treadmill or road, gym for backup",
      tags: ["AFT", "2-Mile", "Run", "4 Weeks"],
      progression: "Week 1 sets a baseline 2-mile with short track sprints; Weeks 2-3 build pace and interval volume; Week 4 tapers to a tune-up run and pre-test mobility.",
      scaling: "Run/walk intervals, reduce track reps by a third, or use a bike/rower for easy days. Never add interval volume and strength load in the same week.",
      safety: "Warm up fully before sprints, stop intervals if form or splits deteriorate, hydrate, and respect heat/cold and profile guidance.",
      schedule: [
        {
          week: 1,
          period: "Base",
          focus: "Baseline 2-mile and short speed",
          notes: "Record the Week 1 2-mile time; it sets goal pace for the block.",
          days: [
            { day: "Mon", sessionRef: "pw-15-prep-2mile", cue: "Baseline time — even splits." },
            { day: "Wed", sessionRef: "pw-9-200m-8", cue: "Consistent 200m splits with full recovery." },
            { day: "Fri", sessionRef: "pw-2-zone2-cardio", cue: "Easy aerobic base, conversational." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Active recovery and mobility." }
          ]
        },
        {
          week: 2,
          period: "Build",
          focus: "Pace conditioning and 400m repeats",
          notes: "Treadmill pace work mid-week and 400m repeats at controlled race effort.",
          days: [
            { day: "Mon", sessionRef: "pw-14-treadmill-pace", cue: "Target passing pace for 35 min." },
            { day: "Wed", sessionRef: "pw-4-400m-sprints", cue: "Even 400m splits; walk between reps." },
            { day: "Fri", sessionRef: "pw-5-zone2-core", cue: "Easy run plus trunk endurance." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Keep effort low and legs fresh." }
          ]
        },
        {
          week: 3,
          period: "Build",
          focus: "Peak interval week",
          notes: "Highest quality week: 200m repeats, hills, and 30/60 intervals with easy recovery days around them.",
          days: [
            { day: "Mon", sessionRef: "pw-10-200m-10", cue: "Reduce reps if splits fall off." },
            { day: "Wed", sessionRef: "pw-12-hill-sprints", cue: "Drive up, walk down." },
            { day: "Fri", sessionRef: "pw-11-3060", cue: "Hard 30 sec, truly easy 60 sec." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Prioritize sleep and mobility." }
          ]
        },
        {
          week: 4,
          period: "Peak 1 (Taper)",
          focus: "Taper and test readiness",
          notes: "Cut volume while keeping sharpness; pre-test mobility primes the final assessment.",
          days: [
            { day: "Mon", sessionRef: "pw-2-zone2-cardio", cue: "Relaxed easy run, no surges." },
            { day: "Wed", sessionRef: "pw-15-prep-2mile", cue: "Tune-up 2-mile at goal pace." },
            { day: "Fri", sessionRef: "pw-18-pretest-stretch", cue: "Dynamic mobility only; no fatigue." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Light walk and stretch before test day." }
          ]
        }
      ]
    },
    {
      id: "prog-speed-anaerobic",
      name: "Speed & Anaerobic Development",
      goal: "Develop sprint speed, repeatability, and anaerobic capacity for power and obstacle-course demands.",
      who: "Soldiers with a solid aerobic base who want a short, high-intensity speed block.",
      weekCount: 3,
      daysPerWeek: 4,
      components: ["anaerobic-endurance", "power", "mobility-stability"],
      equipment: "Track or marked field, hill or stairs, rower/bike for ETM days",
      tags: ["Speed", "Sprints", "Anaerobic", "3 Weeks"],
      progression: "Week 1 builds sprint mechanics and short intervals; Week 2 adds repeat volume; Week 3 tapers with quality reps and mobility.",
      scaling: "Reduce reps by one third, extend rest, or substitute 45 sec bike/rower sprints. Stop the session when speed drops sharply or joints hurt.",
      safety: "Full warmup before every session, 48 hours between hard sprint days, and no sprinting on slick or uneven surfaces. Respect profiles.",
      schedule: [
        {
          week: 1,
          period: "Base",
          focus: "Sprint mechanics and anaerobic introduction",
          notes: "Quality over quantity: each rep should look like the first.",
          days: [
            { day: "Mon", sessionRef: "pw-4-400m-sprints", cue: "Controlled first 200m; finish strong." },
            { day: "Wed", sessionRef: "pw-13-etm-anaerobic", cue: "Low-impact ETM intervals." },
            { day: "Fri", sessionRef: "pw-11-3060", cue: "Short, crisp 30/60 intervals." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Active recovery and mobility." }
          ]
        },
        {
          week: 2,
          period: "Build",
          focus: "Peak repeat-sprint volume",
          notes: "Hardest week of the block; keep easy recovery between sessions.",
          days: [
            { day: "Mon", sessionRef: "pw-9-200m-8", cue: "Consistent 200m splits." },
            { day: "Wed", sessionRef: "pw-13-etm-anaerobic", cue: "Repeatable hard 90 sec efforts." },
            { day: "Fri", sessionRef: "pw-10-200m-10", cue: "Full recovery; abandon reps if form breaks." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Walk, stretch, hydrate." }
          ]
        },
        {
          week: 3,
          period: "Peak 1 (Taper)",
          focus: "Sharpen and recover",
          notes: "Lower total volume; keep sprint quality high and finish with mobility.",
          days: [
            { day: "Mon", sessionRef: "pw-9-200m-8", cue: "Fast and relaxed; reduce reps if needed." },
            { day: "Wed", sessionRef: "pw-13-etm-anaerobic", cue: "Keep pace controlled and repeatable." },
            { day: "Fri", sessionRef: "pw-18-pretest-stretch", cue: "Dynamic mobility before testing." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Easy recovery to close the block." }
          ]
        }
      ]
    },
    {
      id: "prog-reconditioning-profile",
      name: "Reconditioning & Profile-Aware Week",
      goal: "Rebuild aerobic work capacity safely with low-impact cardio, mobility, and profile-friendly strength.",
      who: "Soldiers on a temporary profile, returning from illness/time off, or needing a low-impact reset week.",
      weekCount: 4,
      daysPerWeek: 4,
      components: ["aerobic-endurance", "mobility-stability"],
      equipment: "Stationary bike or other ETM, bands, open easy route when cleared",
      tags: ["Low-Impact", "Recovery", "Profile", "4 Weeks"],
      progression: "Start in Recovery with short low-impact sessions, then progress duration and easy aerobic volume in Base while keeping every session pain-free.",
      scaling: "Follow the provider's profile and DA 3349/DD 689 limits; halve durations, split sessions, or use seated band work as needed. Running is optional and only when cleared.",
      safety: "Stop for chest pain, dizziness, or worsening pain, and clear return-to-running with medical/provider guidance. Hydrate and avoid heat stress.",
      schedule: [
        {
          week: 1,
          period: "Recovery",
          focus: "Gentle reintroduction",
          notes: "Keep RPE 2-4; the goal is circulation and pain-free movement.",
          days: [
            { day: "Mon", sessionRef: "pw-20-profile-lowimpact", cue: "Easy bike and light band circuit." },
            { day: "Wed", sessionRef: "pw-18-pretest-stretch", cue: "Full-body dynamic mobility." },
            { day: "Fri", sessionRef: "pw-6-ramp-recovery", cue: "Walk and stretch; keep it easy." },
            { day: "Sat", sessionRef: "pw-2-zone2-cardio", cue: "Use the low-impact alternate if not cleared to run." }
          ]
        },
        {
          week: 2,
          period: "Base",
          focus: "Build easy aerobic duration",
          notes: "Add low-impact time gradually; do not chase pace.",
          days: [
            { day: "Mon", sessionRef: "pw-20-profile-lowimpact", cue: "Conversational bike effort." },
            { day: "Wed", sessionRef: "pw-6-ramp-recovery", cue: "Mobility and easy movement." },
            { day: "Fri", sessionRef: "pw-5-zone2-core", cue: "Replace run with bike/rower if needed." },
            { day: "Sat", sessionRef: "pw-18-pretest-stretch", cue: "Dynamic mobility flow." }
          ]
        },
        {
          week: 3,
          period: "Base",
          focus: "Steady low-impact week",
          notes: "Repeat the low-impact rhythm with easier recovery spacing.",
          days: [
            { day: "Mon", sessionRef: "pw-20-profile-lowimpact", cue: "Keep resistance light and steady." },
            { day: "Wed", sessionRef: "pw-2-zone2-cardio", cue: "Low-impact alternate or easy walk/jog if cleared." },
            { day: "Fri", sessionRef: "pw-6-ramp-recovery", cue: "Walk, stretch, breathe." },
            { day: "Sat", sessionRef: "pw-5-zone2-core", cue: "Easy aerobic plus gentle core." }
          ]
        },
        {
          week: 4,
          period: "Base",
          focus: "Consolidate and reassess",
          notes: "Reassess symptoms and provider guidance before advancing to a full program.",
          days: [
            { day: "Mon", sessionRef: "pw-20-profile-lowimpact", cue: "Full 45 min only if pain-free." },
            { day: "Wed", sessionRef: "pw-5-zone2-core", cue: "Low-impact alternate; keep core controlled." },
            { day: "Fri", sessionRef: "pw-6-ramp-recovery", cue: "Active recovery and mobility." },
            { day: "Sat", sessionRef: "pw-18-pretest-stretch", cue: "Mobility and readiness check." }
          ]
        }
      ]
    }
  ];

  /* Niche/location-specific presets that stay standalone rather than being
     forced into a weekly program. */
  var STANDALONE = [
    {
      sessionRef: "pw-8-agr-rock-road",
      why: "Measured 3-mile route for ability-group runs at your own location.",
      tags: ["Route", "3-Mile", "AGR"]
    },
    {
      sessionRef: "pw-16-cold-weather",
      why: "Cold-weather acclimation run with a low-impact gym alternate.",
      tags: ["Cold-Weather", "Outdoor", "Run"]
    },
    {
      sessionRef: "pw-19-combatives",
      why: "Supervised hand-to-hand combatives block with conditioning.",
      tags: ["Combatives", "Power", "Supervised"]
    }
  ];

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  function programById(id) {
    for (var i = 0; i < PROGRAMS.length; i++) {
      if (PROGRAMS[i].id === id) return PROGRAMS[i];
    }
    return null;
  }

  /* Unique preset session refs a program uses, in first-seen order. */
  function sessionRefs(program) {
    var out = [];
    ((program && program.schedule) || []).forEach(function (week) {
      (week.days || []).forEach(function (d) {
        if (d.sessionRef && out.indexOf(d.sessionRef) === -1) out.push(d.sessionRef);
      });
    });
    return out;
  }

  /* Build the saved-regiment shape for one week. Deterministic id so adding a
   * program twice is idempotent. Returns null for an unknown week. */
  function weekRegiment(program, weekNumber) {
    if (!program) return null;
    var wk = null;
    ((program.schedule) || []).forEach(function (w) {
      if (w.week === weekNumber) wk = w;
    });
    if (!wk) return null;
    var days = WEEKDAY_ORDER.map(function (name) {
      var sessions = [];
      (wk.days || []).forEach(function (d) {
        if (d.day === name && d.sessionRef) sessions.push(d.sessionRef);
      });
      return { name: name, sessions: sessions };
    });
    return {
      id: program.id + "-w" + wk.week,
      name: program.name + " \u2014 Week " + wk.week + " (" + wk.period + ")",
      period: wk.period,
      days: days
    };
  }

  function regimentsFor(program) {
    if (!program || !program.schedule) return [];
    return program.schedule.map(function (week) { return weekRegiment(program, week.week); });
  }

  /* Add a program's weekly regiments to an existing regiment list. Pure: the
   * input array is not mutated. An existing regiment whose id already matches
   * is left untouched (skipped), so user edits survive a re-add. */
  function mergeRegiments(existing, program) {
    var list = Array.isArray(existing) ? existing.slice() : [];
    var have = {};
    list.forEach(function (r) { if (r && r.id) have[r.id] = true; });
    var added = 0, skipped = 0;
    regimentsFor(program).forEach(function (r) {
      if (have[r.id]) { skipped++; return; }
      have[r.id] = true;
      list.push(r);
      added++;
    });
    return { regiments: list, added: added, skipped: skipped };
  }

  /* Plain-text program brief for Copy to Notes. resolveName(ref) maps a preset
   * session id to its display name. */
  function text(program, resolveName) {
    if (!program) return "";
    var resolve = typeof resolveName === "function" ? resolveName : function (ref) { return ref; };
    var lines = [];
    lines.push("BATTLE RHYTHM - PROGRAM");
    lines.push(String(program.name || "").toUpperCase());
    lines.push(program.weekCount + " weeks  |  " + program.daysPerWeek + " days/week  |  " + (program.equipment || ""));
    lines.push("Goal: " + (program.goal || ""));
    lines.push("For: " + (program.who || ""));
    lines.push("Progression: " + (program.progression || ""));
    lines.push("Scaling: " + (program.scaling || ""));
    lines.push("Safety: " + (program.safety || ""));
    lines.push("------------------------------------");
    (program.schedule || []).forEach(function (week) {
      lines.push("");
      lines.push("WEEK " + week.week + " (" + week.period + ") - " + (week.focus || ""));
      if (week.notes) lines.push("  " + week.notes);
      (week.days || []).forEach(function (d) {
        lines.push("  " + d.day + " - " + resolve(d.sessionRef) + (d.cue ? "  [" + d.cue + "]" : ""));
      });
    });
    return lines.join("\n");
  }

  return {
    PROGRAMS: PROGRAMS,
    STANDALONE: STANDALONE,
    WEEKDAY_ORDER: WEEKDAY_ORDER,
    programById: programById,
    sessionRefs: sessionRefs,
    weekRegiment: weekRegiment,
    regimentsFor: regimentsFor,
    mergeRegiments: mergeRegiments,
    text: text,
    /* copy helper for callers that need a detached record */
    clone: clone
  };
});
