/* Complete structured versions of the built-in preset workouts.
 *
 * Every preset is a full session in the real Builder shape: preparation,
 * activity with sets/reps/duration/rest/machine (plus perside, superset and
 * effort where useful), and recovery. Notes carry Goal / How / Scaling /
 * Alternate / Safety so a Soldier can run the session without guesswork.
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
  }
];

/* Bump when preset content changes so seedPresets() refreshes already-seeded
 * built-in sessions (and their plan-shape defaults) on next load. */
window.BR_PRESET_WORKOUTS_VERSION = 2;
