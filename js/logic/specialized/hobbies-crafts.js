/**
 * Pure domain logic for Hobbies & Crafts (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calc3dPrintFilamentCost({ modelGrams = 145, spoolPrice = 24, spoolWeightGrams = 1000, printHours = 5.5, printerWatts = 120, electricityRatePerKwh = 0.16, failWastePct = 10 }) {
  const g = reqNum(modelGrams, 'Sliced filament (g)', { min: 0.1, max: 100000 });
  const price = reqNum(spoolPrice, 'Spool price', { min: 0, max: 5000 });
  const spoolG = reqNum(spoolWeightGrams, 'Spool weight (g)', { min: 50, max: 20000 });
  const hrs = reqNum(printHours, 'Print duration (hours)', { min: 0.05, max: 1000 });
  const watts = reqNum(printerWatts, 'Printer avg power (W)', { min: 1, max: 5000 });
  const rate = reqNum(electricityRatePerKwh, 'Electricity $/kWh', { min: 0, max: 10 });
  const waste = reqNum(failWastePct, 'Support / failure margin (%)', { min: 0, max: 100 });
  const adjustedGrams = g * (1 + waste / 100);
  const materialCost = (adjustedGrams / spoolG) * price;
  const powerCost = ((watts * hrs) / 1000) * rate;
  return {
    adjustedFilamentGrams: Number(adjustedGrams.toFixed(1)),
    materialCost: Number(materialCost.toFixed(2)),
    powerCost: Number(powerCost.toFixed(2)),
    totalPrintCost: Number((materialCost + powerCost).toFixed(2))
  };
}

export function calcYarnYardageSkeins({ projectTotalYards = 1250, yardsPerSkein = 220, pricePerSkein = 9.5, safetyBufferPct = 10 }) {
  const total = reqNum(projectTotalYards, 'Pattern required yards', { min: 1, max: 1e6 });
  const perSkein = reqNum(yardsPerSkein, 'Yards per skein', { min: 1, max: 10000 });
  const price = reqNum(pricePerSkein, 'Price per skein', { min: 0, max: 1000 });
  const buf = reqNum(safetyBufferPct, 'Gauge swatch buffer (%)', { min: 0, max: 50 });
  const neededYards = total * (1 + buf / 100);
  const skeins = Math.ceil(neededYards / perSkein);
  return {
    bufferedYardage: Math.ceil(neededYards),
    skeinsToBuy: skeins,
    estimatedYarnCost: Number((skeins * price).toFixed(2))
  };
}

export function calcQuiltBindingBacking({ quiltWidthIn = 60, quiltLengthIn = 72, backingOverhangIn = 4, bindingStripWidthIn = 2.5, fabricWidthIn = 42 }) {
  const qw = reqNum(quiltWidthIn, 'Quilt top width (in)', { min: 6, max: 300 });
  const ql = reqNum(quiltLengthIn, 'Quilt top length (in)', { min: 6, max: 300 });
  const ovh = reqNum(backingOverhangIn, 'Longarm overhang / side (in)', { min: 0, max: 12 });
  const bw = reqNum(bindingStripWidthIn, 'Binding strip width (in)', { min: 1, max: 6 });
  const wof = reqNum(fabricWidthIn, 'Usable WOF fabric width (in)', { min: 20, max: 120 });
  const perimeter = 2 * (qw + ql) + 16;
  const stripsNeeded = Math.ceil(perimeter / wof);
  const bindingYardage = (stripsNeeded * bw) / 36;
  const backingWidthNeeded = qw + ovh * 2;
  const panels = Math.ceil(backingWidthNeeded / wof);
  const backingYardage = (panels * (ql + ovh * 2)) / 36;
  return {
    bindingStrips: stripsNeeded,
    bindingYards: Number(bindingYardage.toFixed(2)),
    backingPanels: panels,
    backingYards: Number(backingYardage.toFixed(2))
  };
}

export function calcResinHardenerRatio({ moldVolumeMl = 240, partARatio = 1, partBRatio = 1, wasteExtraPct = 8 }) {
  const vol = reqNum(moldVolumeMl, 'Mold volume (mL)', { min: 1, max: 1e6 });
  const rA = reqNum(partARatio, 'Resin Part A ratio', { min: 0.1, max: 100 });
  const rB = reqNum(partBRatio, 'Hardener Part B ratio', { min: 0.1, max: 100 });
  const extra = reqNum(wasteExtraPct, 'Cup coating buffer (%)', { min: 0, max: 50 });
  const totalVol = vol * (1 + extra / 100);
  const resinMl = totalVol * (rA / (rA + rB));
  const hardenerMl = totalVol * (rB / (rA + rB));
  return {
    totalBatchMl: Number(totalVol.toFixed(1)),
    partAResinMl: Number(resinMl.toFixed(1)),
    partBHardenerMl: Number(hardenerMl.toFixed(1))
  };
}

export function calcAquariumVolumeHeater({ lengthCm = 90, widthCm = 40, waterHeightCm = 42, targetRiseCelsius = 8 }) {
  const l = reqNum(lengthCm, 'Tank length (cm)', { min: 10, max: 1000 });
  const w = reqNum(widthCm, 'Tank width (cm)', { min: 10, max: 500 });
  const h = reqNum(waterHeightCm, 'Water fill height (cm)', { min: 5, max: 400 });
  const rise = reqNum(targetRiseCelsius, 'Temp boost above room (°C)', { min: 1, max: 25 });
  const liters = (l * w * h) / 1000;
  const usGallons = liters * 0.264172;
  const wattsNeeded = liters * (rise >= 10 ? 1.5 : 1.0);
  return {
    volumeLiters: Number(liters.toFixed(1)),
    volumeUsGallons: Number(usGallons.toFixed(1)),
    recommendedHeaterWatts: `${Math.ceil(wattsNeeded / 25) * 25}W`
  };
}

export function calcPhotoNdFilterShutter({ baseShutterSeconds = 0.01, ndStops = 6 }) {
  const base = reqNum(baseShutterSeconds, 'Unfiltered shutter speed (sec)', { min: 0.0001, max: 300 });
  const stops = reqNum(ndStops, 'ND filter stops (e.g. 3, 6, 10)', { min: 1, max: 20 });
  const factor = Math.pow(2, stops);
  const newSec = base * factor;
  return {
    lightReductionFactor: `ND${factor}`,
    newShutterSeconds: Number(newSec.toFixed(3)),
    exposureLabel: newSec >= 1 ? `${newSec.toFixed(2)} sec` : `1/${Math.round(1 / newSec)} sec`
  };
}

export function calcLaserCutMaterialCost({ sheetWidthMm = 600, sheetHeightMm = 300, sheetCost = 14, partAreaSqMm = 4800, kerfWasteFactorPct = 20, laserMinutes = 12, ratePerMinute = 0.35 }) {
  const sw = reqNum(sheetWidthMm, 'Sheet width (mm)', { min: 10, max: 5000 });
  const sh = reqNum(sheetHeightMm, 'Sheet height (mm)', { min: 10, max: 5000 });
  const sc = reqNum(sheetCost, 'Sheet price', { min: 0, max: 10000 });
  const pa = reqNum(partAreaSqMm, 'Design area (mm²)', { min: 1, max: sw * sh });
  const waste = reqNum(kerfWasteFactorPct, 'Nesting waste (%)', { min: 0, max: 80 });
  const mins = reqNum(laserMinutes, 'Laser run time (min)', { min: 0.1, max: 1440 });
  const rpm = reqNum(ratePerMinute, 'Machine rate / min', { min: 0, max: 100 });
  const usedShare = Math.min(1, (pa * (1 + waste / 100)) / (sw * sh));
  const matCost = sc * usedShare;
  const machCost = mins * rpm;
  return {
    materialCost: Number(matCost.toFixed(2)),
    machineTimeCost: Number(machCost.toFixed(2)),
    totalPartCost: Number((matCost + machCost).toFixed(2))
  };
}

export function calcLumberBoardFeet({ thicknessInches = 1.5, widthInches = 6, lengthFeet = 8, boardCount = 12, pricePerBoardFoot = 6.25 }) {
  const th = reqNum(thicknessInches, 'Thickness (inches)', { min: 0.25, max: 24 });
  const wi = reqNum(widthInches, 'Width (inches)', { min: 0.5, max: 60 });
  const lf = reqNum(lengthFeet, 'Board length (feet)', { min: 0.5, max: 100 });
  const cnt = Math.round(reqNum(boardCount, 'Quantity of boards', { min: 1, max: 10000 }));
  const price = reqNum(pricePerBoardFoot, 'Price per board foot', { min: 0, max: 1000 });
  const bfPerBoard = (th * wi * lf) / 12;
  const totalBf = bfPerBoard * cnt;
  return {
    boardFeetEach: Number(bfPerBoard.toFixed(2)),
    totalBoardFeet: Number(totalBf.toFixed(2)),
    estimatedLumberCost: Number((totalBf * price).toFixed(2))
  };
}

export function calcKilnFiringElectricity({ kilnVolts = 240, kilnAmps = 45, firingHours = 9.5, avgDutyCyclePct = 65, ratePerKwh = 0.15 }) {
  const v = reqNum(kilnVolts, 'Voltage (V)', { min: 100, max: 600 });
  const a = reqNum(kilnAmps, 'Max draw (Amps)', { min: 1, max: 200 });
  const hrs = reqNum(firingHours, 'Firing cycle (hours)', { min: 0.5, max: 72 });
  const duty = reqNum(avgDutyCyclePct, 'Avg relay duty cycle (%)', { min: 10, max: 100 });
  const rate = reqNum(ratePerKwh, 'Electricity $/kWh', { min: 0, max: 10 });
  const maxKw = (v * a) / 1000;
  const totalKwh = maxKw * hrs * (duty / 100);
  return {
    peakLoadKw: Number(maxKw.toFixed(2)),
    energyConsumedKwh: Number(totalKwh.toFixed(2)),
    firingElectricityCost: Number((totalKwh * rate).toFixed(2))
  };
}

export function calcCandleWaxFragrance({ totalCandleWeightGrams = 1000, fragranceLoadPct = 8 }) {
  const total = reqNum(totalCandleWeightGrams, 'Total finished weight (g)', { min: 10, max: 1e6 });
  const pct = reqNum(fragranceLoadPct, 'Fragrance oil load (%)', { min: 0, max: 20 });
  const waxGrams = total / (1 + pct / 100);
  const fragranceGrams = total - waxGrams;
  return {
    waxWeightGrams: Number(waxGrams.toFixed(1)),
    fragranceOilGrams: Number(fragranceGrams.toFixed(1)),
    actualLoadRatio: `${pct}% of wax weight`
  };
}
