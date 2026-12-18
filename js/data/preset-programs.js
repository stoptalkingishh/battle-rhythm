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
    },
    {
      id: "prog-max-strength",
      name: "Maximal Strength & Durability",
      goal: "Build maximal squat, hinge, press, and pull strength with joint-friendly volume and enough aerobic work to stay ready for AFT events.",
      who: "Soldiers with 2-3 months of consistent lifting who want a focused strength block; not for first-time lifters.",
      weekCount: 4,
      daysPerWeek: 4,
      components: ["muscular-strength", "muscular-endurance", "mobility-stability"],
      equipment: "Barbell and rack, bench, pull-up bar, dumbbells, open road or bike",
      tags: ["Strength", "Maximal Strength", "Barbell", "4 Weeks"],
      progression: "Weeks 1-2 build technique at RPE 7-8 with 2-3 reps in reserve; Weeks 3-4 keep volume moderate, add load only when bar speed stays crisp, and finish with a strength-endurance circuit instead of a 1RM test.",
      scaling: "Cut main lifts to 3 sets or 3x3 at the same effort; substitute goblet squat, dumbbell bench, and band or assisted pull-ups. Keep a recovery day between heavy lower-body days and long rucks or distance runs.",
      safety: "Use a spotter and collars for bench, brace on every deadlift, and stop for sharp joint pain or form breakdown. Do not stack heavy lower-body days with distance runs or long rucks. Follow profile guidance and confirm school gates with the school/ATRRS.",
      schedule: [
        {
          week: 1,
          period: "Base",
          focus: "Technique and baseline loads",
          notes: "Record working loads; every rep should look the same. Add load only if all sets were clean.",
          days: [
            { day: "Mon", sessionRef: "pw-21-max-strength-a", cue: "Squat and bench at RPE 7-8; leave 2-3 reps in reserve." },
            { day: "Wed", sessionRef: "pw-17-gym-strength", cue: "Accessory and machine strength day; keep effort steady." },
            { day: "Fri", sessionRef: "pw-22-max-strength-b", cue: "Deadlift and press heavy but crisp; reset each deadlift rep." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Walk, mobility, and easy breathing." }
          ]
        },
        {
          week: 2,
          period: "Base",
          focus: "Repeat and add a small load",
          notes: "Add 5 lb to squat, bench, or deadlift only if bar speed stayed consistent in Week 1.",
          days: [
            { day: "Mon", sessionRef: "pw-21-max-strength-a", cue: "Same working sets; small load increase only if earned." },
            { day: "Wed", sessionRef: "pw-2-zone2-cardio", cue: "Easy aerobic maintenance, conversational pace." },
            { day: "Fri", sessionRef: "pw-22-max-strength-b", cue: "Keep 2-3 reps in reserve on deadlift and press." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Recovery day before the build weeks." }
          ]
        },
        {
          week: 3,
          period: "Build",
          focus: "Heavier low-rep quality",
          notes: "Keep volume moderate and prioritize bar speed; stop the set if form changes.",
          days: [
            { day: "Mon", sessionRef: "pw-21-max-strength-a", cue: "Squat and bench at RPE 8 max; no grinding reps." },
            { day: "Wed", sessionRef: "pw-3-lower-strength", cue: "Sustainable lower-body work; avoid max attempts." },
            { day: "Fri", sessionRef: "pw-22-max-strength-b", cue: "Deadlift at RPE 8 max; crisp setup every rep." },
            { day: "Sat", sessionRef: "pw-2-zone2-cardio", cue: "Easy aerobic flush, no intervals." }
          ]
        },
        {
          week: 4,
          period: "Build",
          focus: "Consolidate with a strength-endurance check",
          notes: "Keep lifts at RPE 7-8 and record any clean load PRs. The circuit checks work capacity without testing a 1RM.",
          days: [
            { day: "Mon", sessionRef: "pw-21-max-strength-a", cue: "Quality sets; record your best clean load." },
            { day: "Wed", sessionRef: "pw-23-strength-endurance", cue: "Steady circuit effort; stop 1-2 reps before form breaks." },
            { day: "Fri", sessionRef: "pw-22-max-strength-b", cue: "Deadlift and press at RPE 7-8; finish with carries." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Close the block with easy movement." }
          ]
        }
      ]
    },
    {
      id: "prog-school-selection",
      name: "Army School Prep: Selection Foundation",
      goal: "Build the strength-endurance, running, ruck, and water-comfort base needed to start Ranger, SFAS, Sapper, or RASP preparation without breaking down.",
      who: "Candidates with at least 8-12 weeks before reporting who can already run 2 miles and do basic push-ups and pull-ups.",
      weekCount: 4,
      daysPerWeek: 4,
      components: ["muscular-endurance", "aerobic-endurance", "anaerobic-endurance", "mobility-stability"],
      equipment: "Track or measured route, pull-up bar, ruck, open gym/field, pool with qualified supervision",
      tags: ["School Prep", "SFAS", "Sapper", "RASP", "Ranger", "4 Weeks"],
      progression: "Week 1 records a baseline selection rehearsal and light ruck; Weeks 2-3 add strength-endurance circuits, a five-mile run, and a longer progressive ruck; Week 4 retests without maxing every event.",
      scaling: "Cut intervals or ruck distance by a third, use band-assisted pull-ups, and run/walk the distance. Do not start at school test loads (35-45 lb dry); build load and distance one variable at a time.",
      safety: "Never self-test water, rope, or obstacle events; use qualified supervision and safety gear. No ruck running; keep training march pace at 3-4 mph or less. Avoid back-to-back long rucks, distance runs, or heavy leg sessions, and follow profile guidance. Confirm current gates with the school and ATRRS; administrative gates such as the AFT card, PHA, GT, and retainability are separate.",
      schedule: [
        {
          week: 1,
          period: "Base",
          focus: "Baseline assessment and light ruck",
          notes: "Record every baseline result; the goal is calibration, not a max-out.",
          days: [
            { day: "Mon", sessionRef: "pw-23-strength-endurance", cue: "Learn the hand-release push-up and pull-up standards; stop 1-2 reps before form breaks." },
            { day: "Tue", sessionRef: "pw-24-ruck-base", cue: "4 miles light (15-25 lb), conversational pace, no ruck running." },
            { day: "Thu", sessionRef: "pw-26-selection-test", cue: "Baseline hand-release push-ups, pull-ups, and 2-mile run; record results." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Easy walk, mobility, and foot check." }
          ]
        },
        {
          week: 2,
          period: "Base",
          focus: "Strength-endurance and five-mile endurance",
          notes: "Keep the long run conversational and even; do not race it.",
          days: [
            { day: "Mon", sessionRef: "pw-21-max-strength-a", cue: "Squat, bench, and row at RPE 7-8; leave reps in reserve." },
            { day: "Wed", sessionRef: "pw-23-strength-endurance", cue: "Add one round only if Week 1 felt controlled." },
            { day: "Fri", sessionRef: "pw-27-five-mile-run", cue: "RPE 7 with even splits; start slower than goal pace." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Recovery walk and stretch." }
          ]
        },
        {
          week: 3,
          period: "Build",
          focus: "Peak ruck and supervised water confidence",
          notes: "Change only one variable on the long ruck; the water session is instructor-led.",
          days: [
            { day: "Mon", sessionRef: "pw-22-max-strength-b", cue: "Deadlift and press at RPE 7-8; carries controlled." },
            { day: "Wed", sessionRef: "pw-25-ruck-long", cue: "8 miles at 3-3.5 mph max with the load you carried cleanly." },
            { day: "Fri", sessionRef: "pw-23-strength-endurance", cue: "Keep reps crisp; avoid grinding." },
            { day: "Sat", sessionRef: "pw-32-water-confidence", cue: "Instructor/lifeguard supervised only; calm breathing and technique." }
          ]
        },
        {
          week: 4,
          period: "Build",
          focus: "Retest and consolidate",
          notes: "Compare retest results with Week 1 and plan the next block; no maximal ruck or circuit test this week.",
          days: [
            { day: "Mon", sessionRef: "pw-26-selection-test", cue: "Retest hand-release push-ups, pull-ups, and 2-mile run; compare with Week 1." },
            { day: "Wed", sessionRef: "pw-24-ruck-base", cue: "Repeat the light base ruck or cut to 3 miles if fatigued." },
            { day: "Fri", sessionRef: "pw-23-strength-endurance", cue: "Controlled circuit; stop before form breaks." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Close the block with easy movement." }
          ]
        }
      ]
    },
    {
      id: "prog-ranger-rasp",
      name: "Ranger & RASP Prep",
      goal: "Train the circuit capacity, 4-5 mile running under fatigue, chin-up strength, and progressive ruck tolerance tested at Ranger School and RASP.",
      who: "Candidates with a solid base who are 8-12 weeks from Ranger School, Pre-Ranger, RASP, or a unit selection.",
      weekCount: 4,
      daysPerWeek: 4,
      components: ["muscular-endurance", "aerobic-endurance", "anaerobic-endurance", "power"],
      equipment: "Track or measured route, pull-up bar, ruck, sled/carry loads or gym substitutes, open gym/field",
      tags: ["School Prep", "Ranger", "RASP", "RCFA", "5-Mile", "4 Weeks"],
      progression: "Week 1 learns the RCFA components with scaled loads and a base ruck; Weeks 2-3 build five-mile running volume and a long ruck; Week 4 rehearses the circuit under controlled fatigue and tapers.",
      scaling: "Use 400m runs, lighter carries/lifts, and a 2-mile run instead of the 4-mile; substitute a gym circuit when sled or wall equipment is unavailable. Do not start at course loads or max-effort circuits.",
      safety: "Obstacle, wall, rope, and water-survival events require qualified supervision, mats, and proper gear; never self-test CWSA or obstacles. No ruck running; keep training pace at 3-4 mph or less. Avoid back-to-back long rucks, distance runs, or heavy leg sessions. Current RCFA and RFT gates can change; confirm with the school and ATRRS.",
      schedule: [
        {
          week: 1,
          period: "Base",
          focus: "Learn circuit movements and base ruck",
          notes: "Scale every RCFA component; technique and pacing matter more than the clock.",
          days: [
            { day: "Mon", sessionRef: "pw-23-strength-endurance", cue: "Hand-release push-ups, pull-ups, step-ups, leg tucks; stop shy of failure." },
            { day: "Tue", sessionRef: "pw-24-ruck-base", cue: "Light load, 4 miles, 3.5 mph max, no ruck running." },
            { day: "Thu", sessionRef: "pw-28-ranger-rcfa", cue: "Scaled rehearsal: 400-800m efforts, lighter carries, 2-mile run instead of 4." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Easy walk, mobility, and foot check." }
          ]
        },
        {
          week: 2,
          period: "Build",
          focus: "Add five-mile endurance and circuit volume",
          notes: "Keep the five-mile run at RPE 7; the goal is finishing strong with even splits.",
          days: [
            { day: "Mon", sessionRef: "pw-21-max-strength-a", cue: "Squat, bench, and row at RPE 7-8." },
            { day: "Wed", sessionRef: "pw-27-five-mile-run", cue: "RPE 7 with even splits; hold 40:00 as a goal, not a race." },
            { day: "Fri", sessionRef: "pw-23-strength-endurance", cue: "Add one round only if Week 1 was controlled." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Recovery walk and stretch." }
          ]
        },
        {
          week: 3,
          period: "Build",
          focus: "Peak ruck and circuit volume",
          notes: "Long ruck early in the week; the remaining days are controlled strength and circuit work.",
          days: [
            { day: "Mon", sessionRef: "pw-25-ruck-long", cue: "8 miles at 3-3.5 mph max with the load you carried cleanly." },
            { day: "Wed", sessionRef: "pw-22-max-strength-b", cue: "Deadlift and press at RPE 7-8; no grinding reps." },
            { day: "Fri", sessionRef: "pw-23-strength-endurance", cue: "Circuit quality; stop 1-2 reps before failure." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Recovery walk and foot check." }
          ]
        },
        {
          week: 4,
          period: "Peak 1 (Taper)",
          focus: "RCFA rehearsal and taper",
          notes: "Practice the full sequence once at controlled effort, then recover; confirm RCFA/RFT gates with the school.",
          days: [
            { day: "Mon", sessionRef: "pw-28-ranger-rcfa", cue: "Controlled full rehearsal: circuit sequence, then 4-mile run toward 32:00; scale if needed." },
            { day: "Wed", sessionRef: "pw-26-selection-test", cue: "Optional check: hand-release push-ups, pull-ups, and 2-mile; skip maxing if fatigued." },
            { day: "Fri", sessionRef: "pw-2-zone2-cardio", cue: "Easy conversational run or bike." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Easy mobility before testing." }
          ]
        }
      ]
    },
    {
      id: "prog-airborne-air-assault",
      name: "Airborne, Air Assault & Pathfinder Prep",
      goal: "Build the hang and pull-up endurance, 3-mile running pace, landing durability, and progressive foot-march capacity demanded by Airborne, Air Assault, and Pathfinder courses.",
      who: "Candidates preparing for Airborne, Air Assault, Pathfinder, or Pre-Ranger who have a base of running and rucking.",
      weekCount: 4,
      daysPerWeek: 4,
      components: ["aerobic-endurance", "muscular-endurance", "power", "mobility-stability"],
      equipment: "Pull-up bar, track or measured route, ruck, pool with qualified supervision, open gym/field",
      tags: ["School Prep", "Airborne", "Air Assault", "Pathfinder", "Ruck", "4 Weeks"],
      progression: "Weeks 1-2 build hang endurance, 3-mile pace, and base ruck volume; Week 3 adds a longer foot march; Week 4 sharpens with a taper and a supervised water confidence session.",
      scaling: "Use band-assisted hangs and pull-ups, run 1-2 miles, and start rucks at 15-25 lb; replace jumps with step-ups. Build ruck distance and load separately and allow 2-6 months to reach course loads.",
      safety: "Do not add load to jumps; land soft with knees over toes. Obstacle, rope, rappel, and water-survival training require qualified supervision and gear; never self-test CWSA. No ruck running; keep training pace at 3-4 mph or less. Prioritize foot care and pack fit, and confirm current school gates with the school and ATRRS.",
      schedule: [
        {
          week: 1,
          period: "Base",
          focus: "Hang endurance, 3-mile pace, and base ruck",
          notes: "Record hang and 3-mile results; keep every load light enough to finish with clean form.",
          days: [
            { day: "Mon", sessionRef: "pw-29-airborne-hang-run", cue: "Flexed-arm hangs and pull-ups first; 3-mile run at RPE 6-7." },
            { day: "Tue", sessionRef: "pw-24-ruck-base", cue: "Light load, 4 miles, 3.5 mph max." },
            { day: "Thu", sessionRef: "pw-23-strength-endurance", cue: "Steady bodyweight work; stop 1-2 reps before form breaks." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Easy walk, calf and hip mobility, foot check." }
          ]
        },
        {
          week: 2,
          period: "Base",
          focus: "Add strength and pulling volume",
          notes: "Keep the easy day truly easy; grip and shoulder recovery matter for hang endurance.",
          days: [
            { day: "Mon", sessionRef: "pw-21-max-strength-a", cue: "Squat, bench, and row at RPE 7-8." },
            { day: "Wed", sessionRef: "pw-29-airborne-hang-run", cue: "Add 1-2 hang seconds only if grip stays fresh." },
            { day: "Fri", sessionRef: "pw-2-zone2-cardio", cue: "Easy conversational run or bike." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Recovery walk and stretch." }
          ]
        },
        {
          week: 3,
          period: "Build",
          focus: "Long ruck and pull-up maintenance",
          notes: "Build toward Air Assault-style foot-march distance gradually; never start at course weight or distance.",
          days: [
            { day: "Mon", sessionRef: "pw-25-ruck-long", cue: "8 miles at 3-3.5 mph max with the load you have carried cleanly." },
            { day: "Wed", sessionRef: "pw-22-max-strength-b", cue: "Deadlift and press at RPE 7-8; carries steady." },
            { day: "Fri", sessionRef: "pw-29-airborne-hang-run", cue: "Pull-ups, hangs, and 3-mile run; keep jumps soft and low." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Foot check and easy mobility." }
          ]
        },
        {
          week: 4,
          period: "Peak 1 (Taper)",
          focus: "Sharpen and confirm water confidence",
          notes: "Course water events vary; this session is supervised technique practice, not a self-graded swim test.",
          days: [
            { day: "Mon", sessionRef: "pw-29-airborne-hang-run", cue: "Short quality hang/pull work and a 2-mile run." },
            { day: "Tue", sessionRef: "pw-32-water-confidence", cue: "Supervised instructor/lifeguard session; technique and calm breathing." },
            { day: "Thu", sessionRef: "pw-23-strength-endurance", cue: "Reduce rounds by one; crisp reps only." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Easy mobility and pack check before reporting." }
          ]
        }
      ]
    },
    {
      id: "prog-mountain-cold",
      name: "Mountain & Cold-Weather Course Prep",
      goal: "Develop loaded uphill and downhill hiking capacity, step-up strength, and cold/wet-weather foot and layering habits for mountain and northern warfare courses.",
      who: "Candidates preparing for Mountain Warfare School, Northern Warfare Training Center, or cold-weather field training who have a base of rucking.",
      weekCount: 4,
      daysPerWeek: 4,
      components: ["aerobic-endurance", "muscular-strength", "muscular-endurance", "mobility-stability"],
      equipment: "Ruck, boots, terrain or stairs/treadmill incline, barbell or dumbbells, cold/wet weather layers",
      tags: ["School Prep", "Mountain", "Northern Warfare", "Cold-Weather", "Ruck", "4 Weeks"],
      progression: "Weeks 1-2 build loaded hike time and step-up strength at light loads; Weeks 3-4 extend the hike and add a second strength day while changing only one variable (load, distance, grade, or terrain) at a time.",
      scaling: "Start with 2-3 km and 15-20 lb, use stairs or treadmill incline without a pack, and skip step-ups if knees flare. Do not start at course loads (45-65 lb rucksacks in mountain courses).",
      safety: "No ruck running; descend with short controlled steps and watch footing. Dress in layers, carry water and rain protection, and know cold-weather injury signs such as hypothermia and frostbite. Build load and distance over months, test boots and socks before travel, and follow profile guidance. Confirm current course requirements; no timed PT gate was verified for mountain or northern courses.",
      schedule: [
        {
          week: 1,
          period: "Base",
          focus: "Loaded hike base and step-up strength",
          notes: "Record hike time, load, and how your feet feel; start lighter than you think you need.",
          days: [
            { day: "Mon", sessionRef: "pw-23-strength-endurance", cue: "Step-ups, hand-release push-ups, and trunk work; controlled reps." },
            { day: "Tue", sessionRef: "pw-30-mountain-hike", cue: "5 km at RPE 6, 25-30 lb start, 3.5 mph max." },
            { day: "Thu", sessionRef: "pw-21-max-strength-a", cue: "Squat, bench, and row at RPE 7-8." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Easy walk, calf and hip mobility, foot check." }
          ]
        },
        {
          week: 2,
          period: "Base",
          focus: "Reinforce strength and load tolerance",
          notes: "Repeat the loaded hike and change only load OR grade, never both.",
          days: [
            { day: "Mon", sessionRef: "pw-22-max-strength-b", cue: "Deadlift, press, pull-ups, and carries at RPE 7-8." },
            { day: "Wed", sessionRef: "pw-30-mountain-hike", cue: "Repeat 5 km; change only load or grade, not both." },
            { day: "Fri", sessionRef: "pw-2-zone2-cardio", cue: "Easy aerobic flush, conversational." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Mobility and foot care." }
          ]
        },
        {
          week: 3,
          period: "Build",
          focus: "Extend time on feet",
          notes: "Weather can shorten a session; dress for wet/cold conditions and turn back early if needed.",
          days: [
            { day: "Mon", sessionRef: "pw-25-ruck-long", cue: "8 miles at 3-3.5 mph max with the load you carried cleanly." },
            { day: "Wed", sessionRef: "pw-21-max-strength-a", cue: "Quality strength; keep 2-3 reps in reserve." },
            { day: "Fri", sessionRef: "pw-23-strength-endurance", cue: "Steady circuit; stop before form breaks." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Recovery walk and stretch." }
          ]
        },
        {
          week: 4,
          period: "Build",
          focus: "Terrain rehearsal and taper",
          notes: "Pick a hillier or longer route and change only one variable from Week 3; check boots, layers, and feet.",
          days: [
            { day: "Mon", sessionRef: "pw-30-mountain-hike", cue: "Longer or hillier route, one variable changed from Week 3." },
            { day: "Wed", sessionRef: "pw-22-max-strength-b", cue: "Deadlift and press at RPE 7-8; carries steady." },
            { day: "Fri", sessionRef: "pw-2-zone2-cardio", cue: "Easy aerobic maintenance." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Foot and gear check before the block ends." }
          ]
        }
      ]
    },
    {
      id: "prog-jungle-hot-weather",
      name: "Jungle & Hot-Weather Course Prep",
      goal: "Build 5K running speed, water confidence, and trunk and hip durability for Jungle Operations Training Center and other hot-weather courses.",
      who: "Candidates preparing for JOTC or tropical/hot-weather training who are heat-acclimatizing under unit and medical guidance.",
      weekCount: 4,
      daysPerWeek: 4,
      components: ["aerobic-endurance", "muscular-endurance", "mobility-stability"],
      equipment: "Track or measured route, pull-up bar, pool with qualified supervision, ruck, shaded route or treadmill",
      tags: ["School Prep", "Jungle", "JOTC", "Heat", "Water Confidence", "4 Weeks"],
      progression: "Week 1 establishes a 5K baseline in cooler hours and introduces supervised water confidence; Weeks 2-3 add a second running day, a light ruck, and strength-endurance work; Week 4 tapers to a rehearsal 5K and supervised water session.",
      scaling: "Use run/walk 2-3 miles, shaded or indoor treadmill if heat is severe, and bike or rower for 30-35 min. Water confidence and rope/obstacle training require qualified instruction; never self-test CWSA or platform jumps.",
      safety: "Heat illness and foot care are real risks: hydrate, use electrolytes, wear breathable clothing, avoid midday heat while acclimating, and stop for dizziness, confusion, or chest pain. Never self-test CWSA, platform jumps, or swimming; use a qualified lifeguard/instructor and safety gear. Follow profile guidance and confirm current JOTC gates with the school and ATRRS.",
      schedule: [
        {
          week: 1,
          period: "Base",
          focus: "5K baseline and water confidence",
          notes: "Run in cooler hours and record the 5K time; the water session is instructor-led.",
          days: [
            { day: "Mon", sessionRef: "pw-31-jungle-5k", cue: "Run in cooler hours; record 5K time and average RPE." },
            { day: "Tue", sessionRef: "pw-32-water-confidence", cue: "Instructor/lifeguard supervised; calm breathing and technique." },
            { day: "Thu", sessionRef: "pw-23-strength-endurance", cue: "Controlled bodyweight circuit; stop 1-2 reps before failure." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Hydrate, easy walk, and foot care." }
          ]
        },
        {
          week: 2,
          period: "Base",
          focus: "Add ruck and running volume",
          notes: "Keep the light ruck early and slow; heat and load together are a bad combination to rush.",
          days: [
            { day: "Mon", sessionRef: "pw-24-ruck-base", cue: "Light load, 4 miles, early morning, 3.5 mph max." },
            { day: "Wed", sessionRef: "pw-31-jungle-5k", cue: "Repeat 5K; aim for even splits." },
            { day: "Fri", sessionRef: "pw-2-zone2-cardio", cue: "Easy conversational run or bike in shade." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Mobility and hydration check." }
          ]
        },
        {
          week: 3,
          period: "Build",
          focus: "Heat rehearsal and strength maintenance",
          notes: "Practice early-morning or shaded heat exposure only as your unit/medical guidance allows; do not stack hard days.",
          days: [
            { day: "Mon", sessionRef: "pw-29-airborne-hang-run", cue: "Hang/pull and 3-mile run; scale as needed." },
            { day: "Wed", sessionRef: "pw-25-ruck-long", cue: "6-8 miles at 3-3.5 mph max if the base is solid." },
            { day: "Fri", sessionRef: "pw-31-jungle-5k", cue: "Goal 5K under 40:00 on a measured course, heat-adjusted." },
            { day: "Sat", sessionRef: "pw-32-water-confidence", cue: "Supervised water session; practice tread and swim technique." }
          ]
        },
        {
          week: 4,
          period: "Peak 1 (Taper)",
          focus: "Taper and rehearse course demands",
          notes: "Keep the tune-up controlled and stop early if heat or form deteriorates; confirm JOTC gates with the school.",
          days: [
            { day: "Mon", sessionRef: "pw-31-jungle-5k", cue: "Tune-up 5K; stop if heat or form deteriorates." },
            { day: "Wed", sessionRef: "pw-23-strength-endurance", cue: "Reduce rounds by one; crisp reps only." },
            { day: "Fri", sessionRef: "pw-32-water-confidence", cue: "Supervised water confidence; no new jumps without an instructor." },
            { day: "Sat", sessionRef: "pw-6-ramp-recovery", cue: "Easy mobility, hydration, and foot check." }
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
