/**
 * Pure logic for Subcategory 10: Health & Wellness (10 tools).
 * All results are educational estimates, not medical diagnosis or advice.
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcBmi({ weightKg = 70, heightCm = 175 }) {
  const w = reqNum(weightKg, 'Weight (kg)', { min: 15, max: 350 });
  const h = reqNum(heightCm, 'Height (cm)', { min: 80, max: 250 }) / 100;
  const bmi = Number((w / (h * h)).toFixed(1));
  const category = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy Weight' : bmi < 30 ? 'Overweight' : 'Obesity';
  return {
    bmi,
    category,
    healthyMinKg: Number((18.5 * h * h).toFixed(1)),
    healthyMaxKg: Number((24.9 * h * h).toFixed(1))
  };
}

export function calcBmrTdee({ sex = 'male', age = 30, weightKg = 72, heightCm = 175, activityMultiplier = 1.55 }) {
  const a = reqNum(age, 'Age', { min: 15, max: 100 });
  const w = reqNum(weightKg, 'Weight (kg)', { min: 25, max: 350 });
  const h = reqNum(heightCm, 'Height (cm)', { min: 100, max: 250 });
  const mult = reqNum(activityMultiplier, 'Activity factor', { min: 1.1, max: 2.5 });
  const bmr = 10 * w + 6.25 * h - 5 * a + (sex === 'female' ? -161 : 5);
  const tdee = Math.round(bmr * mult);
  return { bmr: Math.round(bmr), tdee, mildLossCalories: Math.max(1200, tdee - 400) };
}

export function calcIdealBodyWeight({ sex = 'male', heightCm = 175 }) {
  const hCm = reqNum(heightCm, 'Height (cm)', { min: 130, max: 230 });
  const inchesOver5Ft = Math.max(0, hCm / 2.54 - 60);
  const devineKg = Number(((sex === 'female' ? 45.5 : 50) + 2.3 * inchesOver5Ft).toFixed(1));
  const robinsonKg = Number(((sex === 'female' ? 49 : 52) + (sex === 'female' ? 1.7 : 1.9) * inchesOver5Ft).toFixed(1));
  return { devineKg, robinsonKg };
}

export function calcNavyBodyFat({ sex = 'male', heightCm = 175, neckCm = 38, waistCm = 84, hipCm = 95 }) {
  const h = reqNum(heightCm, 'Height (cm)', { min: 120, max: 240 });
  const neck = reqNum(neckCm, 'Neck (cm)', { min: 20, max: 70 });
  const waist = reqNum(waistCm, 'Waist (cm)', { min: 40, max: 200 });
  let bf;
  if (sex === 'female') {
    const hip = reqNum(hipCm, 'Hip (cm)', { min: 50, max: 200 });
    if (waist + hip <= neck) throw new Error('Waist + hip must exceed neck circumference.');
    bf = 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.221 * Math.log10(h)) - 450;
  } else {
    if (waist <= neck) throw new Error('Waist must exceed neck circumference.');
    bf = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(h)) - 450;
  }
  return { bodyFatPercent: Number(Math.max(2, Math.min(60, bf)).toFixed(1)) };
}

export function calcWaistToHeight({ waistCm = 82, heightCm = 175 }) {
  const w = reqNum(waistCm, 'Waist (cm)', { min: 40, max: 200 });
  const h = reqNum(heightCm, 'Height (cm)', { min: 80, max: 250 });
  const ratio = Number((w / h).toFixed(3));
  const status = ratio < 0.4 ? 'Below 0.40' : ratio < 0.5 ? 'Healthy (<0.50)' : ratio < 0.6 ? 'Elevated (0.50–0.59)' : 'High (≥0.60)';
  return { ratio, maxRecommendedWaistCm: Number((h * 0.5).toFixed(1)), status };
}

export function recommendSleepTarget({ ageYears = 28 }) {
  const age = reqNum(ageYears, 'Age (years)', { min: 1, max: 110 });
  let range = '7–9 hours';
  if (age <= 2) range = '11–14 hours';
  else if (age <= 5) range = '10–13 hours';
  else if (age <= 13) range = '9–11 hours';
  else if (age <= 17) range = '8–10 hours';
  else if (age >= 65) range = '7–8 hours';
  return { age, recommendedRange: range };
}

export function calcCaffeineClearance({ caffeineMg = 200, hoursElapsed = 5, bedtimeTargetMg = 50 }) {
  const mg = reqNum(caffeineMg, 'Caffeine consumed (mg)', { min: 1, max: 2000 });
  const hrs = reqNum(hoursElapsed, 'Hours since intake', { min: 0, max: 48 });
  const tgt = reqNum(bedtimeTargetMg, 'Target cutoff level (mg)', { min: 5, max: 200 });
  const halfLife = 5;
  const remainingMg = Number((mg * Math.pow(0.5, hrs / halfLife)).toFixed(1));
  const hoursToCutoff = mg <= tgt ? 0 : Number((halfLife * Math.log2(mg / tgt)).toFixed(1));
  return { remainingMg, hoursToCutoff };
}

export function estimateWidmarkBac({ alcoholGrams = 28, weightKg = 70, sex = 'male', hoursSinceFirstDrink = 2 }) {
  const alc = reqNum(alcoholGrams, 'Pure alcohol (g)', { min: 1, max: 400 });
  const w = reqNum(weightKg, 'Weight (kg)', { min: 30, max: 250 });
  const hrs = reqNum(hoursSinceFirstDrink, 'Hours elapsed', { min: 0, max: 24 });
  const r = sex === 'female' ? 0.55 : 0.68;
  const rawBac = (alc / (w * 1000 * r)) * 100 - 0.015 * hrs;
  const bac = Number(Math.max(0, rawBac).toFixed(3));
  const hoursToZero = Number((bac / 0.015).toFixed(1));
  return { bac, hoursToZero };
}

export function calcDueDate({ lmpDate = '2026-09-01', cycleDays = 28 }) {
  const dt = new Date(`${lmpDate}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) throw new Error('Enter a valid Last Menstrual Period date.');
  const cycle = Math.round(reqNum(cycleDays, 'Cycle length (days)', { min: 20, max: 45 }));
  const dueMs = dt.getTime() + (280 + (cycle - 28)) * 86400000;
  return { estimatedDueDate: new Date(dueMs).toISOString().slice(0, 10), gestationTotalDays: 280 + (cycle - 28) };
}

export function calcBreathingCadence({ pattern = 'box', cycles = 6 }) {
  const c = Math.round(reqNum(cycles, 'Breathing cycles', { min: 1, max: 60 }));
  const map = {
    box: { label: '4-4-4-4 Box Breathing', inhale: 4, hold1: 4, exhale: 4, hold2: 4 },
    '478': { label: '4-7-8 Relaxation', inhale: 4, hold1: 7, exhale: 8, hold2: 0 },
    coherent: { label: '5-5 Coherent Breathing', inhale: 5, hold1: 0, exhale: 5, hold2: 0 }
  };
  const cfg = map[pattern] || map.box;
  const secPerCycle = cfg.inhale + cfg.hold1 + cfg.exhale + cfg.hold2;
  const totalSeconds = secPerCycle * c;
  return { patternLabel: cfg.label, secPerCycle, totalSeconds, minutes: Number((totalSeconds / 60).toFixed(1)) };
}
