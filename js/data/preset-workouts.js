/* Complete structured versions of the built-in preset workouts.
 *
 * Every preset is a full session in the real Builder shape: preparation,
 * activity with sets/reps/duration/rest/machine (plus perside, superset and
 * effort where useful), and recovery. Notes carry Goal / How / Scaling /
 * Alternate / Safety so a Soldier can run the session without guesswork.
 *
 * Presets 21-32 add maximal-strength and Army school-preparation sessions
 * grounded in research/army-school-prep-references.md. They are planning
 * guidance, not official course standards; confirm gates with the school.
 *
 * IDs and recognizable names are kept stable; BR_PRESET_WORKOUTS_VERSION
 * lets app.js refresh seeded copies in place without touching custom
 * sessions, regiments, or tracker logs. See js/data/preset-programs.js
 * for the multi-week programs built from these sessions.
 */
window.BR_PRESET_WORKOUTS = [
  {
    "id": "pw-1-upper-strength",
    "tags": [
      "Upper Body",
      "Strength",
      "Gym",
      "Push-Pull"
    ],
    "name": "Workout 1 (Upper Body Strength)",
    "duration": 60,
    "focus": "muscular-strength",
    "rpe": 8,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: build balanced upper-body strength and shoulder health with paired push/pull work.\nHow: 5 min easy cardio + dynamic prep. Main lifts 3 working sets at RPE 7-8 (2-3 reps in reserve); alternate superset pairs A1/A2 and B1/B2 with the listed rest. Finish with arm and core accessories.\nScaling: use a load where every rep is clean and speed stays consistent; reduce to 2 sets if form breaks. Bodyweight or band rows are fine substitutes.\nAlternate: dumbbells or machines if a barbell rack is busy; swap bench press for push-ups or dumbbell bench.\nSafety: spot heavy bench sets, keep wrists stacked, stop for sharp shoulder pain. Review profile limits before starting.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw1-pre-1",
            "type": "exercise",
            "ref": "",
            "label": "Cardio Warmup",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw1-pre-2",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw1-pre-3",
            "type": "drill",
            "ref": "ssd",
            "label": "Shoulder Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw1-act-1",
            "type": "exercise",
            "ref": "s8-overhead-push-press",
            "label": "Barbell Overhead Press",
            "sets": "3",
            "reps": "8",
            "duration": "",
            "rest": "75s",
            "machine": "barbell",
            "superset": "A",
            "effort": "RPE 7-8"
          },
          {
            "id": "pw1-act-2",
            "type": "exercise",
            "ref": "m1-lat-pulldown",
            "label": "Lat Pulldown",
            "sets": "3",
            "reps": "10",
            "duration": "",
            "rest": "75s",
            "machine": "lat-pulldown",
            "superset": "A",
            "effort": "RPE 7"
          },
          {
            "id": "pw1-act-3",
            "type": "exercise",
            "ref": "s3-bench-press",
            "label": "Barbell Bench Press",
            "sets": "3",
            "reps": "8",
            "duration": "",
            "rest": "90s",
            "machine": "barbell",
            "superset": "B",
            "effort": "RPE 7-8"
          },
          {
            "id": "pw1-act-4",
            "type": "exercise",
            "ref": "atp-fw9-single-arm-bent-over-row",
            "label": "Single-Arm Dumbbell Row",
            "sets": "3",
            "reps": "10",
            "duration": "",
            "rest": "90s",
            "machine": "none",
            "superset": "B",
            "perside": true,
            "effort": "RPE 7-8"
          },
          {
            "id": "pw1-act-5",
            "type": "exercise",
            "ref": "c1-cable-face-pull",
            "label": "Cable Face Pull",
            "sets": "3",
            "reps": "12",
            "duration": "",
            "rest": "45s",
            "machine": "cable",
            "effort": "RPE 6-7"
          },
          {
            "id": "pw1-act-6",
            "type": "exercise",
            "ref": "c2-cable-triceps-pushdown",
            "label": "Cable Triceps Pushdown",
            "sets": "3",
            "reps": "12",
            "duration": "",
            "rest": "45s",
            "machine": "cable",
            "effort": "RPE 7"
          },
          {
            "id": "pw1-act-7",
            "type": "exercise",
            "ref": "m3-plank",
            "label": "Plank",
            "sets": "3",
            "reps": "",
            "duration": "45 sec",
            "rest": "45s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw1-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cooldown Cardio",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw1-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw1-rec-3",
            "type": "exercise",
            "ref": "r7-band-chest-stretch",
            "label": "Band Chest Stretch",
            "sets": "2",
            "reps": "",
            "duration": "30 sec",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw1-rec-4",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-2-zone2-cardio",
    "tags": [
      "Cardio",
      "Zone 2",
      "Run",
      "Aerobic"
    ],
    "name": "Workout 2 (Zone 2 Cardio Run)",
    "duration": 42,
    "focus": "aerobic-endurance",
    "rpe": 5,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: build aerobic base and recovery capacity at a conversational pace (Zone 2, about 60-70% HRmax / RPE 4-5).\nHow: easy dynamic prep, 30 min steady Zone 2 run, then a 5 min walk and recovery drills. You should be able to speak in short sentences the whole run.\nScaling: run/walk intervals (3 min run / 1 min walk) are a full session. Slow down before shortening the duration.\nAlternate: stationary bike, rower, or elliptical for 30-35 min at the same effort; treadmill or indoor track in bad weather.\nSafety: hydrate, use reflective gear or a well-lit route in low light, and stop if chest pain, dizziness, or unusual shortness of breath occurs.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw2-pre-1",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw2-pre-2",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw2-act-1",
            "type": "exercise",
            "ref": "a6-sustained-run",
            "label": "Zone 2 Run",
            "sets": "",
            "reps": "",
            "duration": "30 min",
            "rest": "",
            "machine": "none",
            "mode": "time",
            "effort": "RPE 4-5 / conversational"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw2-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cool-down Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw2-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw2-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-3-lower-strength",
    "tags": [
      "Lower Body",
      "Strength",
      "Gym",
      "Posterior Chain"
    ],
    "name": "Workout 3 (Lower Body Strength)",
    "duration": 60,
    "focus": "muscular-strength",
    "rpe": 8,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: build lower-body strength and posterior-chain resilience with a hinge, a squat, and single-leg work.\nHow: 5 min cardio + dynamic prep. Deadlift 3x5 at RPE 7-8 with full rest; squat 3x8; then single-leg and accessory supersets. Add 5-10 lbs from last week when all reps are clean.\nScaling: goblet or bodyweight squats and light Romanian deadlifts scale the session down. Reduce load rather than cutting range of motion.\nAlternate: leg press or front squat for back squat; leg curl machine or suspension hamstring curl for the accessory pair.\nSafety: keep a neutral spine, brace before each deadlift, and use collars. Do not deadlift through back pain or on a failed profile lift.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw3-pre-1",
            "type": "exercise",
            "ref": "",
            "label": "Cardio Warmup",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw3-pre-2",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw3-pre-3",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw3-act-1",
            "type": "exercise",
            "ref": "s1-deadlift",
            "label": "Barbell Deadlift",
            "sets": "3",
            "reps": "5",
            "duration": "",
            "rest": "2 min",
            "machine": "barbell",
            "effort": "RPE 7-8, 2-3 RIR"
          },
          {
            "id": "pw3-act-2",
            "type": "exercise",
            "ref": "s2-squat",
            "label": "Back Squat",
            "sets": "3",
            "reps": "8",
            "duration": "",
            "rest": "90s",
            "machine": "barbell",
            "effort": "RPE 7-8"
          },
          {
            "id": "pw3-act-3",
            "type": "exercise",
            "ref": "s6-straight-leg-deadlift",
            "label": "Single-Leg RDL",
            "sets": "3",
            "reps": "8",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "perside": true,
            "effort": "RPE 7"
          },
          {
            "id": "pw3-act-4",
            "type": "exercise",
            "ref": "m3-leg-press",
            "label": "Leg Press",
            "sets": "3",
            "reps": "10",
            "duration": "",
            "rest": "60s",
            "machine": "leg-press",
            "superset": "A",
            "effort": "RPE 7-8"
          },
          {
            "id": "pw3-act-5",
            "type": "exercise",
            "ref": "m5-seated-leg-curl",
            "label": "Leg Curl",
            "sets": "3",
            "reps": "12",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "superset": "A",
            "effort": "RPE 7"
          },
          {
            "id": "pw3-act-6",
            "type": "exercise",
            "ref": "p5-kettlebell-swing",
            "label": "Kettlebell Swing",
            "sets": "3",
            "reps": "15",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "effort": "RPE 7"
          },
          {
            "id": "pw3-act-7",
            "type": "exercise",
            "ref": "m3-plank",
            "label": "Plank",
            "sets": "3",
            "reps": "",
            "duration": "45 sec",
            "rest": "45s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw3-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cooldown Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw3-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw3-rec-3",
            "type": "exercise",
            "ref": "r5-band-hamstring-stretch",
            "label": "Band Hamstring Stretch",
            "sets": "2",
            "reps": "",
            "duration": "30 sec",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw3-rec-4",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-4-400m-sprints",
    "tags": [
      "Sprint",
      "Track",
      "Anaerobic",
      "Run"
    ],
    "name": "Workout 4 (400m Track Sprints)",
    "duration": 35,
    "focus": "anaerobic-endurance",
    "rpe": 9,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: build anaerobic capacity and repeat-sprint tolerance with 6 x 400m at controlled race effort.\nHow: 8 min dynamic warmup + running drills, then 6 x 400m at RPE 8-9 with a 2-3 min walk recovery. Aim for even splits, not an all-out first lap.\nScaling: start with 3-4 reps or 300m repeats and add one rep each week. If splits fall off sharply, stop the set.\nAlternate: profile/weather option is 6 rounds of 90 sec hard on an ETM (rower, bike, elliptical) with 90 sec easy recovery.\nSafety: sprint only on a clear track with proper footwear; warm up fully and walk the cooldown to lower heart rate gradually.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw4-pre-1",
            "type": "exercise",
            "ref": "mb1-bend-and-reach",
            "label": "Dynamic Warmup",
            "sets": "1",
            "reps": "10",
            "duration": "",
            "rest": "",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw4-pre-2",
            "type": "drill",
            "ref": "running-drill-1-7",
            "label": "Running Drills 1-7",
            "sets": "",
            "reps": "",
            "duration": "per drill",
            "rest": ""
          },
          {
            "id": "pw4-pre-3",
            "type": "exercise",
            "ref": "mb2-rear-lunge",
            "label": "Walking Lunge Warmup",
            "sets": "1",
            "reps": "8",
            "duration": "",
            "rest": "",
            "machine": "none",
            "perside": true,
            "bodyweight": true
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw4-act-1",
            "type": "exercise",
            "ref": "n7-sprint-intervals",
            "label": "400m Track Sprints",
            "sets": "6",
            "reps": "",
            "duration": "400m",
            "rest": "2-3 min walk",
            "machine": "none",
            "effort": "RPE 8-9; even splits"
          },
          {
            "id": "pw4-act-2",
            "type": "exercise",
            "ref": "m3-plank",
            "label": "Plank",
            "sets": "3",
            "reps": "",
            "duration": "45 sec",
            "rest": "45s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw4-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Recovery Walk / Easy Jog",
            "sets": "",
            "reps": "",
            "duration": "8 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw4-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw4-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-5-zone2-core",
    "tags": [
      "Cardio",
      "Core",
      "Run",
      "Aerobic"
    ],
    "name": "Workout 5 (Zone 2 Run & Core)",
    "duration": 55,
    "focus": "aerobic-endurance",
    "rpe": 5,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: build aerobic base while strengthening trunk endurance and hip control.\nHow: 5 min easy warmup + core activation prep, 30 min Zone 2 run, then a 12-15 min core circuit with 45 sec rest between exercises.\nScaling: cut the run to 2 x 15 min with a 2 min walk break; use knee push-ups or a shorter plank hold if needed.\nAlternate: rower, bike, or elliptical for 30 min at Zone 2; swap the run for a brisk walk if recovering.\nSafety: keep the core braced and avoid holding your breath; stop core work if low-back pain increases.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw5-pre-1",
            "type": "exercise",
            "ref": "",
            "label": "Easy Cardio Warmup",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw5-pre-2",
            "type": "drill",
            "ref": "4c",
            "label": "Four for the Core",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw5-pre-3",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw5-act-1",
            "type": "exercise",
            "ref": "a6-sustained-run",
            "label": "Zone 2 Run",
            "sets": "",
            "reps": "",
            "duration": "30 min",
            "rest": "",
            "machine": "none",
            "mode": "time",
            "effort": "RPE 4-5 / conversational"
          },
          {
            "id": "pw5-act-2",
            "type": "exercise",
            "ref": "m3-plank",
            "label": "Plank",
            "sets": "3",
            "reps": "",
            "duration": "45 sec",
            "rest": "45s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true
          },
          {
            "id": "pw5-act-3",
            "type": "exercise",
            "ref": "m4-v-up",
            "label": "V-Up",
            "sets": "3",
            "reps": "10",
            "duration": "",
            "rest": "45s",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw5-act-4",
            "type": "exercise",
            "ref": "m5-mountain-climber",
            "label": "Mountain Climber",
            "sets": "3",
            "reps": "",
            "duration": "30 sec",
            "rest": "45s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true
          },
          {
            "id": "pw5-act-5",
            "type": "exercise",
            "ref": "atp-cd2-supine-bicycle",
            "label": "Supine Bicycle",
            "sets": "3",
            "reps": "12",
            "duration": "",
            "rest": "45s",
            "machine": "none",
            "perside": true,
            "bodyweight": true
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw5-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cool-down Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw5-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw5-rec-3",
            "type": "exercise",
            "ref": "y2-childs-pose",
            "label": "Child's Pose",
            "sets": "2",
            "reps": "",
            "duration": "30 sec",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw5-rec-4",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-6-ramp-recovery",
    "tags": [
      "Warmup",
      "Recovery",
      "Mobility",
      "Active Recovery"
    ],
    "name": "Workout 6 (RAMP Warmup & Recovery Standard)",
    "duration": 25,
    "focus": "mobility-stability",
    "rpe": 3,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: active recovery and movement quality day — restore range of motion, lower heart rate, and prep for the next hard session.\nHow: use the RAMP sequence — Raise (5 min easy jog), Activate/Mobilize (10 min dynamic drills), Potentiate (3 short shuttle runs), then Recover (walk + static stretches, 10 min minimum).\nScaling: keep everything at RPE 2-4. Walk instead of jog and skip the shuttle if sore or on a recovery day.\nAlternate: indoor bike or rower for the Raise block; use a mat and band for mobility in a small space.\nSafety: static stretches should feel mild, never sharp. Hold 20-30 sec and breathe normally.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw6-pre-1",
            "type": "exercise",
            "ref": "a6-sustained-run",
            "label": "Raise: Easy Jog",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time",
            "effort": "RPE 2-3"
          },
          {
            "id": "pw6-pre-2",
            "type": "exercise",
            "ref": "mb2-rear-lunge",
            "label": "Activate / Mobilize: Lunges, Heel Scoops, High Knees, Butt Kicks",
            "sets": "",
            "reps": "10 each",
            "duration": "",
            "rest": "",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw6-pre-3",
            "type": "exercise",
            "ref": "mb4-windmill",
            "label": "Windmill",
            "sets": "",
            "reps": "8 each",
            "duration": "",
            "rest": "",
            "machine": "none",
            "perside": true,
            "bodyweight": true
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw6-act-1",
            "type": "exercise",
            "ref": "n4-shuttle-sprint",
            "label": "Potentiate: Shuttle Runs",
            "sets": "3",
            "reps": "",
            "duration": "20m shuttle",
            "rest": "45s walk",
            "machine": "none",
            "effort": "RPE 5-6; crisp, not max"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw6-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw6-rec-2",
            "type": "exercise",
            "ref": "mb8-recovery-drill-stretches",
            "label": "Static Stretch Circuit",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw6-rec-3",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw6-rec-4",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-7-lower-emphasis",
    "tags": [
      "Lower Body",
      "Strength",
      "Gym",
      "Hypertrophy"
    ],
    "name": "Workout 7 (Lower Body Emphasis)",
    "duration": 45,
    "focus": "muscular-strength",
    "rpe": 8,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: lower-body strength and hypertrophy with extra quad, hamstring, and calf volume.\nHow: back squat 4x6, deadlift 3x5, then rear lunges, leg curls, and calf raises. Rest 2 min on the heavy lifts and 45-60s on accessories.\nScaling: 3 sets instead of 4 on squats; bodyweight lunges and light dumbbell deadlifts are fine. Keep 2 reps in reserve.\nAlternate: leg press or goblet squat for back squat; leg extension or suspension squat for quad volume.\nSafety: knees track over toes, heels stay down, and the spine stays neutral on deadlifts. Skip calf work on a foot or Achilles profile.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw7-pre-1",
            "type": "exercise",
            "ref": "",
            "label": "Cardio Warmup",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw7-pre-2",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw7-pre-3",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw7-act-1",
            "type": "exercise",
            "ref": "s2-squat",
            "label": "Back Squats",
            "sets": "4",
            "reps": "6",
            "duration": "",
            "rest": "2 min",
            "machine": "barbell",
            "effort": "RPE 7-8, 2-3 RIR"
          },
          {
            "id": "pw7-act-2",
            "type": "exercise",
            "ref": "s1-deadlift",
            "label": "Deadlifts",
            "sets": "3",
            "reps": "5",
            "duration": "",
            "rest": "2 min",
            "machine": "barbell",
            "effort": "RPE 7-8"
          },
          {
            "id": "pw7-act-3",
            "type": "exercise",
            "ref": "mb2-rear-lunge",
            "label": "Dumbbell Rear Lunges",
            "sets": "3",
            "reps": "10",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "perside": true,
            "effort": "RPE 7"
          },
          {
            "id": "pw7-act-4",
            "type": "exercise",
            "ref": "m5-seated-leg-curl",
            "label": "Seated Leg Curls",
            "sets": "3",
            "reps": "12",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "effort": "RPE 7"
          },
          {
            "id": "pw7-act-5",
            "type": "exercise",
            "ref": "atp-fw7-heel-raise",
            "label": "Standing Calf Raises",
            "sets": "3",
            "reps": "15",
            "duration": "",
            "rest": "45s",
            "machine": "none",
            "effort": "RPE 7; full stretch at bottom"
          },
          {
            "id": "pw7-act-6",
            "type": "exercise",
            "ref": "m3-plank",
            "label": "Plank",
            "sets": "2",
            "reps": "",
            "duration": "45 sec",
            "rest": "45s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw7-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cooldown Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw7-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw7-rec-3",
            "type": "exercise",
            "ref": "r5-band-hamstring-stretch",
            "label": "Band Hamstring Stretch",
            "sets": "2",
            "reps": "",
            "duration": "30 sec",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw7-rec-4",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-8-agr-rock-road",
    "tags": [
      "Run",
      "Cardio",
      "Road",
      "AGR"
    ],
    "name": "Workout 8 (AGR Rock Road Route)",
    "duration": 35,
    "focus": "aerobic-endurance",
    "rpe": 6,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: aerobic endurance on a measured 3-mile route at ability-group effort.\nHow: prep drill and running drills, then hold a steady RPE 5-6 for the full 3 miles on the Rock Road / Graveyard route. Finish with a 5 min walk and recovery drills.\nScaling: run 2 miles or use a run/walk pattern if returning to running; keep effort conversational.\nAlternate: treadmill, indoor track, or 35-40 min on a stationary bike/rower when roads are unsafe or weather is severe.\nSafety: run facing traffic if no sidewalk, wear reflective gear in low light, and hydrate in heat. Report any route hazards to the group leader.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw8-pre-1",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw8-pre-2",
            "type": "drill",
            "ref": "running-drill-1-7",
            "label": "Running Drills 1-7",
            "sets": "",
            "reps": "",
            "duration": "per drill",
            "rest": ""
          },
          {
            "id": "pw8-pre-3",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw8-act-1",
            "type": "exercise",
            "ref": "a2-ability-group-run",
            "label": "3-Mile Run (Rock Road / Graveyard Route)",
            "sets": "",
            "reps": "",
            "duration": "3 miles",
            "rest": "",
            "machine": "none",
            "effort": "RPE 5-6"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw8-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cool-down Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw8-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw8-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-9-200m-8",
    "tags": [
      "Sprint",
      "Track",
      "Anaerobic",
      "Run"
    ],
    "name": "Workout 9 (Track 200m Sprints - 8 Sets)",
    "duration": 30,
    "focus": "anaerobic-endurance",
    "rpe": 9,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: speed-endurance and repeatability with 8 x 200m at consistent splits.\nHow: full dynamic warmup and running drills, then 8 x 200m at RPE 8-9 with 2 min walk/jog recovery between reps. Pair each rep with a target time you can repeat.\nScaling: start with 4-6 reps and build by one rep each week. Stop the session when sprint times slow by more than about 3 seconds.\nAlternate: 8 x 45 sec hard on a bike or rower with 90 sec easy recovery if the track is unavailable.\nSafety: proper warmup and footwear are required; no sprinting on slippery or damaged surfaces.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw9-pre-1",
            "type": "exercise",
            "ref": "mb1-bend-and-reach",
            "label": "Dynamic Warmup",
            "sets": "1",
            "reps": "10",
            "duration": "",
            "rest": "",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw9-pre-2",
            "type": "drill",
            "ref": "running-drill-1-7",
            "label": "Running Drills 1-7",
            "sets": "",
            "reps": "",
            "duration": "per drill",
            "rest": ""
          },
          {
            "id": "pw9-pre-3",
            "type": "exercise",
            "ref": "mb2-rear-lunge",
            "label": "Walking Lunge Warmup",
            "sets": "1",
            "reps": "8",
            "duration": "",
            "rest": "",
            "machine": "none",
            "perside": true,
            "bodyweight": true
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw9-act-1",
            "type": "exercise",
            "ref": "n7-sprint-intervals",
            "label": "200m Sprints",
            "sets": "8",
            "reps": "",
            "duration": "200m",
            "rest": "2 min walk/jog",
            "machine": "none",
            "effort": "RPE 8-9; consistent splits"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw9-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Recovery Walk / Easy Jog",
            "sets": "",
            "reps": "",
            "duration": "8 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw9-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw9-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-10-200m-10",
    "tags": [
      "Sprint",
      "Track",
      "Anaerobic",
      "Run"
    ],
    "name": "Workout 10 (Track 200m Sprints - 10 Sets)",
    "duration": 35,
    "focus": "anaerobic-endurance",
    "rpe": 9,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: advanced repeat-sprint capacity with 10 x 200m at controlled speed.\nHow: full dynamic warmup, then 10 x 200m at RPE 8-9 with rest about 2x each sprint time (walk/jog). Focus on relaxed form and consistent splits.\nScaling: this is a progression session — do 6-8 reps in the first weeks and only reach 10 when recovery and splits hold. Cut the session if RPE exceeds 9 early.\nAlternate: 10 x 45 sec hard / 90 sec easy on rower or bike; treadmill 200m repeats with equal rest.\nSafety: hydrate, sprint in lanes, and cool down until heart rate is near normal. Do not stack this with another hard leg day.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw10-pre-1",
            "type": "exercise",
            "ref": "mb1-bend-and-reach",
            "label": "Dynamic Warmup",
            "sets": "1",
            "reps": "10",
            "duration": "",
            "rest": "",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw10-pre-2",
            "type": "drill",
            "ref": "running-drill-1-7",
            "label": "Running Drills 1-7",
            "sets": "",
            "reps": "",
            "duration": "per drill",
            "rest": ""
          },
          {
            "id": "pw10-pre-3",
            "type": "exercise",
            "ref": "mb2-rear-lunge",
            "label": "Walking Lunge Warmup",
            "sets": "1",
            "reps": "8",
            "duration": "",
            "rest": "",
            "machine": "none",
            "perside": true,
            "bodyweight": true
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw10-act-1",
            "type": "exercise",
            "ref": "n7-sprint-intervals",
            "label": "200m Sprints",
            "sets": "10",
            "reps": "",
            "duration": "200m",
            "rest": "2x sprint time",
            "machine": "none",
            "effort": "RPE 8-9; relaxed speed"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw10-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Recovery Walk / Easy Jog",
            "sets": "",
            "reps": "",
            "duration": "8 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw10-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw10-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-11-3060",
    "tags": [
      "Sprint",
      "Track",
      "Interval",
      "Anaerobic"
    ],
    "name": "Workout 11 (Track 30/60 Intervals)",
    "duration": 30,
    "focus": "anaerobic-endurance",
    "rpe": 8,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: speed-endurance and aerobic recovery using 30 sec hard / 60 sec easy intervals.\nHow: 8-10 rounds of 30 sec hard run (RPE 8) alternating with 60 sec easy walk/jog. Start after a complete dynamic warmup and finish with an easy walk.\nScaling: begin with 6 rounds; shorten to 20 sec hard / 90 sec easy if needed. Keep the easy minute truly easy.\nAlternate: gym option — 30 sec hard / 60 sec easy on a bike, rower, or treadmill for the same number of rounds.\nSafety: keep efforts controlled and stop if breathing does not recover during the easy minute or if you feel lightheaded.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw11-pre-1",
            "type": "exercise",
            "ref": "mb1-bend-and-reach",
            "label": "Dynamic Warmup",
            "sets": "1",
            "reps": "10",
            "duration": "",
            "rest": "",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw11-pre-2",
            "type": "drill",
            "ref": "running-drill-1-7",
            "label": "Running Drills 1-7",
            "sets": "",
            "reps": "",
            "duration": "per drill",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw11-act-1",
            "type": "exercise",
            "ref": "n1-30-60s",
            "label": "30/60 Interval Sprints",
            "sets": "10",
            "reps": "",
            "duration": "30s hard / 60s easy",
            "rest": "60s easy jog/walk",
            "machine": "none",
            "effort": "RPE 8 hard; easy fully recovers"
          },
          {
            "id": "pw11-act-2",
            "type": "exercise",
            "ref": "m3-plank",
            "label": "Plank",
            "sets": "2",
            "reps": "",
            "duration": "45 sec",
            "rest": "45s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw11-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Recovery Walk",
            "sets": "",
            "reps": "",
            "duration": "6 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw11-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw11-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-12-hill-sprints",
    "tags": [
      "Sprint",
      "Hill",
      "Power",
      "Anaerobic"
    ],
    "name": "Workout 12 (Hill Sprints)",
    "duration": 30,
    "focus": "anaerobic-endurance",
    "rpe": 9,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: hill power, acceleration, and anaerobic capacity.\nHow: dynamic warmup with skips and lunges, then 8 x 60-80m hill sprints at RPE 8-9. Walk down slowly for recovery and reset posture before the next rep.\nScaling: start with 4-6 reps or a shorter hill; reduce to 4 if legs are heavy from the previous day. Focus on drive, not max speed.\nAlternate: stadium stairs, treadmill incline intervals (30 sec hard / 90 sec easy), or bike sprints in the gym.\nSafety: inspect the hill for footing and traffic, walk down (never sprint downhill), and stop for shin or Achilles pain.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw12-pre-1",
            "type": "exercise",
            "ref": "mb1-bend-and-reach",
            "label": "Dynamic Warmup",
            "sets": "1",
            "reps": "10",
            "duration": "",
            "rest": "",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw12-pre-2",
            "type": "exercise",
            "ref": "atp-mmd2-power-skip",
            "label": "Power Skip",
            "sets": "2",
            "reps": "20m",
            "duration": "",
            "rest": "",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw12-pre-3",
            "type": "exercise",
            "ref": "mb2-rear-lunge",
            "label": "Walking Lunge Warmup",
            "sets": "1",
            "reps": "8",
            "duration": "",
            "rest": "",
            "machine": "none",
            "perside": true,
            "bodyweight": true
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw12-act-1",
            "type": "exercise",
            "ref": "n5-hill-repeats",
            "label": "Hill Sprints",
            "sets": "8",
            "reps": "",
            "duration": "60-80m hill",
            "rest": "walk down + 60s",
            "machine": "none",
            "effort": "RPE 8-9; strong drive"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw12-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Recovery Walk",
            "sets": "",
            "reps": "",
            "duration": "8 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw12-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw12-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-13-etm-anaerobic",
    "tags": [
      "Cardio",
      "ETM",
      "Anaerobic",
      "Low-Impact"
    ],
    "name": "Workout 13 (ETM Anaerobic Interval Protocol)",
    "duration": 35,
    "focus": "anaerobic-endurance",
    "rpe": 8,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: low-impact anaerobic intervals on an endurance training machine (rower, bike, or elliptical).\nHow: 5 min easy machine warmup, then 6 rounds of 90 sec hard / 3 min easy. Hold a repeatable hard pace; heavy breathing is expected, nausea is not.\nScaling: start with 3-4 rounds and add one each week. Reduce the work interval to 60 sec rather than sacrificing form or pace.\nAlternate: swap machines (rower, bike, elliptical) between sessions; a treadmill incline walk or fast jog works for running profiles cleared for it.\nSafety: set damper/resistance before starting, keep feet secure, and stop for chest pain, dizziness, or difficulty breathing.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw13-pre-1",
            "type": "exercise",
            "ref": "a7-etm-session",
            "label": "ETM Easy Warmup",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "erg-rower",
            "mode": "time",
            "effort": "RPE 3-4"
          },
          {
            "id": "pw13-pre-2",
            "type": "exercise",
            "ref": "mb1-bend-and-reach",
            "label": "Dynamic Stretching",
            "sets": "",
            "reps": "8",
            "duration": "",
            "rest": "",
            "machine": "none",
            "bodyweight": true
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw13-act-1",
            "type": "exercise",
            "ref": "a7-etm-session",
            "label": "ETM Anaerobic Intervals",
            "sets": "6",
            "reps": "",
            "duration": "90 sec hard / 3 min easy",
            "rest": "3 min easy",
            "machine": "erg-rower",
            "effort": "RPE 8 hard; controlled pace"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw13-rec-1",
            "type": "exercise",
            "ref": "a7-etm-session",
            "label": "ETM Easy Cooldown",
            "sets": "",
            "reps": "",
            "duration": "8 min",
            "rest": "",
            "machine": "erg-rower",
            "mode": "time",
            "effort": "RPE 2-3"
          },
          {
            "id": "pw13-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw13-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-14-treadmill-pace",
    "tags": [
      "Treadmill",
      "Cardio",
      "Pace",
      "Run"
    ],
    "name": "Workout 14 (Treadmill Pace Conditioning)",
    "duration": 45,
    "focus": "aerobic-endurance",
    "rpe": 7,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: condition pace discipline at the target 2-mile passing speed so race effort feels familiar.\nHow: 5 min easy warmup, 35 min at target pace (roughly 3-3.5 miles; RPE 6-7), then 5 min easy cooldown. Keep hands off the rails and let the belt set cadence.\nScaling: start at 20-25 min and add 5 min each week. If you cannot speak a short sentence, slow the belt slightly.\nAlternate: same pace/time outdoors on a measured route or 45 min on a stationary bike if the treadmill is unavailable.\nSafety: clip the emergency stop, stay hydrated, and step off if you feel dizzy or have chest discomfort. Walk 2-3 min before resuming.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw14-pre-1",
            "type": "exercise",
            "ref": "a6-sustained-run",
            "label": "Easy Warmup",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "treadmill",
            "mode": "time",
            "effort": "RPE 3"
          },
          {
            "id": "pw14-pre-2",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw14-act-1",
            "type": "exercise",
            "ref": "a6-sustained-run",
            "label": "Pace Run (3-3.5 miles in 35 min)",
            "sets": "",
            "reps": "",
            "duration": "35 min",
            "rest": "",
            "machine": "treadmill",
            "mode": "time",
            "effort": "RPE 6-7; target passing pace"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw14-rec-1",
            "type": "exercise",
            "ref": "a6-sustained-run",
            "label": "Easy Cooldown Jog / Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "treadmill",
            "mode": "time",
            "effort": "RPE 2-3"
          },
          {
            "id": "pw14-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw14-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-15-prep-2mile",
    "tags": [
      "Prep",
      "Run",
      "AFT",
      "2-Mile"
    ],
    "name": "Workout 15 (Prep Drills & 2-Mile Run)",
    "duration": 40,
    "focus": "aerobic-endurance",
    "rpe": 7,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: rehearse the AFT 2-mile run under test-like conditions after the standard prep drills.\nHow: Preparation Drill, MMD1, and MMD2 as a complete warmup, then run 2 miles at goal test pace (RPE 7). Record your time; aim for even or slightly negative splits.\nScaling: run 1.5 miles or 3 x 800m with 2 min rest if building back up. Never skip the warmup to save energy for the clock.\nAlternate: treadmill 2-mile timer or measured road loop; use a 3-mile easy run if this is not a test week.\nSafety: test only when rested and healthy, hydrate, and avoid running in extreme heat or unsafe road conditions.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw15-pre-1",
            "type": "drill",
            "ref": "pd",
            "label": "Army Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw15-pre-2",
            "type": "drill",
            "ref": "mmd1",
            "label": "MMD 1 (Movement Control Drills)",
            "sets": "",
            "reps": "",
            "duration": "per drill",
            "rest": ""
          },
          {
            "id": "pw15-pre-3",
            "type": "drill",
            "ref": "mmd2",
            "label": "MMD 2 (Movement Control Drills)",
            "sets": "",
            "reps": "",
            "duration": "per drill",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw15-act-1",
            "type": "exercise",
            "ref": "a5-2-mile-run",
            "label": "2-Mile Run",
            "sets": "",
            "reps": "",
            "duration": "2 miles",
            "rest": "",
            "machine": "none",
            "effort": "RPE 7; goal AFT pace"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw15-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cool-down Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw15-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw15-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-16-cold-weather",
    "tags": [
      "Run",
      "Cardio",
      "Cold-Weather",
      "Acclimation"
    ],
    "name": "Workout 16 (Outdoor Cold-Weather Acclimation Run)",
    "duration": 35,
    "focus": "aerobic-endurance",
    "rpe": 5,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: maintain aerobic base while acclimating to cold-weather outdoor running safely.\nHow: lengthen the dynamic warmup, then 25 min easy RPE 5-6 on the parade field or a clear loop. Finish with an indoor walk and mobility.\nScaling: reduce to 15-20 min or run/walk intervals; cut the session if wind chill is severe or surfaces are icy.\nAlternate: gym option — 25-30 min low-impact machine cardio (treadmill, bike, rower) when routes are iced or weather is unsafe.\nSafety: layer clothing, cover hands/ears, and follow TB MED 507/508 cold-weather guidance. Check footing for ice and never run alone in low visibility.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw16-pre-1",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw16-pre-2",
            "type": "exercise",
            "ref": "mb1-bend-and-reach",
            "label": "Dynamic Warmup",
            "sets": "1",
            "reps": "10",
            "duration": "",
            "rest": "",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw16-pre-3",
            "type": "exercise",
            "ref": "mb2-rear-lunge",
            "label": "Walking Lunge Warmup",
            "sets": "1",
            "reps": "8",
            "duration": "",
            "rest": "",
            "machine": "none",
            "perside": true,
            "bodyweight": true
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw16-act-1",
            "type": "exercise",
            "ref": "a1-unit-formation-run",
            "label": "Outdoor Acclimation Run (Parade Field)",
            "sets": "",
            "reps": "",
            "duration": "25 min",
            "rest": "",
            "machine": "none",
            "mode": "time",
            "effort": "RPE 5-6"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw16-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Indoor Cool-down Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw16-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw16-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-17-gym-strength",
    "tags": [
      "Strength",
      "Gym",
      "Free Weights",
      "Full Body"
    ],
    "name": "Workout 17 (Gaffney Gym Free Weights / Strength)",
    "duration": 50,
    "focus": "muscular-strength",
    "rpe": 8,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: full-body strength and movement quality with free weights, built around hinges, squats, presses, and pulls.\nHow: 5 min cardio + dynamic prep. Deadlift 3x5, back squat 3x8, bench press 3x8, pull-ups 3 sets. Finish with a row/triceps superset and plank.\nScaling: use rack-assisted squats, band-assisted pull-ups, or lighter dumbbells; 2 sets per movement is still productive. Increase weight 5-10 lbs only when all reps are clean.\nAlternate: swap back squat for leg press and bench press for dumbbell bench; bodyweight rows replace pull-ups if needed.\nSafety: lift with a spotter for heavy bench, use collars, and keep neutral spine throughout. Stop for joint pain or dizziness.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw17-pre-1",
            "type": "exercise",
            "ref": "",
            "label": "Cardio Warmup",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw17-pre-2",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw17-pre-3",
            "type": "drill",
            "ref": "ssd",
            "label": "Shoulder Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw17-act-1",
            "type": "exercise",
            "ref": "s1-deadlift",
            "label": "Heavy Deadlifts",
            "sets": "3",
            "reps": "5",
            "duration": "",
            "rest": "2 min",
            "machine": "barbell",
            "effort": "RPE 7-8, 2-3 RIR"
          },
          {
            "id": "pw17-act-2",
            "type": "exercise",
            "ref": "s2-squat",
            "label": "Back Squats",
            "sets": "3",
            "reps": "8",
            "duration": "",
            "rest": "90s",
            "machine": "barbell",
            "effort": "RPE 7-8"
          },
          {
            "id": "pw17-act-3",
            "type": "exercise",
            "ref": "s3-bench-press",
            "label": "Bench Press",
            "sets": "3",
            "reps": "8",
            "duration": "",
            "rest": "90s",
            "machine": "barbell",
            "effort": "RPE 7-8"
          },
          {
            "id": "pw17-act-4",
            "type": "exercise",
            "ref": "s4-pull-up",
            "label": "Pull-Ups",
            "sets": "3",
            "reps": "6-10",
            "duration": "",
            "rest": "90s",
            "machine": "none",
            "bodyweight": true,
            "effort": "RPE 8; 1-2 RIR"
          },
          {
            "id": "pw17-act-5",
            "type": "exercise",
            "ref": "atp-fw9-single-arm-bent-over-row",
            "label": "Single-Arm Dumbbell Row",
            "sets": "3",
            "reps": "10",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "perside": true,
            "superset": "A",
            "effort": "RPE 7"
          },
          {
            "id": "pw17-act-6",
            "type": "exercise",
            "ref": "atp-fw15-overhead-triceps-extension",
            "label": "Dumbbell Overhead Triceps Extension",
            "sets": "3",
            "reps": "12",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "superset": "A",
            "effort": "RPE 7"
          },
          {
            "id": "pw17-act-7",
            "type": "exercise",
            "ref": "m3-plank",
            "label": "Plank",
            "sets": "2",
            "reps": "",
            "duration": "45 sec",
            "rest": "45s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw17-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cooldown Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw17-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw17-rec-3",
            "type": "exercise",
            "ref": "r7-band-chest-stretch",
            "label": "Band Chest Stretch",
            "sets": "2",
            "reps": "",
            "duration": "30 sec",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw17-rec-4",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-18-pretest-stretch",
    "tags": [
      "Mobility",
      "Recovery",
      "Warmup",
      "AFT"
    ],
    "name": "Workout 18 (Pre-Test Dynamic Stretch Routine)",
    "duration": 20,
    "focus": "mobility-stability",
    "rpe": 2,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: prime joints and muscles before AFT testing without creating fatigue or reducing power.\nHow: 3 min easy walk, then a head-to-toe dynamic flow — leg swings, torso twists, ankle circles, hip openers, and band pull-aparts. Move smoothly through full range, 8-10 reps each.\nScaling: cut each movement to 5 reps; hold a wall or rail for balance. Do not add load or hold long static stretches before the test.\nAlternate: prep drill or MMD1 as the warmup if you prefer a doctrine standard; perform indoors in cold weather.\nSafety: no bouncing or forcing range of motion; stop if any movement causes sharp pain.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw18-pre-1",
            "type": "exercise",
            "ref": "a6-sustained-run",
            "label": "Light Walk",
            "sets": "",
            "reps": "",
            "duration": "3 min",
            "rest": "",
            "machine": "none",
            "mode": "time",
            "effort": "RPE 2"
          },
          {
            "id": "pw18-pre-2",
            "type": "drill",
            "ref": "ssd",
            "label": "Shoulder Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw18-act-1",
            "type": "exercise",
            "ref": "mb2-rear-lunge",
            "label": "Leg Swings / Knee-to-Chest Pulls",
            "sets": "2",
            "reps": "10 each",
            "duration": "",
            "rest": "15s",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw18-act-2",
            "type": "exercise",
            "ref": "mb4-windmill",
            "label": "Torso Twists / Windmills",
            "sets": "2",
            "reps": "10",
            "duration": "",
            "rest": "15s",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw18-act-3",
            "type": "exercise",
            "ref": "mb7-hip-stability-drill",
            "label": "Ankle Circles & Hip Openers",
            "sets": "2",
            "reps": "10 each",
            "duration": "",
            "rest": "15s",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw18-act-4",
            "type": "exercise",
            "ref": "y3-cat-cow",
            "label": "Cat-Cow",
            "sets": "2",
            "reps": "8",
            "duration": "",
            "rest": "15s",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw18-act-5",
            "type": "exercise",
            "ref": "r2-band-glute-bridge",
            "label": "Band Glute Bridge",
            "sets": "2",
            "reps": "10",
            "duration": "",
            "rest": "15s",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw18-act-6",
            "type": "exercise",
            "ref": "r1-band-pull-apart",
            "label": "Band Pull-Apart",
            "sets": "2",
            "reps": "12",
            "duration": "",
            "rest": "15s",
            "machine": "none"
          },
          {
            "id": "pw18-act-7",
            "type": "exercise",
            "ref": "mb1-bend-and-reach",
            "label": "Bend and Reach Flow",
            "sets": "1",
            "reps": "10",
            "duration": "",
            "rest": "15s",
            "machine": "none",
            "bodyweight": true
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw18-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Easy Walk",
            "sets": "",
            "reps": "",
            "duration": "2 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw18-rec-2",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-19-combatives",
    "tags": [
      "Combat",
      "Combatives",
      "Hand-to-Hand",
      "Power"
    ],
    "name": "Workout 19 (Combatives Instruction)",
    "duration": 45,
    "focus": "power",
    "rpe": 6,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: develop close-quarters power, agility, and grappling conditioning under qualified supervision.\nHow: 10 min prep and movement, 20 min technique rounds at controlled speed, 4 x 2 min controlled sparring/drill rounds with 1 min rest, then a short bodyweight strength circuit.\nScaling: reduce sparring rounds to 2 or shadow-drill only; scale push-ups to knees and lunges to bodyweight. Technique quality comes before intensity.\nAlternate: mat-only technique session when partners or equipment are limited; use a cardio machine for conditioning if injured.\nSafety: mats, supervision, mouthguard, and controlled contact only; no strikes to the head or spine, stop for pain or dizziness, and respect profiles.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw19-pre-1",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw19-pre-2",
            "type": "drill",
            "ref": "ssd",
            "label": "Shoulder Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          },
          {
            "id": "pw19-pre-3",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw19-act-1",
            "type": "exercise",
            "ref": "",
            "label": "Combatives Technique Rounds",
            "sets": "",
            "reps": "",
            "duration": "20 min",
            "rest": "",
            "machine": "none",
            "mode": "time",
            "effort": "RPE 4-5; controlled speed"
          },
          {
            "id": "pw19-act-2",
            "type": "exercise",
            "ref": "",
            "label": "Controlled Sparring / Drill Rounds",
            "sets": "4",
            "reps": "",
            "duration": "2 min",
            "rest": "1 min",
            "machine": "none",
            "mode": "time",
            "effort": "RPE 6; technique over power"
          },
          {
            "id": "pw19-act-3",
            "type": "exercise",
            "ref": "p4-8-count-t-push-up",
            "label": "8-Count T Push-Up",
            "sets": "3",
            "reps": "8",
            "duration": "",
            "rest": "45s",
            "machine": "none",
            "bodyweight": true,
            "effort": "RPE 7"
          },
          {
            "id": "pw19-act-4",
            "type": "exercise",
            "ref": "atp-stc-forward-lunge",
            "label": "Forward Lunge",
            "sets": "3",
            "reps": "8",
            "duration": "",
            "rest": "45s",
            "machine": "none",
            "perside": true,
            "bodyweight": true,
            "effort": "RPE 7"
          },
          {
            "id": "pw19-act-5",
            "type": "exercise",
            "ref": "m3-plank",
            "label": "Plank",
            "sets": "2",
            "reps": "",
            "duration": "45 sec",
            "rest": "45s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw19-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cooldown Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw19-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw19-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-20-profile-lowimpact",
    "tags": [
      "Low-Impact",
      "Cardio",
      "Recovery",
      "Profile"
    ],
    "name": "Workout 20 (Profile Low-Impact Option)",
    "duration": 45,
    "focus": "aerobic-endurance",
    "rpe": 3,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: maintain aerobic base within profile limits (no running or lifting over 20 lbs unless cleared).\nHow: 5 min easy bike warmup, 35 min stationary bike at RPE 3-4 (conversational), then a light band core circuit and easy cooldown.\nScaling: reduce to 20 min, lower resistance, or split into two 15 min blocks. Keep all band work pain-free and within profile restrictions.\nAlternate: rower, elliptical, or treadmill walk if a stationary bike is unavailable; seated band work if standing is restricted.\nSafety: follow the provider's profile and DA 3349/DD 689 limits, keep water nearby, and stop for chest pain, dizziness, or worsening pain.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw20-pre-1",
            "type": "exercise",
            "ref": "a7-etm-session",
            "label": "Easy Bike Warmup",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "stationary-bike",
            "mode": "time",
            "effort": "RPE 2-3"
          },
          {
            "id": "pw20-pre-2",
            "type": "exercise",
            "ref": "mb1-bend-and-reach",
            "label": "Gentle Dynamic Mobility",
            "sets": "1",
            "reps": "8",
            "duration": "",
            "rest": "",
            "machine": "none",
            "bodyweight": true
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw20-act-1",
            "type": "exercise",
            "ref": "a7-etm-session",
            "label": "Stationary Bike",
            "sets": "",
            "reps": "",
            "duration": "35 min",
            "rest": "",
            "machine": "stationary-bike",
            "mode": "time",
            "effort": "RPE 3-4; conversational"
          },
          {
            "id": "pw20-act-2",
            "type": "exercise",
            "ref": "r2-band-glute-bridge",
            "label": "Band Glute Bridge",
            "sets": "2",
            "reps": "12",
            "duration": "",
            "rest": "45s",
            "machine": "none",
            "bodyweight": true,
            "effort": "RPE 4"
          },
          {
            "id": "pw20-act-3",
            "type": "exercise",
            "ref": "r1-band-pull-apart",
            "label": "Band Pull-Apart",
            "sets": "2",
            "reps": "12",
            "duration": "",
            "rest": "45s",
            "machine": "none",
            "effort": "RPE 4"
          },
          {
            "id": "pw20-act-4",
            "type": "exercise",
            "ref": "atp-cd2-supine-bicycle",
            "label": "Supine Bicycle (slow)",
            "sets": "2",
            "reps": "10",
            "duration": "",
            "rest": "45s",
            "machine": "none",
            "perside": true,
            "bodyweight": true,
            "effort": "RPE 4"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw20-rec-1",
            "type": "exercise",
            "ref": "a7-etm-session",
            "label": "Easy Bike Cooldown",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "stationary-bike",
            "mode": "time",
            "effort": "RPE 2"
          },
          {
            "id": "pw20-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw20-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-21-max-strength-a",
    "tags": [
      "Strength",
      "Maximal Strength",
      "Barbell",
      "Squat",
      "Bench"
    ],
    "name": "Workout 21 (Max Strength A - Squat & Press)",
    "duration": 65,
    "focus": "muscular-strength",
    "rpe": 8,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: build maximal lower- and upper-body strength with a squat, bench press, and row emphasis.\nHow: 5 min easy cardio + dynamic prep. Back squat 5x5 at RPE 7-8 (2-3 reps in reserve); bench press 4x5 with a spotter; bent-over row 3x6-8; face pulls and plank to finish. Rest 2-3 min on squats and 2 min on bench; add 5 lb only when every rep stays clean and bar speed is consistent.\nScaling: cut main lifts to 3 sets or use 3x3 at the same effort; goblet squat, dumbbell bench, and band rows are valid substitutes. Keep 2-3 reps in reserve instead of grinding.\nAlternate: front squat for back squat, dumbbell bench for barbell bench, or leg press if a rack is unavailable. Substitute a 20-30 min easy ruck or bike on a recovery day rather than stacking extra heavy legs.\nSafety: use a spotter and collars for bench; keep knees tracking over toes and a neutral spine. Do not train heavy lower-body strength on the same day as a long ruck or distance run. Stop for sharp joint pain, dizziness, or a profile conflict. Confirm school gates with the school/ATRRS; this is a preparation session, not an official course plan.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw21-pre-1",
            "type": "exercise",
            "ref": "",
            "label": "Cardio Warmup",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw21-pre-2",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw21-pre-3",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          },
          {
            "id": "pw21-pre-4",
            "type": "drill",
            "ref": "ssd",
            "label": "Shoulder Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw21-act-1",
            "type": "exercise",
            "ref": "s2-squat",
            "label": "Back Squat",
            "sets": "5",
            "reps": "5",
            "duration": "",
            "rest": "2-3 min",
            "machine": "barbell",
            "effort": "RPE 7-8, 2-3 RIR"
          },
          {
            "id": "pw21-act-2",
            "type": "exercise",
            "ref": "s3-bench-press",
            "label": "Bench Press",
            "sets": "4",
            "reps": "5",
            "duration": "",
            "rest": "2 min",
            "machine": "barbell",
            "effort": "RPE 7-8; spotter"
          },
          {
            "id": "pw21-act-3",
            "type": "exercise",
            "ref": "s7-bent-over-row",
            "label": "Bent-Over Row",
            "sets": "3",
            "reps": "6-8",
            "duration": "",
            "rest": "90s",
            "machine": "barbell",
            "effort": "RPE 7-8"
          },
          {
            "id": "pw21-act-4",
            "type": "exercise",
            "ref": "c1-cable-face-pull",
            "label": "Cable Face Pull",
            "sets": "3",
            "reps": "12",
            "duration": "",
            "rest": "45s",
            "machine": "cable",
            "effort": "RPE 6-7"
          },
          {
            "id": "pw21-act-5",
            "type": "exercise",
            "ref": "m3-plank",
            "label": "Plank",
            "sets": "3",
            "reps": "",
            "duration": "45 sec",
            "rest": "45s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw21-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cooldown Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw21-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw21-rec-3",
            "type": "exercise",
            "ref": "r5-band-hamstring-stretch",
            "label": "Band Hamstring Stretch",
            "sets": "2",
            "reps": "",
            "duration": "30 sec",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw21-rec-4",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-22-max-strength-b",
    "tags": [
      "Strength",
      "Maximal Strength",
      "Barbell",
      "Deadlift",
      "Pull"
    ],
    "name": "Workout 22 (Max Strength B - Deadlift & Pull)",
    "duration": 65,
    "focus": "muscular-strength",
    "rpe": 8,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: build posterior-chain and upper-body pulling strength with a heavy hinge, overhead press, and pull-up emphasis.\nHow: 5 min easy cardio + dynamic prep. Deadlift 4x3-5 at RPE 7-8 with 3 min rest and a full reset each rep; overhead push-press 4x5; strict pull-ups 4x5-8; single-leg RDL 3x8 per side; partner or heavy-case carry 3x50m; plank to finish.\nScaling: deadlift 3x3 at a lighter load, use band/assisted pull-ups, and hold a loaded backpack instead of a partner for carries. Reduce volume before reducing range of motion.\nAlternate: sumo deadlift or kettlebell deadlift; seated cable row or lat pulldown for pull-ups; dumbbell overhead press if the bar path is inconsistent.\nSafety: brace before every deadlift, keep the bar close, use collars, and stop if the back rounds or pain increases. Do not pair heavy deadlifts with a long ruck, hill session, or distance run on the same day; respect profiles and hydration.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw22-pre-1",
            "type": "exercise",
            "ref": "",
            "label": "Cardio Warmup",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw22-pre-2",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw22-pre-3",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          },
          {
            "id": "pw22-pre-4",
            "type": "drill",
            "ref": "ssd",
            "label": "Shoulder Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw22-act-1",
            "type": "exercise",
            "ref": "s1-deadlift",
            "label": "Deadlift",
            "sets": "4",
            "reps": "3-5",
            "duration": "",
            "rest": "3 min",
            "machine": "barbell",
            "effort": "RPE 7-8, 2-3 RIR"
          },
          {
            "id": "pw22-act-2",
            "type": "exercise",
            "ref": "s8-overhead-push-press",
            "label": "Overhead Push-Press",
            "sets": "4",
            "reps": "5",
            "duration": "",
            "rest": "2 min",
            "machine": "barbell",
            "effort": "RPE 7-8"
          },
          {
            "id": "pw22-act-3",
            "type": "exercise",
            "ref": "s4-pull-up",
            "label": "Pull-Up",
            "sets": "4",
            "reps": "5-8",
            "duration": "",
            "rest": "90s",
            "machine": "none",
            "bodyweight": true,
            "effort": "RPE 7-8"
          },
          {
            "id": "pw22-act-4",
            "type": "exercise",
            "ref": "atp-cd3-single-leg-deadlift",
            "label": "Single-Leg RDL",
            "sets": "3",
            "reps": "8",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "perside": true,
            "effort": "RPE 7"
          },
          {
            "id": "pw22-act-5",
            "type": "exercise",
            "ref": "atp-gd3-soldier-carry",
            "label": "Partner / Heavy-Case Carry",
            "sets": "3",
            "reps": "",
            "duration": "50 m walk",
            "rest": "90s",
            "machine": "none",
            "effort": "RPE 7; steady steps"
          },
          {
            "id": "pw22-act-6",
            "type": "exercise",
            "ref": "m3-plank",
            "label": "Plank",
            "sets": "2",
            "reps": "",
            "duration": "45 sec",
            "rest": "45s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw22-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cooldown Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw22-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw22-rec-3",
            "type": "exercise",
            "ref": "r5-band-hamstring-stretch",
            "label": "Band Hamstring Stretch",
            "sets": "2",
            "reps": "",
            "duration": "30 sec",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw22-rec-4",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-23-strength-endurance",
    "tags": [
      "Muscular Endurance",
      "Circuit",
      "HRPU",
      "School Prep"
    ],
    "name": "Workout 23 (Strength-Endurance Circuit)",
    "duration": 45,
    "focus": "muscular-endurance",
    "rpe": 7,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: build repeatable bodyweight strength-endurance and work capacity for school fitness tests and sustained field tasks.\nHow: 5 min easy cardio + prep. Alternate superset pairs A1/A2 and B1/B2 with the listed rest: hand-release push-ups and pull-ups, then 8-count step-ups and leg tucks. Finish with plank and burpees. Stop each set 1-2 reps before form breaks.\nScaling: reduce push-ups to 10, use band-assisted pull-ups, step-ups without load, or knees for plank. Start with 2 rounds and build to 4 before adding reps.\nAlternate: incline push-ups or bench dips; assisted pull-up/dip machine; rower or bike for burpees if impact is a concern. For a school test, use the exact event standards from the current official source (SFAS 2025 handbook, Sapper 2026 pamphlet, or RASP 2025 handbook) and confirm with ATRRS.\nSafety: keep hips level on plank, land softly on burpees, and use a stable platform for step-ups. Do not self-test water, rope, or obstacle events without qualified supervision; stop for sharp shoulder, elbow, or low-back pain.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw23-pre-1",
            "type": "exercise",
            "ref": "",
            "label": "Cardio Warmup",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw23-pre-2",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw23-pre-3",
            "type": "drill",
            "ref": "ssd",
            "label": "Shoulder Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          },
          {
            "id": "pw23-pre-4",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw23-act-1",
            "type": "exercise",
            "ref": "m2-hand-release-push-up",
            "label": "Hand-Release Push-Up",
            "sets": "4",
            "reps": "10-20",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "superset": "A",
            "bodyweight": true,
            "effort": "RPE 7-8; stop 1-2 reps shy of failure"
          },
          {
            "id": "pw23-act-2",
            "type": "exercise",
            "ref": "s4-pull-up",
            "label": "Pull-Up",
            "sets": "4",
            "reps": "4-8",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "superset": "A",
            "bodyweight": true,
            "effort": "RPE 7-8"
          },
          {
            "id": "pw23-act-3",
            "type": "exercise",
            "ref": "atp-stc-8-count-step-up",
            "label": "8-Count Step-Up",
            "sets": "3",
            "reps": "10",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "superset": "B",
            "perside": true,
            "bodyweight": true,
            "effort": "RPE 7"
          },
          {
            "id": "pw23-act-4",
            "type": "exercise",
            "ref": "m6-leg-tuck",
            "label": "Leg Tuck",
            "sets": "3",
            "reps": "5-10",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "superset": "B",
            "bodyweight": true,
            "effort": "RPE 7-8"
          },
          {
            "id": "pw23-act-5",
            "type": "exercise",
            "ref": "m3-plank",
            "label": "Plank",
            "sets": "3",
            "reps": "",
            "duration": "45-60 sec",
            "rest": "45s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true
          },
          {
            "id": "pw23-act-6",
            "type": "exercise",
            "ref": "n6-burpee-squat-thrust",
            "label": "Burpee (Squat Thrust)",
            "sets": "3",
            "reps": "10",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "bodyweight": true,
            "effort": "RPE 7"
          },
          {
            "id": "pw23-act-7",
            "type": "exercise",
            "ref": "atp-gd3-soldier-carry",
            "label": "Partner / Heavy-Case Carry",
            "sets": "3",
            "reps": "",
            "duration": "50 m walk",
            "rest": "90s",
            "machine": "none",
            "effort": "RPE 7; steady steps"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw23-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cooldown Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw23-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw23-rec-3",
            "type": "exercise",
            "ref": "y2-childs-pose",
            "label": "Child's Pose",
            "sets": "2",
            "reps": "",
            "duration": "30 sec",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw23-rec-4",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-24-ruck-base",
    "tags": [
      "Ruck",
      "Load Carriage",
      "Aerobic",
      "School Prep"
    ],
    "name": "Workout 24 (Ruck March - Base Build)",
    "duration": 80,
    "focus": "aerobic-endurance",
    "rpe": 5,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: build load-carriage tolerance and foot/back durability with a controlled 4-mile ruck at a base-building load.\nHow: 5-10 min dynamic prep, then 4 miles at RPE 5-6 (conversational, no faster than 3-3.5 mph) with a 15-25 lb ruck if new to rucking; progress one variable per week (load OR distance, never both). Finish with an unloaded walk, recovery drills, and a foot check.\nScaling: start with 2 miles and 15 lb, or split into two shorter sessions; use a treadmill or stair machine without a pack if weather or terrain is unsafe. Loads above 30% of body weight require caution and prior build-up.\nAlternate: stationary bike or rower for the same duration if lower-leg or back issues exist; pool walking or elliptical only if approved. Do not substitute running with a rucksack.\nSafety: no ruck running; keep training speed <=3.5 mph; avoid back-to-back long rucks, distance runs, or heavy leg strength. Wear broken-in boots and synthetic sock liners, use a framed pack with hip belt and sternum strap, and check feet after every march. Allow 2-6 months to build to school test loads (Sapper 35-lb dry ruck/6-12 mi, RASP/SFAS 35-45 lb/12 mi) and confirm current gates with the school/ATRRS.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw24-pre-1",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw24-pre-2",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          },
          {
            "id": "pw24-pre-3",
            "type": "exercise",
            "ref": "mb2-rear-lunge",
            "label": "Walking Lunge Warmup",
            "sets": "1",
            "reps": "8",
            "duration": "",
            "rest": "",
            "machine": "none",
            "perside": true,
            "bodyweight": true
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw24-act-1",
            "type": "exercise",
            "ref": "a4-foot-march-ruck-march",
            "label": "Base Ruck March (4 miles, light load)",
            "sets": "",
            "reps": "",
            "duration": "4 miles",
            "rest": "",
            "machine": "none",
            "effort": "RPE 5-6; <=3.5 mph; conversational"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw24-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Unloaded Cool-down Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw24-rec-2",
            "type": "exercise",
            "ref": "",
            "label": "Foot and Pack Check",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw24-rec-3",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw24-rec-4",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-25-ruck-long",
    "tags": [
      "Ruck",
      "Load Carriage",
      "Endurance",
      "School Prep"
    ],
    "name": "Workout 25 (Ruck March - Long Endurance)",
    "duration": 165,
    "focus": "aerobic-endurance",
    "rpe": 6,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: extend time on feet and load tolerance with a longer ruck once a base is established.\nHow: prep dynamically, then march 8 miles at RPE 5-6 and 3-3.5 mph max with the load you have already carried for 4-6 miles cleanly. Change only one variable (distance, load, terrain, or grade) from your last long ruck. Walk unloaded for 5 min, do foot care and recovery drills.\nScaling: cut to 5-6 miles or repeat the base ruck; split into an out-and-back with a check-in. If feet or back hurt, stop and reassess rather than pushing through.\nAlternate: bike or rower for 90-120 min at easy effort, or a treadmill incline walk without a pack. Never use this session as a race; course tests (Sapper 6/12 mi, SFAS/RASP 12 mi) require building toward test load and pace separately.\nSafety: no ruck running; training speeds above 3.5 mph are not recommended for injury prevention. Do not march on consecutive days and avoid stacking with distance runs or heavy lower-body lifting. Hydrate, fuel, use blister prevention, and follow medical/profile guidance. This session may exceed 2 hours: carry water, layers, and a charged phone; share your route.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw25-pre-1",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw25-pre-2",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          },
          {
            "id": "pw25-pre-3",
            "type": "exercise",
            "ref": "mb2-rear-lunge",
            "label": "Walking Lunge Warmup",
            "sets": "1",
            "reps": "8",
            "duration": "",
            "rest": "",
            "machine": "none",
            "perside": true,
            "bodyweight": true
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw25-act-1",
            "type": "exercise",
            "ref": "a4-foot-march-ruck-march",
            "label": "Long Ruck March (8 miles, progressive load)",
            "sets": "",
            "reps": "",
            "duration": "8 miles",
            "rest": "",
            "machine": "none",
            "effort": "RPE 5-6; <=3.5 mph training pace"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw25-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Unloaded Cool-down Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw25-rec-2",
            "type": "exercise",
            "ref": "",
            "label": "Foot and Pack Check",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw25-rec-3",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw25-rec-4",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-26-selection-test",
    "tags": [
      "School Prep",
      "SFAS",
      "Sapper",
      "RASP",
      "Assessment"
    ],
    "name": "Workout 26 (Selection Fitness Rehearsal)",
    "duration": 45,
    "focus": "muscular-endurance",
    "rpe": 9,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: rehearse the common school-test strength-endurance events (HRPU, pull-ups, 2-mile run) without turning every week into a max test.\nHow: full prep. Hand-release push-ups for 2 min max, rest 2 min; pull-ups for a max set, rest 3 min; 2-mile run at goal test pace. Record results. Retest only at the start/middle/end of a block, not weekly.\nOfficial anchors to confirm with the school/ATRRS: SFAS 2025 handbook SFPA minimum 28 HRPU, 6 pull-ups, 15:12 2-mile (goals 48/14/13:30); Sapper 2026 SPFT 37 HRPU, 5 dead-hang pull-ups, 2-mile <=18:00; RASP 2025 RFT adds 2:35 plank and 5-mile <40:00 (separate run session). Ranger RCFA is a different circuit plus 4-mile run.\nScaling: do 1 min HRPU or incline push-ups, band-assisted pull-ups, and a 1-1.5 mile run if new to testing. Choose one test event to push; keep the rest submaximal.\nAlternate: test on a rower, bike, or track with a partner timing; substitute the 2-mile run with a 12-min run for distance if a measured course is unavailable. Do not substitute a ruck for the run.\nSafety: test only when rested and injury-free; warm up fully, hydrate, and do not self-test water, rope, or obstacle events. Stop for chest pain, dizziness, or sharp pain and follow profile guidance.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw26-pre-1",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw26-pre-2",
            "type": "drill",
            "ref": "ssd",
            "label": "Shoulder Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          },
          {
            "id": "pw26-pre-3",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          },
          {
            "id": "pw26-pre-4",
            "type": "drill",
            "ref": "running-drill-1-7",
            "label": "Running Drills 1-7",
            "sets": "",
            "reps": "",
            "duration": "per drill",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw26-act-1",
            "type": "exercise",
            "ref": "m2-hand-release-push-up",
            "label": "Hand-Release Push-Up (2-min max)",
            "sets": "1",
            "reps": "",
            "duration": "2 min",
            "rest": "2 min",
            "machine": "none",
            "mode": "time",
            "bodyweight": true,
            "effort": "max reps with standard form"
          },
          {
            "id": "pw26-act-2",
            "type": "exercise",
            "ref": "s4-pull-up",
            "label": "Pull-Up (max strict set)",
            "sets": "1",
            "reps": "max",
            "duration": "",
            "rest": "3 min",
            "machine": "none",
            "bodyweight": true,
            "effort": "strict, full range; scale with band/assisted"
          },
          {
            "id": "pw26-act-3",
            "type": "exercise",
            "ref": "a5-2-mile-run",
            "label": "2-Mile Run (goal test pace)",
            "sets": "",
            "reps": "",
            "duration": "2 miles",
            "rest": "",
            "machine": "none",
            "effort": "RPE 8-9; even splits"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw26-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cool-down Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw26-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw26-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-27-five-mile-run",
    "tags": [
      "Run",
      "Endurance",
      "School Prep",
      "SFAS",
      "RASP"
    ],
    "name": "Workout 27 (Five-Mile Endurance Run)",
    "duration": 55,
    "focus": "aerobic-endurance",
    "rpe": 8,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: build 5-mile run endurance and pace discipline for SFAS/SFQC and RASP selection tests.\nHow: prep with easy jog + dynamic drills, then run 5 miles at RPE 7-8 (about 8:00/mile or your goal school-test pace). Aim for even splits; finish with an easy walk and recovery drills.\nOfficial anchors to confirm: SFAS 2025 handbook 5-mile <=40:00 (goal 37:30); RASP 2025 RFT 5-mile <40:00 (goal 35:50). Ranger RCFA uses a 4-mile run <=32:00 after a circuit; goarmy pre-RASP test uses a 2-mile run and 6-mile ruck, so confirm your accessions path.\nScaling: start with 3-4 miles at RPE 6-7 and add 0.5-1 mile per week; use run/walk if needed.\nAlternate: treadmill at 1% incline, or bike/rower for 45-50 min if impact-limited. A 4-mile run at goal pace is a shorter substitute once the base is built.\nSafety: avoid back-to-back distance-run days or heavy ruck/lower-body days; hydrate, wear proper running shoes, and stop for chest pain, dizziness, or joint pain. Do not race this session weekly.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw27-pre-1",
            "type": "exercise",
            "ref": "a6-sustained-run",
            "label": "Easy Jog Warmup",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time",
            "effort": "RPE 2-3"
          },
          {
            "id": "pw27-pre-2",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          },
          {
            "id": "pw27-pre-3",
            "type": "drill",
            "ref": "running-drill-1-7",
            "label": "Running Drills 1-7",
            "sets": "",
            "reps": "",
            "duration": "per drill",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw27-act-1",
            "type": "exercise",
            "ref": "a6-sustained-run",
            "label": "Five-Mile Run",
            "sets": "",
            "reps": "",
            "duration": "5 miles",
            "rest": "",
            "machine": "none",
            "effort": "RPE 7-8; goal test pace, even splits"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw27-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cool-down Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw27-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw27-rec-3",
            "type": "exercise",
            "ref": "r5-band-hamstring-stretch",
            "label": "Band Hamstring Stretch",
            "sets": "2",
            "reps": "",
            "duration": "30 sec",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw27-rec-4",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-28-ranger-rcfa",
    "tags": [
      "School Prep",
      "Ranger",
      "RCFA",
      "Circuit",
      "Run"
    ],
    "name": "Workout 28 (Ranger RCFA Circuit & 4-Mile Run)",
    "duration": 95,
    "focus": "muscular-endurance",
    "rpe": 9,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: rehearse the physical qualities of the Ranger Combat Fitness Assessment (RCFA) under fatigue: repeat 800m runs, carries, sled work, wall/obstacle effort, chin-ups, and a 4-mile run.\nHow: after a full warmup, practice the circuit components in sequence at controlled RPE 8: 800m run, wall/3-5-sec rush technique, 40-lb water-can carry, sandbag lifts, 160-lb sled drag, second 800m. Rest 25 min, then run 4 miles at <=32:00 goal pace and finish with 6 strict chin-ups if recovered. Scale parts you lack equipment for with equivalent carries/lifts; keep the 4-mile run separate until base is built.\nOfficial anchors (confirm with school/ATRRS): current RCFA is a <=12:30 circuit (800m, 6-ft wall, rushes, 50m carry of two ~40-lb cans, 16 sandbag lifts, sled drag, 800m) followed by 4-mile run <=32:00 and 6 chin-ups; legacy RPA (49 PU/59 SU/5-mile/6 chin-ups) is superseded. Pre-Ranger course evaluates RPFT, 12-mile march, CWSA, and land navigation.\nScaling: start with 400m runs, lighter carries/lifts, half the circuit, and a 2-mile run; progress to a full timed rehearsal only if the base block has been completed.\nAlternate: gym version — 5 rounds of 400m row/bike + 10 HRPU + 10 KB swings + 50m farmer carry. Run the 4-mile run as a separate session when equipment or partners are limited.\nSafety: obstacle, rope, wall, water-survival, and heavy-load events require qualified supervision, mats, and proper gear; never self-test CWSA or obstacle events. Warm up fully, hydrate, and stop for chest pain, dizziness, or sharp pain. Build load carriage over months; do not ruck-run.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw28-pre-1",
            "type": "exercise",
            "ref": "mb1-bend-and-reach",
            "label": "Dynamic Warmup",
            "sets": "1",
            "reps": "10",
            "duration": "",
            "rest": "",
            "machine": "none",
            "bodyweight": true
          },
          {
            "id": "pw28-pre-2",
            "type": "drill",
            "ref": "running-drill-1-7",
            "label": "Running Drills 1-7",
            "sets": "",
            "reps": "",
            "duration": "per drill",
            "rest": ""
          },
          {
            "id": "pw28-pre-3",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw28-pre-4",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw28-act-1",
            "type": "exercise",
            "ref": "a6-sustained-run",
            "label": "800m Run (Circuit Start)",
            "sets": "1",
            "reps": "",
            "duration": "800 m",
            "rest": "walk to next station",
            "machine": "none",
            "mode": "time",
            "effort": "RPE 8"
          },
          {
            "id": "pw28-act-2",
            "type": "exercise",
            "ref": "",
            "label": "6-ft Wall / 3-5 Sec Rush Drill (Supervised)",
            "sets": "3",
            "reps": "2",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "bodyweight": true,
            "effort": "RPE 7-8; technique first"
          },
          {
            "id": "pw28-act-3",
            "type": "exercise",
            "ref": "atp-gd3-soldier-carry",
            "label": "Water-Can Carry (2 x ~40 lb)",
            "sets": "2",
            "reps": "",
            "duration": "50 m walk",
            "rest": "60s",
            "machine": "none",
            "effort": "RPE 8; controlled steps"
          },
          {
            "id": "pw28-act-4",
            "type": "exercise",
            "ref": "",
            "label": "Sandbag Lift (40 lb)",
            "sets": "2",
            "reps": "16",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "effort": "RPE 8; hinge and stand tall"
          },
          {
            "id": "pw28-act-5",
            "type": "exercise",
            "ref": "p6-sled-push-drag",
            "label": "160-lb Sled Drag",
            "sets": "2",
            "reps": "",
            "duration": "50 m drag",
            "rest": "60s",
            "machine": "none",
            "effort": "RPE 8"
          },
          {
            "id": "pw28-act-6",
            "type": "exercise",
            "ref": "a6-sustained-run",
            "label": "Second 800m Run",
            "sets": "1",
            "reps": "",
            "duration": "800 m",
            "rest": "25 min break before run",
            "machine": "none",
            "mode": "time",
            "effort": "RPE 8"
          },
          {
            "id": "pw28-act-7",
            "type": "exercise",
            "ref": "a6-sustained-run",
            "label": "4-Mile Run (after 25-min break)",
            "sets": "",
            "reps": "",
            "duration": "4 miles",
            "rest": "",
            "machine": "none",
            "effort": "RPE 8-9; target <=32:00"
          },
          {
            "id": "pw28-act-8",
            "type": "exercise",
            "ref": "s4-pull-up",
            "label": "Chin-Up (after run if recovered)",
            "sets": "1",
            "reps": "6",
            "duration": "",
            "rest": "2 min",
            "machine": "none",
            "bodyweight": true,
            "effort": "strict; 6 reps standard"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw28-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cool-down Walk",
            "sets": "",
            "reps": "",
            "duration": "8 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw28-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw28-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-29-airborne-hang-run",
    "tags": [
      "School Prep",
      "Airborne",
      "Air Assault",
      "Pathfinder",
      "Hang"
    ],
    "name": "Workout 29 (Airborne / Air Assault Hang & Run)",
    "duration": 45,
    "focus": "aerobic-endurance",
    "rpe": 7,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: build hang/pull-up grip endurance, 3-mile running pace, and lower-leg landing durability for Airborne, Air Assault, and Pathfinder preparation.\nHow: prep drills, then flexed-arm hangs 3x15-20 sec, strict pull-ups 4x3-6, 3-mile run at RPE 6-7 holding about 9:00/mile or faster, heel raises 3x15, and soft-landing power jumps. Rest 90s between hang/pull sets.\nOfficial anchors (confirm current school pages/ATRRS): Airborne entrance lists >=110 lb in ACUs, flexed-arm hang (10-20 sec on current page), 80-inch reach, and 3 miles at 9:00/mile; legacy 2016 SOP used APFT and 20-sec hang. Air Assault prerequisites include a 12-mile foot march (ARNG WTC: <3:00 with full combat load) and obstacle course; Pathfinder requires passing AFT within 6 months and some seats require Air Assault qualification. TSAAS-specific gates can change.\nScaling: use band/assisted hangs and pull-ups, 1-2 mile run, and step-ups instead of jumps.\nAlternate: lat pulldown or assisted pull-up machine for hangs/pull-ups; stationary bike or treadmill at 1% incline for the run if impact-limited.\nSafety: do not add load to jumps; land soft with knees tracking over toes. Obstacle, rope, rappel, and water-survival training require qualified supervision and gear; never self-test. Stop for shoulder, elbow, ankle, or knee pain.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw29-pre-1",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw29-pre-2",
            "type": "drill",
            "ref": "ssd",
            "label": "Shoulder Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          },
          {
            "id": "pw29-pre-3",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw29-act-1",
            "type": "exercise",
            "ref": "atp-cl2-flexed-arm-hang",
            "label": "Flexed-Arm Hang",
            "sets": "3",
            "reps": "",
            "duration": "15-20 sec",
            "rest": "90s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true,
            "effort": "RPE 7; chin over bar"
          },
          {
            "id": "pw29-act-2",
            "type": "exercise",
            "ref": "s4-pull-up",
            "label": "Strict Pull-Up",
            "sets": "4",
            "reps": "3-6",
            "duration": "",
            "rest": "90s",
            "machine": "none",
            "bodyweight": true,
            "effort": "RPE 7-8"
          },
          {
            "id": "pw29-act-3",
            "type": "exercise",
            "ref": "a6-sustained-run",
            "label": "3-Mile Run",
            "sets": "",
            "reps": "",
            "duration": "3 miles",
            "rest": "",
            "machine": "none",
            "effort": "RPE 6-7; hold <=9:00/mile"
          },
          {
            "id": "pw29-act-4",
            "type": "exercise",
            "ref": "atp-fw7-heel-raise",
            "label": "Heel Raise",
            "sets": "3",
            "reps": "15",
            "duration": "",
            "rest": "45s",
            "machine": "none",
            "bodyweight": true,
            "effort": "RPE 7; full range, controlled"
          },
          {
            "id": "pw29-act-5",
            "type": "exercise",
            "ref": "p1-power-jump",
            "label": "Power Jump (soft landing)",
            "sets": "3",
            "reps": "5",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "bodyweight": true,
            "effort": "RPE 6-7; quality over height"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw29-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cooldown Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw29-rec-2",
            "type": "exercise",
            "ref": "atp-rd7-calf-stretch",
            "label": "Calf Stretch",
            "sets": "2",
            "reps": "",
            "duration": "30 sec",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw29-rec-3",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw29-rec-4",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-30-mountain-hike",
    "tags": [
      "School Prep",
      "Mountain",
      "Northern Warfare",
      "Ruck",
      "Terrain"
    ],
    "name": "Workout 30 (Mountain Loaded Hike - Progressive)",
    "duration": 100,
    "focus": "aerobic-endurance",
    "rpe": 6,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: build loaded uphill/downhill hiking capacity, step-up strength, and ankle/foot durability for mountain and cold-weather courses.\nHow: prep + step-ups (3x10 each, bodyweight or light pack), then a 5 km loaded hike (RPE 6, 3-3.5 mph max training pace) starting at 25-30 lb and progressing load or distance one variable at a time. Use poles if available; walk unloaded 5 min, stretch, and check feet.\nOfficial anchors (confirm with school/ATRRS): AMWS BMMC expects carrying a 45-65 lb rucksack 5-8 km daily in mountainous terrain and land-navigation skill; NWTC describes up to 10 km with a 60-lb rucksack in inclement weather and no P-2 profile. No specific timed PT gate was verified; older packing lists show APFT card within 30 days (predates AFT).\nScaling: 2-3 km with 15-20 lb; use stairs or treadmill incline without a pack; skip step-ups if knees flare.\nAlternate: hill walking, stair climber, or bike for time if load carriage is contraindicated. Use a weighted vest only with qualified guidance.\nSafety: no ruck running; descend with short controlled steps and watch footing. Dress in layers, carry water and rain protection, and know cold-weather injury signs (hypothermia, frostbite). Build load/distance gradually over months; do not start at course weights. Respect profiles and medical limits.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw30-pre-1",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw30-pre-2",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          },
          {
            "id": "pw30-pre-3",
            "type": "exercise",
            "ref": "mb2-rear-lunge",
            "label": "Walking Lunge Warmup",
            "sets": "1",
            "reps": "8",
            "duration": "",
            "rest": "",
            "machine": "none",
            "perside": true,
            "bodyweight": true
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw30-act-1",
            "type": "exercise",
            "ref": "atp-stc-8-count-step-up",
            "label": "Loaded Step-Up (light pack)",
            "sets": "3",
            "reps": "10",
            "duration": "",
            "rest": "60s",
            "machine": "none",
            "perside": true,
            "bodyweight": true,
            "effort": "RPE 6-7; controlled"
          },
          {
            "id": "pw30-act-2",
            "type": "exercise",
            "ref": "a4-foot-march-ruck-march",
            "label": "Loaded Mountain Hike (5 km, progressive load)",
            "sets": "",
            "reps": "",
            "duration": "5 km",
            "rest": "",
            "machine": "none",
            "effort": "RPE 6; 3-3.5 mph max; 25-30 lb build"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw30-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Unloaded Cool-down Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw30-rec-2",
            "type": "exercise",
            "ref": "",
            "label": "Foot and Pack Check",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw30-rec-3",
            "type": "exercise",
            "ref": "atp-rd7-calf-stretch",
            "label": "Calf Stretch",
            "sets": "2",
            "reps": "",
            "duration": "30 sec",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw30-rec-4",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw30-rec-5",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-31-jungle-5k",
    "tags": [
      "School Prep",
      "Jungle",
      "JOTC",
      "5K",
      "Heat"
    ],
    "name": "Workout 31 (Jungle 5K & Durability)",
    "duration": 45,
    "focus": "aerobic-endurance",
    "rpe": 8,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: build 5K running speed and trunk/hip durability for Jungle Operations Training Center and hot-weather courses.\nHow: warm up easy + dynamic drills, run a 5K at RPE 7-8 aiming for <=40:00, then complete hand-release push-ups, plank, and supine bicycle. Progress gradually in heat/humidity; hydrate before and during.\nOfficial anchors (confirm with JOTC/ATRRS): FY26 JOTC is 12 days with PHA within 12 months, profile 111121, passing AFT, height/weight, and retainability prerequisites. Phase I gates include CWSA (5 m platform jump with weapon, 5-min tread, 50 m swim), Jungle 5K <=40:00, timed land navigation, 5 critical + 2 non-critical knots, two rope systems; week 2 includes CULEX and the Green Mile. Off-island students should arrive heat/humidity acclimatized.\nScaling: run/walk 2-3 miles, shade/indoor treadmill if heat is severe, or bike for 30-35 min. Water confidence and rope/obstacle training require qualified instruction.\nAlternate: rower or bike intervals for the 5K if heat or impact is a concern; replace supine bicycle with dead bugs or a plank series for a neutral-spine option.\nSafety: heat illness and foot care are operational risks; hydrate, use electrolytes, wear breathable clothing, and avoid midday heat while acclimating. Never self-test CWSA/platform jumps/swimming; stop for dizziness, confusion, or chest pain and seek help.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw31-pre-1",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw31-pre-2",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          },
          {
            "id": "pw31-pre-3",
            "type": "exercise",
            "ref": "mb1-bend-and-reach",
            "label": "Dynamic Warmup",
            "sets": "1",
            "reps": "10",
            "duration": "",
            "rest": "",
            "machine": "none",
            "bodyweight": true
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw31-act-1",
            "type": "exercise",
            "ref": "a6-sustained-run",
            "label": "Jungle 5K Run",
            "sets": "",
            "reps": "",
            "duration": "5 km",
            "rest": "",
            "machine": "none",
            "effort": "RPE 7-8; target <=40:00 in heat-adjusted conditions"
          },
          {
            "id": "pw31-act-2",
            "type": "exercise",
            "ref": "m2-hand-release-push-up",
            "label": "Hand-Release Push-Up",
            "sets": "3",
            "reps": "10",
            "duration": "",
            "rest": "45s",
            "machine": "none",
            "bodyweight": true,
            "effort": "RPE 7"
          },
          {
            "id": "pw31-act-3",
            "type": "exercise",
            "ref": "m3-plank",
            "label": "Plank",
            "sets": "3",
            "reps": "",
            "duration": "45 sec",
            "rest": "45s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true
          },
          {
            "id": "pw31-act-4",
            "type": "exercise",
            "ref": "atp-cd2-supine-bicycle",
            "label": "Supine Bicycle",
            "sets": "3",
            "reps": "12",
            "duration": "",
            "rest": "45s",
            "machine": "none",
            "perside": true,
            "bodyweight": true,
            "effort": "RPE 6-7; controlled"
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw31-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cool-down Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw31-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw31-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  },
  {
    "id": "pw-32-water-confidence",
    "tags": [
      "School Prep",
      "Water Confidence",
      "CWST",
      "CWSA",
      "Durability"
    ],
    "name": "Workout 32 (Water Confidence & Durability)",
    "duration": 40,
    "focus": "muscular-endurance",
    "rpe": 6,
    "format": "session",
    "circuit": {
      "rounds": 3,
      "work": "45 sec",
      "rest": "30 sec"
    },
    "notes": "Goal: build supervised water confidence and general durability for Sapper CWST, Jungle CWSA, and Air Assault/Pathfinder swim/ropes preparation.\nHow: prep on land, then work with a qualified lifeguard/instructor on shallow-water entry, treading, and swim technique, followed by dry-land push-ups, plank, and recovery. Course swim tests vary: JOTC CWSA includes a 5 m platform jump with weapon, 5-min tread, and 50 m swim; Sapper requires CWST before arrival, Air Assault/Pathfinder water events depend on the course. Confirm current requirements with the school/instructor.\nScaling: pool walk, shallow-water bobbing, float/tread with support, and only swim the distance your instructor clears. Never force a jump; progress from poolside entry to platform only with trained staff.\nAlternate: dry-land mobility and bodyweight circuit if no pool access; rower/bike for aerobic work. This session is not a substitute for certified swim instruction or CWST/CWSA testing.\nSafety: water confidence, platform jumps, and swim tests require qualified supervision, lifeguard coverage, safety gear, and never training alone. Stop immediately for panic, breathing difficulty, cold/shock, or injury. Follow medical/profile guidance; do not practice weapon/gear jumps without official instructors.",
    "safetyConfirmed": true,
    "phases": {
      "prep": {
        "name": "Preparation",
        "items": [
          {
            "id": "pw32-pre-1",
            "type": "drill",
            "ref": "pd",
            "label": "Preparation Drill",
            "sets": "",
            "reps": "",
            "duration": "5-10 reps",
            "rest": ""
          },
          {
            "id": "pw32-pre-2",
            "type": "drill",
            "ref": "ssd",
            "label": "Shoulder Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          },
          {
            "id": "pw32-pre-3",
            "type": "drill",
            "ref": "hsd",
            "label": "Hip Stability Drill",
            "sets": "",
            "reps": "",
            "duration": "1 round",
            "rest": ""
          }
        ]
      },
      "activity": {
        "name": "Activity",
        "items": [
          {
            "id": "pw32-act-1",
            "type": "exercise",
            "ref": "",
            "label": "Supervised Water Confidence (CWST/CWSA Practice)",
            "sets": "",
            "reps": "",
            "duration": "20 min",
            "rest": "2 min",
            "machine": "none",
            "mode": "time",
            "bodyweight": true,
            "effort": "RPE 5-6; technique and calm breathing"
          },
          {
            "id": "pw32-act-2",
            "type": "exercise",
            "ref": "",
            "label": "Tread Water / 50m Swim (Instructor-Led)",
            "sets": "",
            "reps": "",
            "duration": "10 min",
            "rest": "2 min",
            "machine": "none",
            "mode": "time",
            "bodyweight": true,
            "effort": "RPE 6; stop if fatigued"
          },
          {
            "id": "pw32-act-3",
            "type": "exercise",
            "ref": "m2-hand-release-push-up",
            "label": "Hand-Release Push-Up",
            "sets": "2",
            "reps": "10",
            "duration": "",
            "rest": "45s",
            "machine": "none",
            "bodyweight": true,
            "effort": "RPE 6-7"
          },
          {
            "id": "pw32-act-4",
            "type": "exercise",
            "ref": "m3-plank",
            "label": "Plank",
            "sets": "2",
            "reps": "",
            "duration": "30 sec",
            "rest": "45s",
            "machine": "none",
            "mode": "time",
            "bodyweight": true
          }
        ]
      },
      "recovery": {
        "name": "Recovery",
        "items": [
          {
            "id": "pw32-rec-1",
            "type": "exercise",
            "ref": "",
            "label": "Cool-down Walk",
            "sets": "",
            "reps": "",
            "duration": "5 min",
            "rest": "",
            "machine": "none",
            "mode": "time"
          },
          {
            "id": "pw32-rec-2",
            "type": "drill",
            "ref": "rd",
            "label": "Recovery Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          },
          {
            "id": "pw32-rec-3",
            "type": "drill",
            "ref": "pmcs",
            "label": "PMCS Drill",
            "sets": "",
            "reps": "",
            "duration": "20-30 sec",
            "rest": ""
          }
        ]
      }
    }
  }
];

/* Bump when preset content changes so seedPresets() refreshes already-seeded
 * built-in sessions (and their plan-shape defaults) on next load. */
window.BR_PRESET_WORKOUTS_VERSION = 3;
