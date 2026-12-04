/**
 * Pure logic for Subcategory 11: Fitness & Sports (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

function fmtSec(sec) {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}` : `${m}:${String(rem).padStart(2, '0')}`;
}

export function calcRunningPace({ distanceKm = 10, minutes = 50 }) {
  const d = reqNum(distanceKm, 'Distance (km)', { min: 0.1, max: 300 });
  const mins = reqNum(minutes, 'Elapsed time (minutes)', { min: 0.5, max: 3000 });
  const secPerKm = (mins * 60) / d;
  const secPerMile = secPerKm * 1.609344;
  return {
    pacePerKm: fmtSec(secPerKm),
    pacePerMile: fmtSec(secPerMile),
    est5k: fmtSec(secPerKm * 5),
    est10k: fmtSec(secPerKm * 10),
    estHalf: fmtSec(secPerKm * 21.0975),
    estMarathon: fmtSec(secPerKm * 42.195)
  };
}

export function calcOneRepMax({ weightLifted = 80, reps = 5 }) {
  const w = reqNum(weightLifted, 'Weight lifted', { min: 1, max: 1500 });
  const r = Math.round(reqNum(reps, 'Repetitions', { min: 1, max: 20 }));
  const epley = r === 1 ? w : w * (1 + r / 30);
  const brzycki = r === 1 ? w : w * (36 / (37 - r));
  const avg = (epley + brzycki) / 2;
  return {
    epley1Rm: Number(epley.toFixed(1)),
    brzycki1Rm: Number(brzycki.toFixed(1)),
    pct85: Number((avg * 0.85).toFixed(1)),
    pct75: Number((avg * 0.75).toFixed(1))
  };
}

export function calcHeartRateZones({ age = 30, restingHr = 62 }) {
  const a = reqNum(age, 'Age', { min: 10, max: 100 });
  const rest = reqNum(restingHr, 'Resting HR (bpm)', { min: 30, max: 120 });
  const maxHr = Math.round(208 - 0.7 * a);
  const hrr = maxHr - rest;
  const zone = (lo, hi) => `${Math.round(rest + hrr * lo)}–${Math.round(rest + hrr * hi)} bpm`;
  return {
    maxHr,
    zone2Easy: zone(0.6, 0.7),
    zone3Tempo: zone(0.7, 0.8),
    zone4Threshold: zone(0.8, 0.9),
    zone5Max: zone(0.9, 1.0)
  };
}

export function calcCyclingWattsKg({ ftpWatts = 240, weightKg = 72 }) {
  const w = reqNum(ftpWatts, 'FTP Watts', { min: 30, max: 1000 });
  const kg = reqNum(weightKg, 'Rider weight (kg)', { min: 30, max: 250 });
  const wkg = Number((w / kg).toFixed(2));
  const tier = wkg < 2.2 ? 'Recreational' : wkg < 3.2 ? 'Fitness / Cat 4' : wkg < 4.2 ? 'Competitive / Cat 2-3' : 'Elite / Cat 1+';
  return { wattsPerKg: wkg, tier };
}

export function calcCaloriesBurnedMet({ met = 8, weightKg = 70, durationMinutes = 45 }) {
  const m = reqNum(met, 'Activity MET value', { min: 1, max: 25 });
  const w = reqNum(weightKg, 'Body weight (kg)', { min: 20, max: 300 });
  const d = reqNum(durationMinutes, 'Duration (minutes)', { min: 1, max: 600 });
  const calories = Math.round(((m * 3.5 * w) / 200) * d);
  return { calories, caloriesPerMinute: Number((calories / d).toFixed(1)) };
}

export function estimateVo2MaxCooper({ distanceMeters = 2400 }) {
  const d = reqNum(distanceMeters, '12-minute run distance (meters)', { min: 600, max: 5000 });
  const vo2Max = Number(((d - 504.9) / 44.73).toFixed(1));
  return { vo2Max: Math.max(10, vo2Max) };
}

export function calcDotsStrengthScore({ bodyWeightKg = 80, totalLiftedKg = 500, sex = 'male' }) {
  const bw = reqNum(bodyWeightKg, 'Body weight (kg)', { min: 35, max: 250 });
  const tot = reqNum(totalLiftedKg, 'Total lifted (kg)', { min: 20, max: 1500 });
  const c = sex === 'female'
    ? [-57.96288, 13.6175032, -0.1126655495, 0.0005158568, -0.0000010706]
    : [-307.75076, 24.0900756, -0.1918759221, 0.0007391293, -0.000001093];
  const denom = c[0] + c[1] * bw + c[2] * bw ** 2 + c[3] * bw ** 3 + c[4] * bw ** 4;
  const dots = Number(((tot * 500) / Math.max(1, denom)).toFixed(2));
  return { dotsScore: dots, bodyweightRatio: Number((tot / bw).toFixed(2)) };
}

export function calcSwimCssPace({ time400mSeconds = 400, time200mSeconds = 185 }) {
  const t4 = reqNum(time400mSeconds, '400m time (seconds)', { min: 150, max: 1800 });
  const t2 = reqNum(time200mSeconds, '200m time (seconds)', { min: 60, max: 900 });
  if (t4 <= t2) throw new Error('400m time must exceed 200m time.');
  const cssSecPer100m = (t4 - t2) / 2;
  return { cssPer100m: fmtSec(cssSecPer100m), cssSeconds: Number(cssSecPer100m.toFixed(1)) };
}

export function calcStepsDistance({ steps = 10000, heightCm = 175 }) {
  const s = Math.round(reqNum(steps, 'Step count', { min: 1, max: 200000 }));
  const h = reqNum(heightCm, 'Height (cm)', { min: 80, max: 250 });
  const strideM = (h * 0.414) / 100;
  const distanceKm = Number(((s * strideM) / 1000).toFixed(2));
  const distanceMiles = Number((distanceKm * 0.621371).toFixed(2));
  return { strideCm: Number((strideM * 100).toFixed(1)), distanceKm, distanceMiles };
}

export function calcRaceHydration({ preWeightKg = 70, postWeightKg = 69.2, fluidDrunkMl = 500, durationHours = 1.5, sodiumMgPerLiter = 700 }) {
  const pre = reqNum(preWeightKg, 'Pre-exercise weight (kg)', { min: 25, max: 250 });
  const post = reqNum(postWeightKg, 'Post-exercise weight (kg)', { min: 25, max: 250 });
  const drunk = reqNum(fluidDrunkMl, 'Fluid consumed (ml)', { min: 0, max: 10000 });
  const hrs = reqNum(durationHours, 'Duration (hours)', { min: 0.25, max: 24 });
  const na = reqNum(sodiumMgPerLiter, 'Sweat sodium (mg/L)', { min: 200, max: 2000 });
  const sweatLiters = Math.max(0.05, (pre - post) + drunk / 1000);
  const sweatRateLPerHr = Number((sweatLiters / hrs).toFixed(2));
  const targetFluidMlPerHr = Math.round(sweatRateLPerHr * 750);
  const targetSodiumMgPerHr = Math.round(sweatRateLPerHr * na * 0.75);
  return { sweatRateLPerHr, targetFluidMlPerHr, targetSodiumMgPerHr };
}
