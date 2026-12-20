"use strict";
/* Twelve offline training calculators for Battle Rhythm.
 *
 * Each calculator is a declarative descriptor: { id, name, blurb, fields[],
 * compute(values) -> { primary, detail, lines[] } }. The UI renders fields and
 * output generically, so adding a future calculator is data only. No DOM, no
 * network, no storage. Formulas are standard published training/health math
 * and deliberately conservative; outputs are estimates, not medical advice.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BR_CALCULATORS = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  function num(v) {
    var n = Number(String(v == null ? "" : v).replace(",", "."));
    return isFinite(n) ? n : NaN;
  }
  function round(v, places) {
    var p = Math.pow(10, places == null ? 1 : places);
    return Math.round(v * p) / p;
  }
  function fmt(v, unit) {
    var s = String(round(v, 1));
    return unit ? s + " " + unit : s;
  }
  function timeToSec(v) {
    var s = String(v == null ? "" : v).trim();
    if (/^\d+(\.\d+)?$/.test(s)) return Number(s) * 60; /* bare number = minutes */
    var parts = s.split(":").map(function (x) { return Number(x); });
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return NaN;
  }
  function secToHMS(sec) {
    var n = Math.max(0, Math.round(sec));
    var h = Math.floor(n / 3600), m = Math.floor((n % 3600) / 60), s = n % 60;
    if (h > 0) return h + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    return m + ":" + String(s).padStart(2, "0");
  }
  function err(msg) { return { primary: msg, detail: "", lines: [], error: true }; }

  var FORMULAS = {
    epley: function (w, r) { return w * (1 + r / 30); },
    brzycki: function (w, r) { return w * 36 / (37 - r); },
    lombardi: function (w, r) { return w * Math.pow(r, 0.1); }
  };
  var RPE_PCT = { 10: 100, 9.5: 97.5, 9: 95.5, 8.5: 93, 8: 90.5, 7.5: 88, 7: 85.5, 6.5: 83, 6: 80.5 };

  var CALCULATORS = [
    {
      id: "one-rm",
      name: "1RM estimator",
      blurb: "Estimate a one-rep max from a weight and rep count (Epley, Brzycki or Lombardi).",
      fields: [
        { id: "weight", label: "Weight lifted", type: "number", placeholder: "e.g. 185" },
        { id: "reps", label: "Reps completed", type: "number", placeholder: "e.g. 5", min: 1, max: 12 },
        { id: "formula", label: "Formula", type: "select", options: [
          { value: "epley", label: "Epley" }, { value: "brzycki", label: "Brzycki" }, { value: "lombardi", label: "Lombardi" }
        ], default: "epley" }
      ],
      compute: function (v) {
        var w = num(v.weight), r = num(v.reps);
        if (!(w > 0) || !(r >= 1)) return err("Enter a weight and reps.");
        if (r > 12) return err("Use 12 reps or fewer for a useful estimate.");
        var f = FORMULAS[v.formula] || FORMULAS.epley;
        var est = r === 1 ? w : f(w, r);
        var lines = Object.keys(FORMULAS).map(function (k) {
          return (k.charAt(0).toUpperCase() + k.slice(1)) + ": " + fmt(FORMULAS[k](w, Math.round(r)), "");
        });
        return { primary: fmt(est, "estimated 1RM"), detail: "From " + fmt(w) + " x " + Math.round(r) + " reps.", lines: lines };
      }
    },
    {
      id: "percent-1rm",
      name: "Percent of 1RM",
      blurb: "Turn a 1RM into a target load for a percentage, plus the classic rep/percent table.",
      fields: [
        { id: "oneRm", label: "1RM", type: "number", placeholder: "e.g. 225" },
        { id: "pct", label: "Percent", type: "number", placeholder: "e.g. 80", default: "80" }
      ],
      compute: function (v) {
        var rm = num(v.oneRm), pct = num(v.pct);
        if (!(rm > 0) || !(pct > 0 && pct <= 120)) return err("Enter a 1RM and a percent (1-120).");
        var load = rm * pct / 100;
        var lines = [95, 90, 85, 80, 75, 70, 65, 60].map(function (p) {
          return p + "% -> " + fmt(rm * p / 100, "");
        });
        return { primary: fmt(load, "target load"), detail: fmt(pct) + "% of " + fmt(rm) + ".", lines: lines };
      }
    },
    {
      id: "plate-load",
      name: "Plate loader",
      blurb: "Find plates per side for a target weight using your available plate sizes.",
      fields: [
        { id: "target", label: "Target total", type: "number", placeholder: "e.g. 225" },
        { id: "bar", label: "Bar weight", type: "number", placeholder: "e.g. 45", default: "45" },
        { id: "plates", label: "Plates (per side, largest first)", type: "text", placeholder: "45, 35, 25, 10, 5, 2.5", default: "45, 35, 25, 10, 5, 2.5" }
      ],
      compute: function (v) {
        var target = num(v.target), bar = num(v.bar);
        if (!(target > 0) || !(bar >= 0) || target < bar) return err("Enter a target at least as heavy as the bar.");
        var plates = String(v.plates || "").split(/[,\s]+/).map(num).filter(function (x) { return x > 0; })
          .sort(function (a, b) { return b - a; });
        if (!plates.length) return err("List at least one plate size.");
        var perSide = (target - bar) / 2;
        var left = perSide;
        var used = [];
        plates.forEach(function (p) {
          while (left + 1e-9 >= p) { used.push(p); left -= p; }
        });
        var loaded = bar + used.reduce(function (a, b) { return a + b; }, 0) * 2;
        var rem = target - loaded;
        var lines = used.length ? ["Per side: " + used.join(" + ")] : ["Bar only."];
        if (Math.abs(rem) > 0.01) lines.push("Closest loadable: " + fmt(loaded) + " (off by " + fmt(rem) + ")");
        return {
          primary: used.length ? used.join(" + ") + " per side" : "Bar only",
          detail: fmt(loaded, "total") + (Math.abs(rem) > 0.01 ? ", nearest to " + fmt(target) : ""),
          lines: lines
        };
      }
    },
    {
      id: "warmup-ramp",
      name: "Warm-up ramp",
      blurb: "Build a five-step warm-up from an empty bar up to the working weight.",
      fields: [
        { id: "target", label: "Working weight", type: "number", placeholder: "e.g. 225" },
        { id: "bar", label: "Bar weight", type: "number", placeholder: "e.g. 45", default: "45" },
        { id: "inc", label: "Rounding increment", type: "number", placeholder: "e.g. 5", default: "5" }
      ],
      compute: function (v) {
        var target = num(v.target), bar = num(v.bar), inc = num(v.inc) || 5;
        if (!(target > 0) || !(bar > 0) || target < bar) return err("Enter a working weight at least as heavy as the bar.");
        if (!(inc > 0)) return err("Increment must be positive.");
        function snap(x) { return round(Math.round(x / inc) * inc, 2); }
        var pcts = [0.4, 0.55, 0.7, 0.82, 0.9];
        var reps = ["8-10", "6", "5", "3", "2"];
        var rows = [{ load: bar, reps: "8-10", pct: "bar" }];
        var prev = bar;
        pcts.forEach(function (p, i) {
          var load = Math.max(bar, snap(target * p));
          if (load <= prev) load = prev + inc;
          if (load >= target) load = Math.max(prev + inc, snap(target - inc));
          if (load >= target) return;
          rows.push({ load: load, reps: reps[i], pct: Math.round(p * 100) + "%" });
          prev = load;
        });
        rows.push({ load: target, reps: "work", pct: "100%" });
        return {
          primary: rows.length + "-step ramp to " + fmt(target),
          detail: "Rounded to " + fmt(inc) + ".",
          lines: rows.map(function (r) { return fmt(r.load) + " x " + r.reps + " (" + r.pct + ")"; })
        };
      }
    },
    {
      id: "volume",
      name: "Volume & tonnage",
      blurb: "Total volume for a set scheme (weight x reps x sets).",
      fields: [
        { id: "weight", label: "Weight", type: "number", placeholder: "e.g. 135", default: "135" },
        { id: "reps", label: "Reps per set", type: "number", placeholder: "e.g. 8", default: "8" },
        { id: "sets", label: "Sets", type: "number", placeholder: "e.g. 3", default: "3" }
      ],
      compute: function (v) {
        var w = num(v.weight), r = num(v.reps), s = num(v.sets);
        if (!(w >= 0) || !(r > 0) || !(s > 0)) return err("Enter weight (0 for bodyweight), reps and sets.");
        return {
          primary: fmt(w * r * s, "volume"),
          detail: s + " x " + r + " reps at " + fmt(w) + ".",
          lines: ["Total reps: " + Math.round(r * s), "Load x reps x sets = " + round(w * r * s, 1)]
        };
      }
    },
    {
      id: "rpe-rir",
      name: "RPE / RIR converter",
      blurb: "Translate RPE and RIR and estimate the load at a target RPE.",
      fields: [
        { id: "rpe", label: "RPE (6-10)", type: "number", placeholder: "e.g. 8", default: "8" },
        { id: "oneRm", label: "1RM (optional)", type: "number", placeholder: "e.g. 225" }
      ],
      compute: function (v) {
        var rpe = num(v.rpe);
        if (!(rpe >= 6 && rpe <= 10)) return err("Enter RPE between 6 and 10.");
        var rir = round(10 - rpe, 1);
        var pct = RPE_PCT[rpe] || (100 - (10 - rpe) * 5);
        var lines = [
          "RPE " + rpe + " = RIR " + rir,
          "Approx. intensity: " + pct + "% of 1RM"
        ];
        var rm = num(v.oneRm);
        if (rm > 0) lines.push("Suggested load: " + fmt(rm * pct / 100));
        return { primary: "RIR " + rir, detail: "RPE " + rpe + " is about " + pct + "% of 1RM.", lines: lines };
      }
    },
    {
      id: "pace",
      name: "Run pace",
      blurb: "Convert a distance and time into per-mile / per-km pace.",
      fields: [
        { id: "distance", label: "Distance", type: "number", placeholder: "e.g. 2" },
        { id: "unit", label: "Distance unit", type: "select", options: [{ value: "mi", label: "Miles" }, { value: "km", label: "Kilometers" }], default: "mi" },
        { id: "time", label: "Time (mm:ss or h:mm:ss)", type: "text", placeholder: "e.g. 15:30" }
      ],
      compute: function (v) {
        var d = num(v.distance), sec = timeToSec(v.time);
        if (!(d > 0) || !(sec > 0)) return err("Enter a distance and a time like 15:30.");
        var unit = v.unit === "km" ? "km" : "mi";
        var paceSec = sec / d;
        var other = unit === "mi" ? d * 1.609344 : d / 1.609344;
        var otherPace = sec / other;
        var otherUnit = unit === "mi" ? "km" : "mi";
        return {
          primary: secToHMS(paceSec) + " /" + unit,
          detail: "Speed: " + round(3600 / paceSec, 1) + " " + unit + "/h.",
          lines: ["Overall time: " + secToHMS(sec), "Also: " + secToHMS(otherPace) + " /" + otherUnit, "Speed: " + round(3600 / paceSec, 1) + " " + unit + "/h"]
        };
      }
    },
    {
      id: "split-time",
      name: "Goal split time",
      blurb: "Time for a distance at a target pace (e.g. AFT 2-mile goal).",
      fields: [
        { id: "distance", label: "Distance", type: "number", placeholder: "e.g. 2" },
        { id: "unit", label: "Unit", type: "select", options: [{ value: "mi", label: "Miles" }, { value: "km", label: "Kilometers" }], default: "mi" },
        { id: "pace", label: "Pace (mm:ss per unit)", type: "text", placeholder: "e.g. 7:45" }
      ],
      compute: function (v) {
        var d = num(v.distance), pace = timeToSec(v.pace);
        if (!(d > 0) || !(pace > 0)) return err("Enter a distance and a pace like 7:45.");
        var unit = v.unit === "km" ? "km" : "mi";
        var total = d * pace;
        var lines = ["Distance: " + fmt(d) + " " + unit, "Pace: " + secToHMS(pace) + " /" + unit];
        if (unit === "mi") lines.push("2-mile: " + secToHMS(2 * pace));
        return { primary: secToHMS(total), detail: fmt(d) + " " + unit + " at " + secToHMS(pace) + " /" + unit + ".", lines: lines };
      }
    },
    {
      id: "body-fat",
      name: "Army body fat (tape)",
      blurb: "U.S. Army circumference method (AR 600-9): height, neck, waist (and hip for women).",
      fields: [
        { id: "sex", label: "Sex", type: "select", options: [{ value: "male", label: "Male" }, { value: "female", label: "Female" }], default: "male" },
        { id: "height", label: "Height (inches)", type: "number", placeholder: "e.g. 70" },
        { id: "neck", label: "Neck (inches)", type: "number", placeholder: "e.g. 15" },
        { id: "waist", label: "Waist (inches)", type: "number", placeholder: "e.g. 34" },
        { id: "hip", label: "Hip (inches, women)", type: "number", placeholder: "e.g. 38" }
      ],
      compute: function (v) {
        var h = num(v.height), n = num(v.neck), w = num(v.waist), hip = num(v.hip);
        if (!(h > 0) || !(n > 0) || !(w > n)) return err("Enter height, neck and waist (waist > neck).");
        var bf;
        if (v.sex === "female") {
          if (!(hip > 0)) return err("Enter hip circumference.");
          bf = 86.010 * Math.log10(w + hip - n) - 70.041 * Math.log10(h) + 36.76;
        } else {
          bf = 86.010 * Math.log10(w - n) - 70.041 * Math.log10(h) + 36.76;
        }
        if (!isFinite(bf) || bf < 0) return err("Check the measurements.");
        return {
          primary: round(bf, 1) + "% body fat",
          detail: "Estimate from circumference measurements; official screening uses the current AR 600-9 procedure.",
          lines: ["Height " + fmt(h) + " in, neck " + fmt(n) + " in, waist " + fmt(w) + " in" + (v.sex === "female" ? ", hip " + fmt(hip) + " in" : "")]
        };
      }
    },
    {
      id: "bmi",
      name: "BMI",
      blurb: "Body mass index from height and weight. A screening number, not a fitness score.",
      fields: [
        { id: "weight", label: "Weight", type: "number", placeholder: "e.g. 180" },
        { id: "height", label: "Height", type: "number", placeholder: "e.g. 70" },
        { id: "unit", label: "Units", type: "select", options: [
          { value: "imperial", label: "lb / inches" }, { value: "metric", label: "kg / cm" }
        ], default: "imperial" }
      ],
      compute: function (v) {
        var w = num(v.weight), h = num(v.height);
        if (!(w > 0) || !(h > 0)) return err("Enter weight and height.");
        var bmi = v.unit === "metric" ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
        var cat = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal" : bmi < 30 ? "Overweight" : "Obese";
        return {
          primary: round(bmi, 1) + " BMI",
          detail: cat + " (standard adult screening bands). Muscle mass can make BMI misleading.",
          lines: ["Category: " + cat]
        };
      }
    },
    {
      id: "hydration",
      name: "Daily hydration",
      blurb: "Rough daily fluid target from body weight, plus extra for hard training.",
      fields: [
        { id: "weight", label: "Body weight (lb)", type: "number", placeholder: "e.g. 180" },
        { id: "hours", label: "Training hours today", type: "number", placeholder: "e.g. 1", default: "1" }
      ],
      compute: function (v) {
        var w = num(v.weight), h = num(v.hours) || 0;
        if (!(w > 0) || h < 0) return err("Enter body weight and training hours.");
        var baseOz = w * 0.5;
        var extraOz = h * 12;
        return {
          primary: fmt(baseOz + extraOz, "oz/day"),
          detail: "About " + fmt((baseOz + extraOz) / 128, "gallons") + " (base " + fmt(baseOz) + " oz + " + fmt(extraOz) + " oz training).",
          lines: ["Base: 0.5 oz per lb body weight", "Training: about 12 oz per hour", "Hot weather or heavy sweating: add more and monitor urine color"]
        };
      }
    },
    {
      id: "unit-convert",
      name: "Unit converter",
      blurb: "Convert lb <-> kg, mile <-> km, inches <-> cm.",
      fields: [
        { id: "kind", label: "Conversion", type: "select", options: [
          { value: "lb-kg", label: "lb to kg" }, { value: "kg-lb", label: "kg to lb" },
          { value: "mi-km", label: "miles to km" }, { value: "km-mi", label: "km to miles" },
          { value: "in-cm", label: "inches to cm" }, { value: "cm-in", label: "cm to inches" }
        ], default: "lb-kg" },
        { id: "value", label: "Value", type: "number", placeholder: "e.g. 225" }
      ],
      compute: function (v) {
        var x = num(v.value);
        if (!isFinite(x)) return err("Enter a value.");
        var kind = v.kind || "lb-kg";
        var factors = {
          "lb-kg": [0.45359237, "kg"], "kg-lb": [2.20462262, "lb"],
          "mi-km": [1.609344, "km"], "km-mi": [0.621371192, "mi"],
          "in-cm": [2.54, "cm"], "cm-in": [0.393700787, "in"]
        };
        var f = factors[kind] || factors["lb-kg"];
        var out = x * f[0];
        return { primary: fmt(out, f[1]), detail: fmt(x) + " -> " + fmt(out, f[1]), lines: ["Factor: " + f[0]] };
      }
    },
    {
      id: "ffmi",
      name: "FFMI",
      blurb: "Estimate Fat-Free Mass Index and the height-normalized FFMI from weight, height and body fat.",
      fields: [
        { id: "weight", label: "Body weight (kg)", type: "number", placeholder: "e.g. 80" },
        { id: "height", label: "Height (cm)", type: "number", placeholder: "e.g. 180" },
        { id: "bodyFat", label: "Body fat %", type: "number", placeholder: "e.g. 15" }
      ],
      compute: function (v) {
        var w = num(v.weight), h = num(v.height), bf = num(v.bodyFat);
        if (!(w > 0) || !(h > 0) || !(bf > 0) || bf >= 70) return err("Enter weight, height and a body fat % between 0 and 70.");
        var hm = h / 100;
        var lean = w * (1 - bf / 100);
        var raw = lean / (hm * hm);
        var normalized = raw + 6.1 * (1.8 - hm);
        return {
          primary: fmt(normalized, "normalized FFMI"),
          detail: "Lean mass " + fmt(lean, "kg") + " from " + fmt(w, "kg") + " at " + fmt(bf, "%") + " body fat.",
          lines: ["Raw FFMI: " + fmt(raw), "Height: " + fmt(hm, "m"), "Normalized FFMI adjusts raw FFMI to a 1.8 m reference height"]
        };
      }
    },
    {
      id: "wilks",
      name: "Wilks score",
      blurb: "Estimate a Wilks powerlifting score from bodyweight and total lifted.",
      fields: [
        { id: "sex", label: "Sex", type: "select", options: [{ value: "male", label: "Male" }, { value: "female", label: "Female" }], default: "male" },
        { id: "bodyweight", label: "Body weight (kg)", type: "number", placeholder: "e.g. 90" },
        { id: "total", label: "Total lifted (kg)", type: "number", placeholder: "e.g. 500", default: "" }
      ],
      compute: function (v) {
        var bw = num(v.bodyweight), total = num(v.total);
        if (!(bw >= 30 && bw <= 300) || !(total > 0)) return err("Enter body weight (30-300 kg) and a positive total.");
        var sex = v.sex === "female" ? "female" : "male";
        var coef = sex === "female"
          ? [594.31747775582, -27.23842536447, 0.82112226871, -0.00930733913, 0.00004731582, -0.00000009054]
          : [-216.0475144, 16.2606339, -0.002388645, -0.00113732, 0.00000701863, -0.00000001291];
        var x = bw, denom = 0, pow = 1;
        for (var i = 0; i < coef.length; i++) { denom += coef[i] * pow; pow *= x; }
        if (!(denom > 0)) return err("Body weight is outside the supported Wilks range.");
        var score = total * 500 / denom;
        return {
          primary: fmt(score, "Wilks points"),
          detail: "Total " + fmt(total, "kg") + " at " + fmt(bw, "kg") + " bodyweight (" + sex + ").",
          lines: ["Wilks score = total x 500 / polynomial(bodyweight)", "Higher is better; compare within the same sex and formula version"]
        };
      }
    },
    {
      id: "macros",
      name: "Macro split",
      blurb: "Turn daily calories and macro percentages into grams of protein, carbs and fat.",
      fields: [
        { id: "calories", label: "Daily calories", type: "number", placeholder: "e.g. 2000", default: "2000" },
        { id: "proteinPct", label: "Protein %", type: "number", placeholder: "e.g. 30", default: "30" },
        { id: "carbsPct", label: "Carbs %", type: "number", placeholder: "e.g. 40", default: "40" },
        { id: "fatPct", label: "Fat %", type: "number", placeholder: "e.g. 30", default: "30" }
      ],
      compute: function (v) {
        var cal = num(v.calories), p = num(v.proteinPct), c = num(v.carbsPct), f = num(v.fatPct);
        if (!(cal > 0) || !(p >= 0) || !(c >= 0) || !(f >= 0)) return err("Enter calories and non-negative macro percentages.");
        if (Math.abs((p + c + f) - 100) > 1) return err("Protein, carbs and fat percentages must add up to 100.");
        var pg = cal * p / 100 / 4, cg = cal * c / 100 / 4, fg = cal * f / 100 / 9;
        return {
          primary: "P " + fmt(pg, "g") + " / C " + fmt(cg, "g") + " / F " + fmt(fg, "g"),
          detail: fmt(cal, "kcal") + " split " + fmt(p) + "/" + fmt(c) + "/" + fmt(f) + " (protein/carbs/fat).",
          lines: ["Protein: " + fmt(pg, "g") + " (" + fmt(cal * p / 100, "kcal") + ")", "Carbs: " + fmt(cg, "g") + " (" + fmt(cal * c / 100, "kcal") + ")", "Fat: " + fmt(fg, "g") + " (" + fmt(cal * f / 100, "kcal") + ")"]
        };
      }
    },
    {
      id: "protein",
      name: "Protein target",
      blurb: "Estimate a daily protein target from body weight and training goal.",
      fields: [
        { id: "weight", label: "Body weight", type: "number", placeholder: "e.g. 180" },
        { id: "unit", label: "Unit", type: "select", options: [{ value: "lb", label: "Pounds (lb)" }, { value: "kg", label: "Kilograms (kg)" }], default: "lb" },
        { id: "goal", label: "Goal", type: "select", options: [
          { value: "general", label: "General fitness (0.7 g/lb)" },
          { value: "strength", label: "Strength training (0.8 g/lb)" },
          { value: "cut", label: "High volume / cut (1.0 g/lb)" }
        ], default: "strength" }
      ],
      compute: function (v) {
        var w = num(v.weight);
        if (!(w > 0)) return err("Enter body weight.");
        var lb = v.unit === "kg" ? w * 2.20462262 : w;
        var goal = v.goal || "strength";
        var factor = goal === "general" ? 0.7 : goal === "cut" ? 1.0 : 0.8;
        var grams = lb * factor;
        return {
          primary: fmt(grams, "g protein/day"),
          detail: "About " + fmt(grams / 4, "g") + " per meal across 4 meals (" + fmt(factor) + " g/lb body weight).",
          lines: ["Common range: 0.7-1.0 g per lb body weight", "Spread protein across 3-5 meals", "Individual needs vary; not medical advice"]
        };
      }
    }
  ];

  function byId(id) {
    for (var i = 0; i < CALCULATORS.length; i++) if (CALCULATORS[i].id === id) return CALCULATORS[i];
    return null;
  }
  function compute(id, values) {
    var c = byId(id);
    if (!c) return err("Unknown calculator.");
    return c.compute(values || {});
  }

  return {
    CALCULATORS: CALCULATORS,
    byId: byId,
    compute: compute,
    timeToSec: timeToSec,
    secToHMS: secToHMS
  };
});
