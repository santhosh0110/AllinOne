/**
 * Pure domain logic for Logistics & Supply Chain (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcContainerLoadCbm({ cartonLengthCm = 50, cartonWidthCm = 40, cartonHeightCm = 35, cartonCount = 260, containerType = '40gp' }) {
  const l = reqNum(cartonLengthCm, 'Carton length (cm)', { min: 1, max: 1200 });
  const w = reqNum(cartonWidthCm, 'Carton width (cm)', { min: 1, max: 500 });
  const h = reqNum(cartonHeightCm, 'Carton height (cm)', { min: 1, max: 500 });
  const qty = Math.round(reqNum(cartonCount, 'Carton quantity', { min: 1, max: 1e6 }));
  const capacities = { '20gp': 33.2, '40gp': 67.7, '40hc': 76.3 };
  const capCbm = capacities[containerType] || 67.7;
  const cartonCbm = (l * w * h) / 1e6;
  const totalCbm = cartonCbm * qty;
  return {
    cartonCbm: Number(cartonCbm.toFixed(4)),
    totalShipmentCbm: Number(totalCbm.toFixed(2)),
    utilizationPct: Number(((totalCbm / capCbm) * 100).toFixed(1)),
    containersNeeded: Math.ceil(totalCbm / capCbm)
  };
}

export function calcPalletTiHi({ palletLengthCm = 120, palletWidthCm = 100, boxLengthCm = 40, boxWidthCm = 25, boxHeightCm = 25, maxStackHeightCm = 150 }) {
  const pl = reqNum(palletLengthCm, 'Pallet length (cm)', { min: 20, max: 400 });
  const pw = reqNum(palletWidthCm, 'Pallet width (cm)', { min: 20, max: 400 });
  const bl = reqNum(boxLengthCm, 'Box length (cm)', { min: 1, max: pl });
  const bw = reqNum(boxWidthCm, 'Box width (cm)', { min: 1, max: pw });
  const bh = reqNum(boxHeightCm, 'Box height (cm)', { min: 1, max: 300 });
  const maxH = reqNum(maxStackHeightCm, 'Max load height (cm)', { min: bh, max: 400 });
  const rotA = Math.floor(pl / bl) * Math.floor(pw / bw);
  const rotB = Math.floor(pl / bw) * Math.floor(pw / bl);
  const ti = Math.max(rotA, rotB);
  const hi = Math.floor(maxH / bh);
  return {
    casesPerLayerTi: ti,
    layersHighHi: hi,
    totalCasesPerPallet: ti * hi,
    footprintOrientation: rotA >= rotB ? 'Standard alignment' : 'Rotated 90° optimal'
  };
}

export function calcAirOceanChargeable({ totalVolumeCbm = 2.4, grossWeightKg = 310, mode = 'air' }) {
  const cbm = reqNum(totalVolumeCbm, 'Total volume (CBM)', { min: 0.001, max: 1e6 });
  const kg = reqNum(grossWeightKg, 'Actual weight (kg)', { min: 0.1, max: 1e8 });
  const factor = mode === 'courier' ? 200 : mode === 'air' ? 167 : 1000;
  const volWeightKg = cbm * factor;
  const chargeableKg = Math.max(kg, volWeightKg);
  return {
    volumetricWeightKg: Number(volWeightKg.toFixed(1)),
    chargeableWeightKg: Number(chargeableKg.toFixed(1)),
    billingBasis: volWeightKg > kg ? 'Volumetric / Dimensional Weight' : 'Actual Gross Weight'
  };
}

export function calcOtifPerformance({ totalShipments = 450, onTimeShipments = 428, inFullShipments = 435 }) {
  const tot = reqNum(totalShipments, 'Total orders shipped', { min: 1, max: 1e9 });
  const onTime = reqNum(onTimeShipments, 'Delivered on time', { min: 0, max: tot });
  const inFull = reqNum(inFullShipments, 'Delivered in full', { min: 0, max: tot });
  const otPct = (onTime / tot) * 100;
  const ifPct = (inFull / tot) * 100;
  const combinedOtifPct = (otPct / 100) * (ifPct / 100) * 100;
  return {
    onTimePct: Number(otPct.toFixed(2)),
    inFullPct: Number(ifPct.toFixed(2)),
    otifScorePct: Number(combinedOtifPct.toFixed(2))
  };
}

export function calcLeadTimeSafetyBuffer({ avgDailyDemand = 24, maxDailyDemand = 34, avgLeadDays = 10, maxLeadDays = 15 }) {
  const dAvg = reqNum(avgDailyDemand, 'Average daily demand', { min: 0.1, max: 1e6 });
  const dMax = reqNum(maxDailyDemand, 'Peak daily demand', { min: dAvg, max: 1e7 });
  const lAvg = reqNum(avgLeadDays, 'Average lead time (days)', { min: 0.1, max: 365 });
  const lMax = reqNum(maxLeadDays, 'Max lead time (days)', { min: lAvg, max: 365 });
  const safetyStock = Math.ceil(dMax * lMax - dAvg * lAvg);
  const reorderPoint = Math.ceil(dAvg * lAvg + safetyStock);
  return {
    safetyStockUnits: safetyStock,
    reorderPointUnits: reorderPoint,
    leadDemandUnits: Math.ceil(dAvg * lAvg)
  };
}

export function calcFreightAllocation({ totalFreightBill = 1850, skuWeightKg = 180, totalShipmentWeightKg = 1200, skuUnits = 300 }) {
  const bill = reqNum(totalFreightBill, 'Total freight invoice', { min: 0, max: 1e9 });
  const skuW = reqNum(skuWeightKg, 'SKU group weight (kg)', { min: 0.01, max: 1e8 });
  const totW = reqNum(totalShipmentWeightKg, 'Total shipment weight (kg)', { min: skuW, max: 1e9 });
  const units = reqNum(skuUnits, 'Units in SKU group', { min: 1, max: 1e8 });
  const allocatedCost = bill * (skuW / totW);
  return {
    allocatedSkuFreight: Number(allocatedCost.toFixed(2)),
    freightPerUnit: Number((allocatedCost / units).toFixed(4)),
    freightPerKg: Number((bill / totW).toFixed(4))
  };
}

export function calcFleetRouteCost({ distanceKm = 680, fuelKmPerLiter = 3.6, fuelPricePerLiter = 1.45, driverRatePerKm = 0.42, tollsAndFees = 48 }) {
  const km = reqNum(distanceKm, 'Route distance (km)', { min: 1, max: 1e6 });
  const kml = reqNum(fuelKmPerLiter, 'Truck efficiency (km/L)', { min: 0.2, max: 100 });
  const fp = reqNum(fuelPricePerLiter, 'Diesel price / liter', { min: 0.01, max: 100 });
  const drv = reqNum(driverRatePerKm, 'Driver & wear / km', { min: 0, max: 500 });
  const tolls = reqNum(tollsAndFees, 'Tolls & bridge fees', { min: 0, max: 1e6 });
  const fuelCost = (km / kml) * fp;
  const totalTripCost = fuelCost + km * drv + tolls;
  return {
    litersNeeded: Number((km / kml).toFixed(1)),
    fuelCost: Number(fuelCost.toFixed(2)),
    totalTripCost: Number(totalTripCost.toFixed(2)),
    costPerKm: Number((totalTripCost / km).toFixed(2))
  };
}

export function calcDockDetentionFee({ totalDockMinutes = 195, freeMinutesAllowed = 120, hourlyDetentionRate = 85 }) {
  const total = reqNum(totalDockMinutes, 'Total dock dwell (minutes)', { min: 0, max: 10080 });
  const free = reqNum(freeMinutesAllowed, 'Free time grace (minutes)', { min: 0, max: 1440 });
  const rate = reqNum(hourlyDetentionRate, 'Detention fee / hour', { min: 0, max: 10000 });
  const billableMinutes = Math.max(0, total - free);
  const feeDue = (billableMinutes / 60) * rate;
  return {
    billableMinutes,
    billableHours: Number((billableMinutes / 60).toFixed(2)),
    detentionFeeDue: Number(feeDue.toFixed(2))
  };
}

export function calcServiceLevelSafetyStock({ serviceLevelPct = 95, demandStdDevDaily = 8, leadTimeDays = 9 }) {
  const zTable = { 90: 1.282, 95: 1.645, 98: 2.054, 99: 2.326 };
  const pct = Number(serviceLevelPct);
  const z = zTable[pct] || 1.645;
  const sigma = reqNum(demandStdDevDaily, 'Daily demand std deviation', { min: 0.01, max: 1e6 });
  const lead = reqNum(leadTimeDays, 'Lead time (days)', { min: 0.1, max: 365 });
  const safetyStock = Math.ceil(z * sigma * Math.sqrt(lead));
  return {
    zScoreUsed: z,
    recommendedSafetyStock: safetyStock,
    cycleServiceTarget: `${pct}%`
  };
}

export function calcCustomsLandedFreight({ cifValue = 12500, hsDutyPct = 6.5, importVatPct = 15, brokerageFee = 145 }) {
  const cif = reqNum(cifValue, 'CIF cargo value', { min: 1, max: 1e10 });
  const dutyPct = reqNum(hsDutyPct, 'HS tariff duty (%)', { min: 0, max: 100 });
  const vatPct = reqNum(importVatPct, 'Import VAT / GST (%)', { min: 0, max: 100 });
  const broker = reqNum(brokerageFee, 'Customs brokerage & port fee', { min: 0, max: 1e7 });
  const customsDuty = (cif * dutyPct) / 100;
  const importVat = ((cif + customsDuty) * vatPct) / 100;
  return {
    customsDuty: Number(customsDuty.toFixed(2)),
    importVat: Number(importVat.toFixed(2)),
    totalLandedCost: Number((cif + customsDuty + importVat + broker).toFixed(2))
  };
}
