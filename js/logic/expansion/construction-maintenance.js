/**
 * Pure logic for Subcategory 20: Construction & Maintenance (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcConcreteBags({ lengthM = 4, widthM = 3, thicknessCm = 12, bagYieldCubicMeters = 0.014 }) {
  const l = reqNum(lengthM, 'Slab length (m)', { min: 0.1, max: 500 });
  const w = reqNum(widthM, 'Slab width (m)', { min: 0.1, max: 500 });
  const t = reqNum(thicknessCm, 'Thickness (cm)', { min: 1, max: 200 }) / 100;
  const yieldM3 = reqNum(bagYieldCubicMeters, 'Bag yield (m³/bag)', { min: 0.005, max: 0.1 });
  const volumeM3 = Number((l * w * t).toFixed(3));
  const bagsNeeded = Math.ceil((volumeM3 * 1.05) / yieldM3); // +5% waste
  return { volumeM3, bagsNeededWithWaste: bagsNeeded };
}

export function calcTileFlooring({ roomAreaSqM = 20, tileWidthCm = 60, tileLengthCm = 60, tilesPerBox = 4, wastePct = 10 }) {
  const area = reqNum(roomAreaSqM, 'Room floor area (m²)', { min: 0.5, max: 50000 });
  const tw = reqNum(tileWidthCm, 'Tile width (cm)', { min: 2, max: 300 }) / 100;
  const tl = reqNum(tileLengthCm, 'Tile length (cm)', { min: 2, max: 300 }) / 100;
  const perBox = Math.round(reqNum(tilesPerBox, 'Tiles per box', { min: 1, max: 100 }));
  const waste = reqNum(wastePct, 'Cutting waste (%)', { min: 0, max: 40 });
  const netArea = area * (1 + waste / 100);
  const tilesNeeded = Math.ceil(netArea / (tw * tl));
  const boxesNeeded = Math.ceil(tilesNeeded / perBox);
  return { tilesNeeded, boxesNeeded };
}

export function calcBrickMasonry({ wallLengthM = 6, wallHeightM = 2.8, bricksPerSqM = 60, wastePct = 5 }) {
  const l = reqNum(wallLengthM, 'Wall length (m)', { min: 0.5, max: 1000 });
  const h = reqNum(wallHeightM, 'Wall height (m)', { min: 0.5, max: 50 });
  const rate = reqNum(bricksPerSqM, 'Bricks / m²', { min: 10, max: 200 });
  const waste = reqNum(wastePct, 'Wastage (%)', { min: 0, max: 30 });
  const area = Number((l * h).toFixed(2));
  const totalBricks = Math.ceil(area * rate * (1 + waste / 100));
  return { wallAreaSqM: area, totalBricks };
}

export function calcStaircaseRiserTread({ totalRiseCm = 280, targetRiserCm = 17.5, treadRunCm = 27 }) {
  const rise = reqNum(totalRiseCm, 'Total floor-to-floor rise (cm)', { min: 30, max: 1000 });
  const tgtRiser = reqNum(targetRiserCm, 'Target riser height (cm)', { min: 10, max: 25 });
  const tread = reqNum(treadRunCm, 'Tread run (cm)', { min: 18, max: 45 });
  const steps = Math.max(1, Math.round(rise / tgtRiser));
  const actualRiserCm = Number((rise / steps).toFixed(2));
  const totalRunCm = Number(((steps - 1) * tread).toFixed(1));
  const angleDeg = Number(((Math.atan2(actualRiserCm, tread) * 180) / Math.PI).toFixed(1));
  return { steps, actualRiserCm, totalRunCm, angleDeg };
}

export function calcRoofPitchRafter({ rise = 6, run = 12, spanWidth = 24 }) {
  const r = reqNum(rise, 'Roof rise (units)', { min: 0.1, max: 100 });
  const rn = reqNum(run, 'Roof run (units)', { min: 1, max: 100 });
  const span = reqNum(spanWidth, 'Building span width', { min: 1, max: 500 });
  const pitchRatio = Number(((r / rn) * 12).toFixed(2));
  const slopeDegrees = Number(((Math.atan2(r, rn) * 180) / Math.PI).toFixed(1));
  const halfSpan = span / 2;
  const rafterLength = Number((halfSpan * Math.hypot(r, rn) / rn).toFixed(2));
  return { pitchLabel: `${pitchRatio}:12`, slopeDegrees, rafterLength };
}

export function calcLumberBoardFeet({ thicknessIn = 2, widthIn = 6, lengthFt = 8, quantity = 12, pricePerBoardFoot = 3.5 }) {
  const t = reqNum(thicknessIn, 'Thickness (in)', { min: 0.25, max: 24 });
  const w = reqNum(widthIn, 'Width (in)', { min: 0.5, max: 48 });
  const l = reqNum(lengthFt, 'Length (ft)', { min: 0.5, max: 60 });
  const qty = Math.round(reqNum(quantity, 'Pieces', { min: 1, max: 10000 }));
  const price = reqNum(pricePerBoardFoot, 'Price / board foot', { min: 0, max: 500 });
  const bfPerPiece = (t * w * l) / 12;
  const totalBoardFeet = Number((bfPerPiece * qty).toFixed(2));
  return { totalBoardFeet, estimatedCost: Number((totalBoardFeet * price).toFixed(2)) };
}

const AWG_OHMS_PER_1000FT = { 14: 2.525, 12: 1.588, 10: 0.9989, 8: 0.6282, 6: 0.3951 };

export function calcWireVoltageDrop({ awg = '12', oneWayFeet = 100, currentAmps = 15, systemVoltage = 120 }) {
  const rPer1k = AWG_OHMS_PER_1000FT[Number(awg)] || 1.588;
  const dist = reqNum(oneWayFeet, 'One-way wire run (ft)', { min: 1, max: 5000 });
  const amps = reqNum(currentAmps, 'Load current (Amps)', { min: 0.1, max: 500 });
  const volts = reqNum(systemVoltage, 'Supply voltage (V)', { min: 5, max: 1000 });
  const dropV = Number(((2 * dist * amps * rPer1k) / 1000).toFixed(2));
  const dropPct = Number(((dropV / volts) * 100).toFixed(2));
  return { voltageDropV: dropV, dropPercent: dropPct, status: dropPct <= 3 ? 'Within 3% NEC guideline' : 'Exceeds 3% — consider thicker gauge' };
}

export function calcGravelMulchTonnage({ lengthFt = 40, widthFt = 10, depthInches = 3, densityTonsPerCuYd = 1.4 }) {
  const l = reqNum(lengthFt, 'Length (ft)', { min: 1, max: 5000 });
  const w = reqNum(widthFt, 'Width (ft)', { min: 1, max: 5000 });
  const d = reqNum(depthInches, 'Depth (inches)', { min: 0.5, max: 60 }) / 12;
  const dens = reqNum(densityTonsPerCuYd, 'Material density (tons/yd³)', { min: 0.2, max: 3 });
  const cubicYards = Number(((l * w * d) / 27).toFixed(2));
  const tons = Number((cubicYards * dens).toFixed(2));
  return { cubicYards, tons };
}

export function calcDrywallSheets({ wallAreaSqFt = 640, sheetSqFt = 32, wastePct = 10 }) {
  const area = reqNum(wallAreaSqFt, 'Total wall/ceiling area (sq ft)', { min: 10, max: 100000 });
  const sheet = reqNum(sheetSqFt, 'Sheet area (4×8=32, 4×12=48)', { min: 16, max: 64 });
  const waste = reqNum(wastePct, 'Waste (%)', { min: 0, max: 35 });
  const sheetsNeeded = Math.ceil((area * (1 + waste / 100)) / sheet);
  const screwsNeeded = sheetsNeeded * 36;
  return { sheetsNeeded, screwsNeeded };
}

export function calcPipeFlowVolume({ diameterMm = 25, lengthM = 20, flowRateLpm = 30 }) {
  const dM = reqNum(diameterMm, 'Inner diameter (mm)', { min: 2, max: 2000 }) / 1000;
  const len = reqNum(lengthM, 'Pipe length (m)', { min: 0.1, max: 10000 });
  const lpm = reqNum(flowRateLpm, 'Flow rate (L/min)', { min: 0.1, max: 100000 });
  const areaM2 = Math.PI * (dM / 2) ** 2;
  const volumeLiters = Number((areaM2 * len * 1000).toFixed(2));
  const velocityMs = Number(((lpm / 60000) / areaM2).toFixed(2));
  return { volumeLiters, velocityMs };
}
