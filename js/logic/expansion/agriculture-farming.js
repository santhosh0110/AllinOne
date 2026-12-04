/**
 * Pure logic for Subcategory 19: Agriculture & Farming (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcSeedRate({ areaHectares = 5, baseRateKgPerHa = 80, germinationPct = 90 }) {
  const ha = reqNum(areaHectares, 'Field area (hectares)', { min: 0.01, max: 100000 });
  const rate = reqNum(baseRateKgPerHa, 'Target seed rate (kg/ha)', { min: 0.1, max: 5000 });
  const germ = reqNum(germinationPct, 'Seed germination (%)', { min: 10, max: 100 });
  const adjustedRate = rate / (germ / 100);
  const totalSeedKg = Number((ha * adjustedRate).toFixed(1));
  return { adjustedRateKgPerHa: Number(adjustedRate.toFixed(1)), totalSeedKg };
}

export function calcFertilizerNpk({ bagWeightKg = 50, nPct = 20, pPct = 10, kPct = 10, bagCount = 10 }) {
  const bw = reqNum(bagWeightKg, 'Bag weight (kg)', { min: 1, max: 2000 });
  const n = reqNum(nPct, 'Nitrogen N (%)', { min: 0, max: 100 });
  const p = reqNum(pPct, 'Phosphorus P2O5 (%)', { min: 0, max: 100 });
  const k = reqNum(kPct, 'Potassium K2O (%)', { min: 0, max: 100 });
  const bags = reqNum(bagCount, 'Number of bags', { min: 1, max: 100000 });
  const totalKg = bw * bags;
  return {
    totalFertilizerKg: totalKg,
    nitrogenKg: Number(((totalKg * n) / 100).toFixed(2)),
    phosphorusKg: Number(((totalKg * p) / 100).toFixed(2)),
    potassiumKg: Number(((totalKg * k) / 100).toFixed(2))
  };
}

export function convertCropYield({ value = 4500, unit = 'kg_ha' }) {
  const v = reqNum(value, 'Yield value', { min: 0, max: 1e6 });
  let kgHa;
  if (unit === 'kg_ha') kgHa = v;
  else if (unit === 't_ha') kgHa = v * 1000;
  else if (unit === 't_acre') kgHa = v * 1000 * 2.47105;
  else throw new Error('Unsupported yield unit.');
  return {
    kgPerHectare: Number(kgHa.toFixed(1)),
    tonsPerHectare: Number((kgHa / 1000).toFixed(3)),
    tonsPerAcre: Number((kgHa / 1000 / 2.47105).toFixed(3))
  };
}

export function calcIrrigationVolume({ areaHectares = 2, depthMm = 25, efficiencyPct = 85 }) {
  const ha = reqNum(areaHectares, 'Field area (hectares)', { min: 0.01, max: 100000 });
  const mm = reqNum(depthMm, 'Irrigation depth (mm)', { min: 1, max: 500 });
  const eff = reqNum(efficiencyPct, 'System efficiency (%)', { min: 20, max: 100 });
  const netCubicMeters = ha * 10000 * (mm / 1000);
  const grossCubicMeters = netCubicMeters / (eff / 100);
  return {
    grossCubicMeters: Number(grossCubicMeters.toFixed(1)),
    grossLiters: Math.round(grossCubicMeters * 1000)
  };
}

export function convertFarmLandArea({ value = 1, unit = 'acre' }) {
  const v = reqNum(value, 'Land area', { min: 0, max: 1e8 });
  const sqmMap = {
    sqm: 1,
    sqft: 0.092903,
    acre: 4046.8564,
    hectare: 10000,
    bigha_std: 2529.285
  };
  const sqm = v * (sqmMap[unit] || 4046.8564);
  return {
    acres: Number((sqm / sqmMap.acre).toFixed(4)),
    hectares: Number((sqm / sqmMap.hectare).toFixed(4)),
    bighaStandard: Number((sqm / sqmMap.bigha_std).toFixed(3)),
    sqMeters: Math.round(sqm)
  };
}

export function calcLivestockRation({ headCount = 25, avgBodyWeightKg = 500, dryMatterPct = 2.5 }) {
  const heads = Math.round(reqNum(headCount, 'Animal count', { min: 1, max: 50000 }));
  const bw = reqNum(avgBodyWeightKg, 'Avg animal weight (kg)', { min: 5, max: 2000 });
  const dmPct = reqNum(dryMatterPct, 'Daily dry matter (% of BW)', { min: 0.5, max: 6 });
  const dailyTotalKg = Number((heads * bw * (dmPct / 100)).toFixed(1));
  return { dailyTotalKg, monthlyTons: Number(((dailyTotalKg * 30) / 1000).toFixed(2)) };
}

export function calcGrainMoistureShrink({ wetWeightKg = 10000, initialMoisturePct = 20, targetMoisturePct = 14 }) {
  const wet = reqNum(wetWeightKg, 'Wet harvest weight (kg)', { min: 1, max: 1e8 });
  const m1 = reqNum(initialMoisturePct, 'Initial moisture (%)', { min: 5, max: 50 });
  const m2 = reqNum(targetMoisturePct, 'Target dry moisture (%)', { min: 5, max: 35 });
  if (m2 >= m1) return { dryWeightKg: wet, shrinkLossKg: 0 };
  const dry = Number((wet * ((100 - m1) / (100 - m2))).toFixed(1));
  return { dryWeightKg: dry, shrinkLossKg: Number((wet - dry).toFixed(1)) };
}

export function calcGreenhouseHeatingBtu({ surfaceAreaSqFt = 1200, tempDiffF = 35, heatLossFactor = 1.1 }) {
  const area = reqNum(surfaceAreaSqFt, 'Glazing surface area (sq ft)', { min: 20, max: 500000 });
  const delta = reqNum(tempDiffF, 'Indoor vs Outdoor Temp Diff (°F)', { min: 1, max: 120 });
  const u = reqNum(heatLossFactor, 'Cover U-value (Single=1.1, Double Poly=0.7)', { min: 0.3, max: 2.0 });
  const btuPerHour = Math.round(area * delta * u);
  return { btuPerHour, kwEquivalent: Number((btuPerHour / 3412.14).toFixed(2)) };
}

export function calcSprayerTankMix({ fieldAreaHa = 8, sprayVolumeLPerHa = 150, productRateMlPerHa = 500, tankCapacityLiters = 400 }) {
  const area = reqNum(fieldAreaHa, 'Area (hectares)', { min: 0.05, max: 100000 });
  const vol = reqNum(sprayVolumeLPerHa, 'Carrier water rate (L/ha)', { min: 10, max: 2000 });
  const prod = reqNum(productRateMlPerHa, 'Product rate (ml/ha)', { min: 1, max: 50000 });
  const tank = reqNum(tankCapacityLiters, 'Tank capacity (L)', { min: 5, max: 20000 });
  const totalWaterL = area * vol;
  const totalProductL = Number(((area * prod) / 1000).toFixed(2));
  const tankFills = Number((totalWaterL / tank).toFixed(2));
  return { totalWaterL: Math.round(totalWaterL), totalProductL, tankFills };
}

export function countPlantingRows({ plotLengthM = 50, plotWidthM = 20, rowSpacingM = 1.2, plantSpacingM = 0.5 }) {
  const l = reqNum(plotLengthM, 'Plot length (m)', { min: 0.5, max: 10000 });
  const w = reqNum(plotWidthM, 'Plot width (m)', { min: 0.5, max: 10000 });
  const rs = reqNum(rowSpacingM, 'Row spacing (m)', { min: 0.1, max: 50 });
  const ps = reqNum(plantSpacingM, 'In-row plant spacing (m)', { min: 0.05, max: 50 });
  const rows = Math.floor(w / rs) + 1;
  const plantsPerRow = Math.floor(l / ps) + 1;
  return { rows, plantsPerRow, totalPlants: rows * plantsPerRow };
}
