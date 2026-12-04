/**
 * Pure logic for Subcategory 2: Home Management (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcElectricityCost({ watts, hoursPerDay, ratePerKwh }) {
  const w = reqNum(watts, 'Appliance wattage (W)', { min: 1, max: 50000 });
  const h = reqNum(hoursPerDay, 'Hours per day', { min: 0, max: 24 });
  const r = reqNum(ratePerKwh, 'Electricity rate per kWh', { min: 0, max: 100 });
  const dailyKwh = Number(((w * h) / 1000).toFixed(3));
  const monthlyKwh = Number((dailyKwh * 30).toFixed(2));
  const yearlyKwh = Number((dailyKwh * 365).toFixed(1));
  return {
    dailyKwh,
    monthlyKwh,
    yearlyKwh,
    monthlyCost: Number((monthlyKwh * r).toFixed(2)),
    yearlyCost: Number((yearlyKwh * r).toFixed(2))
  };
}

export function calcRoomArea({ length, width, height = 9, deductionsArea = 20 }) {
  const l = reqNum(length, 'Room length', { min: 1, max: 500 });
  const w = reqNum(width, 'Room width', { min: 1, max: 500 });
  const h = reqNum(height, 'Ceiling height', { min: 1, max: 100 });
  const ded = reqNum(deductionsArea, 'Doors/windows deduction area', { min: 0, max: 10000 });
  const floorArea = Number((l * w).toFixed(2));
  const perimeter = Number((2 * (l + w)).toFixed(2));
  const grossWallArea = Number((perimeter * h).toFixed(2));
  const netWallArea = Number(Math.max(0, grossWallArea - ded).toFixed(2));
  return { floorArea, perimeter, grossWallArea, netWallArea };
}

export function calcPaintCoverage({ wallAreaSqFt, coats = 2, coveragePerLiter = 110 }) {
  const area = reqNum(wallAreaSqFt, 'Net wall area (sq ft)', { min: 1, max: 100000 });
  const c = Math.round(reqNum(coats, 'Number of coats', { min: 1, max: 6 }));
  const cov = reqNum(coveragePerLiter, 'Coverage per liter (sq ft)', { min: 10, max: 500 });
  const litersExact = (area * c) / cov;
  const litersRounded = Math.ceil(litersExact);
  const gallons = Number((litersExact / 3.78541).toFixed(2));
  return { totalSqFtPainted: Number((area * c).toFixed(1)), litersExact: Number(litersExact.toFixed(2)), litersRounded, gallons };
}

export function calcAcTonnage({ roomAreaSqFt, sunExposure = 'moderate', occupants = 2 }) {
  const area = reqNum(roomAreaSqFt, 'Room area (sq ft)', { min: 40, max: 5000 });
  const occ = Math.round(reqNum(occupants, 'Occupants', { min: 1, max: 50 }));
  let btu = area * 25;
  if (sunExposure === 'high') btu *= 1.15;
  else if (sunExposure === 'low') btu *= 0.92;
  if (occ > 2) btu += (occ - 2) * 600;
  const roundedBtu = Math.ceil(btu / 1000) * 1000;
  const tons = Number((roundedBtu / 12000).toFixed(2));
  return { recommendedBtu: roundedBtu, tonnage: tons };
}

export function calcWaterTankVolume({ shape = 'cylinder', diameterOrLength, width = 1, height }) {
  const d = reqNum(diameterOrLength, shape === 'cylinder' ? 'Diameter (m)' : 'Length (m)', { min: 0.1, max: 50 });
  const h = reqNum(height, 'Height / depth (m)', { min: 0.1, max: 50 });
  let cubicMeters;
  if (shape === 'cylinder') {
    const r = d / 2;
    cubicMeters = Math.PI * r * r * h;
  } else {
    const w = reqNum(width, 'Width (m)', { min: 0.1, max: 50 });
    cubicMeters = d * w * h;
  }
  const liters = Math.round(cubicMeters * 1000);
  const gallons = Math.round(liters * 0.264172);
  return { cubicMeters: Number(cubicMeters.toFixed(3)), liters, gallons };
}

export function calcSolarSizing({ monthlyKwh, sunHoursPerDay = 5, panelWatts = 400 }) {
  const kwh = reqNum(monthlyKwh, 'Monthly electricity (kWh)', { min: 10, max: 50000 });
  const sun = reqNum(sunHoursPerDay, 'Peak sun hours/day', { min: 1, max: 12 });
  const pw = reqNum(panelWatts, 'Panel wattage (W)', { min: 100, max: 1000 });
  const dailyKwh = kwh / 30;
  const systemKw = Number((dailyKwh / (sun * 0.8)).toFixed(2));
  const panelCount = Math.ceil((systemKw * 1000) / pw);
  return { systemKw, panelCount, estimatedMonthlyGenKwh: Math.round(panelCount * (pw / 1000) * sun * 0.8 * 30) };
}

export function calcLaundryCost({ loadsPerWeek = 4, kwhPerLoad = 1.2, electricityRate = 0.15, detergentPerLoad = 0.25, waterLitersPerLoad = 55 }) {
  const loads = reqNum(loadsPerWeek, 'Loads per week', { min: 1, max: 50 });
  const kwh = reqNum(kwhPerLoad, 'kWh per load', { min: 0.1, max: 10 });
  const rate = reqNum(electricityRate, 'Electricity rate', { min: 0, max: 50 });
  const det = reqNum(detergentPerLoad, 'Detergent cost per load', { min: 0, max: 20 });
  const water = reqNum(waterLitersPerLoad, 'Water liters per load', { min: 10, max: 300 });
  const monthlyLoads = Number((loads * 4.33).toFixed(1));
  const monthlyCost = Number((monthlyLoads * (kwh * rate + det)).toFixed(2));
  const yearlyCost = Number((monthlyCost * 12).toFixed(2));
  const monthlyWaterLiters = Math.round(monthlyLoads * water);
  return { monthlyLoads, monthlyCost, yearlyCost, monthlyWaterLiters };
}

const SHELF_LIFE_DAYS = {
  milk: { fridge: 7, freezer: 90, pantry: 0 },
  cooked_meat: { fridge: 4, freezer: 90, pantry: 0 },
  raw_poultry: { fridge: 2, freezer: 270, pantry: 0 },
  eggs: { fridge: 28, freezer: 365, pantry: 0 },
  leafy_greens: { fridge: 5, freezer: 240, pantry: 1 },
  bread: { fridge: 7, freezer: 90, pantry: 5 }
};

export function planFridgeStorage({ item = 'cooked_meat', storageZone = 'fridge', startDate = '2026-12-04' }) {
  const dt = new Date(`${startDate}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) throw new Error('Enter a valid storage start date.');
  const profile = SHELF_LIFE_DAYS[item] || SHELF_LIFE_DAYS.cooked_meat;
  const days = profile[storageZone] ?? 0;
  if (days === 0) {
    return { safeDays: 0, useByDate: 'Not recommended at room temperature', warning: 'Store in refrigerator or freezer for food safety.' };
  }
  const expiry = new Date(dt.getTime() + days * 86400000);
  return { safeDays: days, useByDate: expiry.toISOString().slice(0, 10), warning: 'Always inspect for odor or spoilage before eating.' };
}

export function estimateMovingBoxes({ bedrooms = 2, householdSize = 2, packingStyle = 'standard' }) {
  const beds = Math.round(reqNum(bedrooms, 'Bedrooms', { min: 1, max: 12 }));
  const people = Math.round(reqNum(householdSize, 'Household members', { min: 1, max: 15 }));
  const factor = packingStyle === 'minimalist' ? 0.8 : packingStyle === 'heavy' ? 1.3 : 1;
  const smallBoxes = Math.round((beds * 8 + people * 4) * factor);
  const mediumBoxes = Math.round((beds * 6 + people * 3) * factor);
  const largeBoxes = Math.round((beds * 3 + people * 2) * factor);
  const totalBoxes = smallBoxes + mediumBoxes + largeBoxes;
  const tapeRolls = Math.max(2, Math.ceil(totalBoxes / 15));
  return { smallBoxes, mediumBoxes, largeBoxes, totalBoxes, tapeRolls };
}

export function calcRentToIncome({ monthlyNetIncome, monthlyRent, monthlyUtilities = 150 }) {
  const inc = reqNum(monthlyNetIncome, 'Monthly net income', { min: 1, max: 1e9 });
  const rent = reqNum(monthlyRent, 'Monthly rent', { min: 0, max: 1e9 });
  const util = reqNum(monthlyUtilities, 'Monthly utilities', { min: 0, max: 1e8 });
  const rentPercent = Number(((rent / inc) * 100).toFixed(1));
  const totalHousingPercent = Number((((rent + util) / inc) * 100).toFixed(1));
  const recommendedMaxRent = Number((inc * 0.3).toFixed(2));
  const status = rentPercent <= 30 ? 'Within 30% guideline' : rentPercent <= 40 ? 'Moderately stretched' : 'High housing burden (>40%)';
  return { rentPercent, totalHousingPercent, recommendedMaxRent, status };
}
