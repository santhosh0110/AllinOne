import test from 'node:test';
import assert from 'node:assert/strict';
import * as sp from '../../../js/logic/expansion/security-privacy.js';
import * as es from '../../../js/logic/expansion/environment-sustainability.js';
import * as sb from '../../../js/logic/expansion/small-business-retail.js';
import * as af from '../../../js/logic/expansion/agriculture-farming.js';
import * as cm from '../../../js/logic/expansion/construction-maintenance.js';

test('Batch 4: Security & Privacy (10 tools)', async () => {
  const hash = await sp.generateCryptoHash({ text: 'abc', algorithm: 'SHA-256' });
  assert.equal(hash.hex, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal(sp.generateDicewarePassphrase({ wordCount: 5, separator: '-' }).passphrase.split('-').length, 5);
  assert.ok(sp.estimatePasswordCrackTime({ password: 'Tr0ub4dor&3!LongPass' }).entropyBits > 80);
  assert.equal(sp.stripUrlTrackingParams({ url: 'https://a.com/?utm_source=x&fbclid=1&id=7' }).cleanUrl, 'https://a.com/?id=7');
  const jwt = sp.inspectJwtLocally({ token: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.sig' });
  assert.equal(jwt.payload.sub, '123');
  const sri = await sp.generateSriHash({ content: 'hello', algorithm: 'SHA-384' });
  assert.ok(sri.integrity.startsWith('sha384-'));
  const hmac = await sp.generateHmacSha256({ message: 'msg', secretKey: 'key' });
  assert.equal(hmac.hmacHex.length, 64);
  assert.equal(sp.redactPiiText({ text: 'Email a@b.com IP 10.0.0.1' }).redactions, 2);
  assert.match(sp.buildCspHeader({}).header, /default-src 'self'/);
  assert.equal(sp.generateBackupCodes({ count: 6, groupLength: 4 }).codes.length, 6);
});

test('Batch 4: Environment & Sustainability (10 tools)', () => {
  assert.equal(es.calcCommuteCo2({ oneWayKm: 10, daysPerWeek: 5, mode: 'bike_walk' }).yearlyCo2Kg, 0);
  assert.ok(es.estimateFlightCo2({ distanceKm: 1000, passengers: 1, cabinClass: 'economy' }).co2Kg > 100);
  assert.ok(es.calcWaterFootprint({ showerMinutes: 8, people: 2, laundryLoadsPerWeek: 2 }).dailyLiters > 200);
  assert.ok(es.calcLedSavings({ bulbCount: 10, oldWatts: 60, ledWatts: 10, hoursPerDay: 2, ratePerKwh: 0.1 }).savedKwhYear === 365);
  assert.equal(es.calcSolarCo2Offset({ annualKwhGenerated: 1000, gridEmissionKgPerKwh: 0.5 }).co2AvoidedKg, 500);
  assert.equal(es.calcPlasticBottleSavings({ bottlesPerWeek: 5, bottlePrice: 2 }).yearlyBottles, 260);
  assert.match(es.calcCompostRatio({ greenBuckets: 2, brownBuckets: 1 }).status, /Optimal|Too/);
  assert.equal(es.calcRainwaterHarvesting({ roofAreaSqM: 100, annualRainfallMm: 500, runoffCoefficient: 0.8 }).litersPerYear, 40000);
  assert.equal(es.calcPaperTreesSaved({ sheetsSavedPerMonth: 100 }).yearlySheets, 1200);
  assert.ok(es.calcStandbyPhantomLoad({ idleWattsTotal: 100, idleHoursPerDay: 10, ratePerKwh: 0.1 }).yearlyKwh === 365);
});

test('Batch 4: Small Business & Retail (10 tools)', () => {
  assert.equal(sb.calcProfitMarginMarkup({ costPrice: 60, sellingPrice: 100 }).marginPct, 40);
  assert.equal(sb.calcBreakEvenUnits({ fixedCosts: 1000, sellingPricePerUnit: 50, variableCostPerUnit: 30 }).breakEvenUnits, 50);
  assert.equal(sb.calcBarcodeCheckDigit({ digits: '400638133393' }).fullCode, '4006381333931');
  assert.equal(sb.calcReorderPoint({ avgDailySales: 10, leadTimeDays: 5, safetyStockDays: 2 }).reorderPoint, 70);
  assert.equal(sb.buildInvoiceTotal({ item1Total: 100, item2Total: 0, item3Total: 0, discountPct: 0, taxPct: 10 }).grandTotal, 110);
  assert.equal(sb.calcLtvCac({ avgOrderValue: 100, purchasesPerYear: 3, avgRetentionYears: 2, grossMarginPct: 50, cac: 100 }).ltv, 300);
  assert.equal(sb.countCashTill({ hundreds: 5, fifties: 0, twenties: 0, tens: 0, fives: 0, ones: 0, coinsTotal: 0, expectedTotal: 500 }).variance, 0);
  assert.equal(sb.calcDimensionalWeight({ lengthCm: 50, widthCm: 40, heightCm: 30, actualWeightKg: 5, divisor: 5000 }).billableKg, 12);
  assert.equal(sb.calcStaffShiftLabor({ staffCount: 2, shiftHours: 8, hourlyWage: 20, dailySales: 1600 }).laborPct, 20);
  assert.equal(sb.calcDiscountVolumeLift({ currentMarginPct: 40, discountPct: 20 }).requiredVolumeLiftPct, 100);
});

test('Batch 4: Agriculture & Farming (10 tools)', () => {
  assert.equal(af.calcSeedRate({ areaHectares: 2, baseRateKgPerHa: 90, germinationPct: 90 }).totalSeedKg, 200);
  assert.equal(af.calcFertilizerNpk({ bagWeightKg: 50, nPct: 20, pPct: 10, kPct: 10, bagCount: 2 }).nitrogenKg, 20);
  assert.equal(af.convertCropYield({ value: 5, unit: 't_ha' }).kgPerHectare, 5000);
  assert.equal(af.calcIrrigationVolume({ areaHectares: 1, depthMm: 10, efficiencyPct: 100 }).grossCubicMeters, 100);
  assert.ok(Math.abs(af.convertFarmLandArea({ value: 1, unit: 'hectare' }).acres - 2.4711) < 0.01);
  assert.equal(af.calcLivestockRation({ headCount: 10, avgBodyWeightKg: 400, dryMatterPct: 2.5 }).dailyTotalKg, 100);
  assert.ok(af.calcGrainMoistureShrink({ wetWeightKg: 1000, initialMoisturePct: 20, targetMoisturePct: 10 }).dryWeightKg < 900);
  assert.equal(af.calcGreenhouseHeatingBtu({ surfaceAreaSqFt: 1000, tempDiffF: 20, heatLossFactor: 1 }).btuPerHour, 20000);
  assert.equal(af.calcSprayerTankMix({ fieldAreaHa: 4, sprayVolumeLPerHa: 100, productRateMlPerHa: 500, tankCapacityLiters: 200 }).tankFills, 2);
  assert.equal(af.countPlantingRows({ plotLengthM: 10, plotWidthM: 10, rowSpacingM: 2, plantSpacingM: 1 }).totalPlants, 66);
});

test('Batch 4: Construction & Maintenance (10 tools)', () => {
  assert.equal(cm.calcConcreteBags({ lengthM: 2, widthM: 1, thicknessCm: 10, bagYieldCubicMeters: 0.02 }).volumeM3, 0.2);
  assert.equal(cm.calcTileFlooring({ roomAreaSqM: 10, tileWidthCm: 50, tileLengthCm: 50, tilesPerBox: 4, wastePct: 0 }).boxesNeeded, 10);
  assert.equal(cm.calcBrickMasonry({ wallLengthM: 5, wallHeightM: 2, bricksPerSqM: 50, wastePct: 0 }).totalBricks, 500);
  assert.equal(cm.calcStaircaseRiserTread({ totalRiseCm: 280, targetRiserCm: 17.5, treadRunCm: 28 }).steps, 16);
  assert.equal(cm.calcRoofPitchRafter({ rise: 6, run: 12, spanWidth: 24 }).pitchLabel, '6:12');
  assert.equal(cm.calcLumberBoardFeet({ thicknessIn: 2, widthIn: 6, lengthFt: 12, quantity: 2, pricePerBoardFoot: 2 }).totalBoardFeet, 24);
  assert.ok(cm.calcWireVoltageDrop({ awg: '12', oneWayFeet: 100, currentAmps: 15, systemVoltage: 120 }).dropPercent < 5);
  assert.equal(cm.calcGravelMulchTonnage({ lengthFt: 27, widthFt: 4, depthInches: 3, densityTonsPerCuYd: 1.5 }).cubicYards, 1);
  assert.equal(cm.calcDrywallSheets({ wallAreaSqFt: 320, sheetSqFt: 32, wastePct: 0 }).sheetsNeeded, 10);
  assert.ok(cm.calcPipeFlowVolume({ diameterMm: 25, lengthM: 10, flowRateLpm: 30 }).volumeLiters > 4.5);
});
