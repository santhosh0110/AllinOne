/**
 * Pure logic for Subcategory 12: Family & Children (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcBabyFeeding({ babyWeightKg = 5.5, feedingsPerDay = 8 }) {
  const w = reqNum(babyWeightKg, 'Baby weight (kg)', { min: 1.5, max: 20 });
  const feeds = Math.round(reqNum(feedingsPerDay, 'Feedings / day', { min: 2, max: 16 }));
  const dailyMl = Math.round(Math.min(1000, w * 150));
  const perFeedMl = Math.round(dailyMl / feeds);
  return { dailyMl, perFeedMl, dailyOz: Number((dailyMl / 29.5735).toFixed(1)) };
}

export function calcDiaperBudget({ diapersPerDay = 7, pricePerDiaper = 0.28 }) {
  const dpd = reqNum(diapersPerDay, 'Diapers / day', { min: 1, max: 20 });
  const price = reqNum(pricePerDiaper, 'Cost per diaper', { min: 0, max: 10 });
  const monthlyCount = Math.round(dpd * 30);
  return {
    monthlyCount,
    monthlyCost: Number((monthlyCount * price).toFixed(2)),
    yearlyCost: Number((dpd * 365 * price).toFixed(2))
  };
}

export function predictChildHeight({ fatherCm = 178, motherCm = 165, childSex = 'boy' }) {
  const f = reqNum(fatherCm, 'Father height (cm)', { min: 120, max: 230 });
  const m = reqNum(motherCm, 'Mother height (cm)', { min: 120, max: 230 });
  const predictedCm = Number((((f + m) + (childSex === 'boy' ? 13 : -13)) / 2).toFixed(1));
  const totalIn = predictedCm / 2.54;
  const ft = Math.floor(totalIn / 12);
  const inches = Math.round(totalIn % 12);
  return { predictedCm, predictedFtIn: `${ft}'${inches}"`, rangeCm: `${(predictedCm - 8.5).toFixed(1)}–${(predictedCm + 8.5).toFixed(1)} cm` };
}

export function calcKidsAllowance({ pointsEarned = 18, ratePerPoint = 0.5, savePercent = 25 }) {
  const pts = reqNum(pointsEarned, 'Chore points earned', { min: 0, max: 1000 });
  const rate = reqNum(ratePerPoint, 'Payout per point', { min: 0, max: 100 });
  const savePct = reqNum(savePercent, 'Savings jar (%)', { min: 0, max: 100 });
  const totalPayout = Number((pts * rate).toFixed(2));
  const savingsAmount = Number(((totalPayout * savePct) / 100).toFixed(2));
  const spendAmount = Number((totalPayout - savingsAmount).toFixed(2));
  return { totalPayout, savingsAmount, spendAmount };
}

const ACTIVITIES = {
  young: {
    indoor: ['Build a living-room pillow fort', 'Finger-paint animal masks', 'Indoor treasure hunt with 5 clues', 'Play dough kitchen challenge'],
    outdoor: ['Sidewalk chalk obstacle course', 'Backyard bug & leaf scavenger hunt', 'Bubble-chasing relay', 'Water-bucket sponge race']
  },
  tween: {
    indoor: ['Cook a homemade pizza together', 'Board game tournament', 'Origami paper crane workshop', 'Build a cardboard marble run'],
    outdoor: ['Family photo-walk bingo', 'Bike ride & picnic', 'Frisbee target challenge', 'Stargazing constellation check']
  }
};

export function pickScreenFreeActivity({ ageGroup = 'young', setting = 'indoor' }, randomFn = null) {
  const pool = (ACTIVITIES[ageGroup] || ACTIVITIES.young)[setting] || ACTIVITIES.young.indoor;
  let idx = 0;
  if (typeof randomFn === 'function') {
    idx = Math.floor(randomFn() * pool.length) % pool.length;
  } else if (globalThis.crypto && typeof globalThis.crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buf);
    idx = buf[0] % pool.length;
  }
  return { activity: pool[idx], poolSize: pool.length };
}

export function estimateCollegeSavings({ childAge = 4, targetAge = 18, goalAmount = 60000, currentSaved = 5000, annualReturnPct = 6 }) {
  const age = reqNum(childAge, 'Child current age', { min: 0, max: 17 });
  const tgt = reqNum(targetAge, 'College start age', { min: age + 1, max: 25 });
  const goal = reqNum(goalAmount, 'Target college fund', { min: 100, max: 1e7 });
  const cur = reqNum(currentSaved, 'Current savings', { min: 0, max: goal });
  const rate = reqNum(annualReturnPct, 'Expected annual return (%)', { min: 0, max: 20 });

  const months = Math.round((tgt - age) * 12);
  const r = rate / 12 / 100;
  let monthlyNeeded;
  if (r === 0) {
    monthlyNeeded = Math.max(0, goal - cur) / months;
  } else {
    const fvCurrent = cur * Math.pow(1 + r, months);
    const shortfall = Math.max(0, goal - fvCurrent);
    monthlyNeeded = shortfall / ((Math.pow(1 + r, months) - 1) / r);
  }
  return { yearsLeft: tgt - age, monthlyNeeded: Number(monthlyNeeded.toFixed(2)) };
}

export function balanceFamilyChores({ totalWeeklyMinutes = 240, adults = 2, teens = 1, kids = 1 }) {
  const mins = reqNum(totalWeeklyMinutes, 'Total weekly chore minutes', { min: 10, max: 3000 });
  const a = Math.round(reqNum(adults, 'Adults', { min: 1, max: 10 }));
  const t = Math.round(reqNum(teens, 'Teens', { min: 0, max: 10 }));
  const k = Math.round(reqNum(kids, 'Younger kids', { min: 0, max: 10 }));
  const units = a * 2 + t * 1.2 + k * 0.6;
  const perUnit = mins / units;
  return {
    adultMinutes: Math.round(perUnit * 2),
    teenMinutes: t > 0 ? Math.round(perUnit * 1.2) : 0,
    kidMinutes: k > 0 ? Math.round(perUnit * 0.6) : 0
  };
}

export function calcBabysitterPay({ hours = 4.5, baseHourlyRate = 18, extraChildren = 1, extraChildHourly = 3, overtimeAfterHours = 8 }) {
  const hrs = reqNum(hours, 'Hours worked', { min: 0.25, max: 24 });
  const base = reqNum(baseHourlyRate, 'Base hourly rate', { min: 0, max: 500 });
  const extra = Math.round(reqNum(extraChildren, 'Extra children', { min: 0, max: 10 }));
  const extraRate = reqNum(extraChildHourly, 'Extra child rate / hr', { min: 0, max: 100 });
  const otCap = reqNum(overtimeAfterHours, 'Overtime threshold (hrs)', { min: 1, max: 24 });
  const effRate = base + extra * extraRate;
  const regHrs = Math.min(hrs, otCap);
  const otHrs = Math.max(0, hrs - otCap);
  const totalPay = Number((regHrs * effRate + otHrs * effRate * 1.5).toFixed(2));
  return { effectiveHourlyRate: effRate, totalPay };
}

export function calcChildGrowthSummary({ ageMonths = 60, weightKg = 18, heightCm = 110 }) {
  const mos = Math.round(reqNum(ageMonths, 'Age (months)', { min: 1, max: 228 }));
  const w = reqNum(weightKg, 'Weight (kg)', { min: 2, max: 180 });
  const hM = reqNum(heightCm, 'Height (cm)', { min: 45, max: 220 }) / 100;
  const bmi = Number((w / (hM * hM)).toFixed(1));
  return { ageYears: Number((mos / 12).toFixed(1)), bmi, note: 'Compare child BMI against age- and sex-specific CDC/WHO percentile charts with your pediatrician.' };
}

export function planSchoolSupplyBudget({ students = 2, backpackCost = 35, stationeryCost = 45, uniformCost = 60 }) {
  const count = Math.round(reqNum(students, 'Number of children', { min: 1, max: 20 }));
  const perChild =
    reqNum(backpackCost, 'Backpack cost / child', { min: 0, max: 1000 }) +
    reqNum(stationeryCost, 'Stationery & books / child', { min: 0, max: 2000 }) +
    reqNum(uniformCost, 'Uniform & shoes / child', { min: 0, max: 2000 });
  return { perChild: Number(perChild.toFixed(2)), totalBudget: Number((perChild * count).toFixed(2)) };
}
