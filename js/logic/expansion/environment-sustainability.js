/**
 * Pure logic for Subcategory 17: Environment & Sustainability (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

const COMMUTE_KG_PER_KM = { petrol_car: 0.192, hybrid_car: 0.11, ev: 0.055, bus: 0.089, train: 0.041, bike_walk: 0 };

export function calcCommuteCo2({ oneWayKm = 15, daysPerWeek = 5, mode = 'petrol_car' }) {
  const km = reqNum(oneWayKm, 'One-way distance (km)', { min: 0.1, max: 500 });
  const days = reqNum(daysPerWeek, 'Days / week', { min: 1, max: 7 });
  const factor = COMMUTE_KG_PER_KM[mode] ?? 0.192;
  const yearlyKm = km * 2 * days * 48;
  const yearlyCo2Kg = Number((yearlyKm * factor).toFixed(1));
  const evComparisonKg = Number((yearlyKm * COMMUTE_KG_PER_KM.ev).toFixed(1));
  return { yearlyKm: Math.round(yearlyKm), yearlyCo2Kg, evComparisonKg };
}

export function estimateFlightCo2({ distanceKm = 1500, passengers = 1, cabinClass = 'economy' }) {
  const d = reqNum(distanceKm, 'Flight distance (km)', { min: 50, max: 25000 });
  const pax = Math.round(reqNum(passengers, 'Passengers', { min: 1, max: 50 }));
  const mult = cabinClass === 'business' ? 2.2 : cabinClass === 'first' ? 3.0 : 1.0;
  const factorKgPerKm = d < 1500 ? 0.155 : 0.115;
  const co2Kg = Number((d * factorKgPerKm * mult * pax).toFixed(1));
  return { co2Kg, treeYearsToOffset: Number((co2Kg / 21).toFixed(1)) };
}

export function calcWaterFootprint({ showerMinutes = 8, people = 3, laundryLoadsPerWeek = 4 }) {
  const mins = reqNum(showerMinutes, 'Avg shower minutes / person', { min: 1, max: 60 });
  const ppl = Math.round(reqNum(people, 'Household people', { min: 1, max: 20 }));
  const loads = reqNum(laundryLoadsPerWeek, 'Laundry loads / week', { min: 0, max: 40 });
  const showerLitersDay = ppl * mins * 9;
  const laundryLitersDay = (loads * 55) / 7;
  const basicOtherDay = ppl * 35;
  const dailyLiters = Math.round(showerLitersDay + laundryLitersDay + basicOtherDay);
  return { dailyLiters, monthlyLiters: dailyLiters * 30, perPersonDaily: Math.round(dailyLiters / ppl) };
}

export function calcLedSavings({ bulbCount = 12, oldWatts = 60, ledWatts = 9, hoursPerDay = 5, ratePerKwh = 0.15 }) {
  const count = Math.round(reqNum(bulbCount, 'Number of bulbs', { min: 1, max: 500 }));
  const oldW = reqNum(oldWatts, 'Old bulb watts', { min: 1, max: 500 });
  const ledW = reqNum(ledWatts, 'LED bulb watts', { min: 1, max: 200 });
  const hrs = reqNum(hoursPerDay, 'Hours / day', { min: 0.1, max: 24 });
  const rate = reqNum(ratePerKwh, 'Electricity rate / kWh', { min: 0, max: 50 });
  const savedKwhYear = Number((((oldW - ledW) * count * hrs * 365) / 1000).toFixed(1));
  return { savedKwhYear, moneySavedYear: Number((savedKwhYear * rate).toFixed(2)), co2SavedKg: Number((savedKwhYear * 0.4).toFixed(1)) };
}

export function calcSolarCo2Offset({ annualKwhGenerated = 4800, gridEmissionKgPerKwh = 0.42 }) {
  const kwh = reqNum(annualKwhGenerated, 'Annual solar generation (kWh)', { min: 10, max: 1e7 });
  const factor = reqNum(gridEmissionKgPerKwh, 'Grid emission factor (kg CO2/kWh)', { min: 0.05, max: 1.5 });
  const co2AvoidedKg = Number((kwh * factor).toFixed(1));
  return { co2AvoidedKg, matureTreesEquivalent: Math.round(co2AvoidedKg / 21) };
}

export function calcPlasticBottleSavings({ bottlesPerWeek = 7, bottlePrice = 1.25 }) {
  const bpw = reqNum(bottlesPerWeek, 'Disposable bottles / week', { min: 1, max: 200 });
  const price = reqNum(bottlePrice, 'Price / bottle', { min: 0, max: 50 });
  const yearlyBottles = Math.round(bpw * 52);
  return {
    yearlyBottles,
    plasticKgAvoided: Number((yearlyBottles * 0.015).toFixed(1)),
    yearlyMoneySaved: Number((yearlyBottles * price).toFixed(2))
  };
}

export function calcCompostRatio({ greenBuckets = 2, brownBuckets = 4 }) {
  const g = reqNum(greenBuckets, 'Green nitrogen buckets (scraps/grass)', { min: 0.1, max: 1000 });
  const b = reqNum(brownBuckets, 'Brown carbon buckets (dry leaves/cardboard)', { min: 0.1, max: 1000 });
  // Typical greens ~15:1, browns ~60:1
  const cnRatio = Number(((g * 15 + b * 60) / (g + b)).toFixed(1));
  const status = cnRatio < 25 ? 'Too wet/nitrogen-rich — add more browns' : cnRatio > 35 ? 'Too dry/carbon-heavy — add greens' : 'Optimal composting range (25:1–35:1)';
  return { cnRatio: `${cnRatio}:1`, status };
}

export function calcRainwaterHarvesting({ roofAreaSqM = 120, annualRainfallMm = 800, runoffCoefficient = 0.85 }) {
  const area = reqNum(roofAreaSqM, 'Roof catchment area (m²)', { min: 1, max: 100000 });
  const rain = reqNum(annualRainfallMm, 'Annual rainfall (mm)', { min: 1, max: 15000 });
  const coeff = reqNum(runoffCoefficient, 'Runoff efficiency (0.5–0.95)', { min: 0.3, max: 0.98 });
  const litersPerYear = Math.round(area * rain * coeff);
  return { litersPerYear, cubicMeters: Number((litersPerYear / 1000).toFixed(1)), monthlyAvgLiters: Math.round(litersPerYear / 12) };
}

export function calcPaperTreesSaved({ sheetsSavedPerMonth = 500 }) {
  const sheets = reqNum(sheetsSavedPerMonth, 'Sheets saved / month', { min: 1, max: 1e7 });
  const yearlySheets = Math.round(sheets * 12);
  // ~8,333 standard sheets per mature tree
  return {
    yearlySheets,
    treesSaved: Number((yearlySheets / 8333).toFixed(2)),
    waterSavedLiters: Math.round(yearlySheets * 0.35)
  };
}

export function calcStandbyPhantomLoad({ idleWattsTotal = 45, idleHoursPerDay = 20, ratePerKwh = 0.15 }) {
  const w = reqNum(idleWattsTotal, 'Combined standby power (Watts)', { min: 1, max: 5000 });
  const hrs = reqNum(idleHoursPerDay, 'Idle hours / day', { min: 1, max: 24 });
  const rate = reqNum(ratePerKwh, 'Electricity rate / kWh', { min: 0, max: 50 });
  const yearlyKwh = Number(((w * hrs * 365) / 1000).toFixed(1));
  return { yearlyKwh, yearlyCost: Number((yearlyKwh * rate).toFixed(2)) };
}
