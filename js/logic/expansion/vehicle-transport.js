/**
 * Pure logic for Subcategory 9: Vehicle & Transport (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcEvCharging({ batteryKwh = 60, currentPct = 20, targetPct = 80, chargerKw = 7.2, ratePerKwh = 0.16 }) {
  const cap = reqNum(batteryKwh, 'Battery capacity (kWh)', { min: 5, max: 250 });
  const cur = reqNum(currentPct, 'Current charge (%)', { min: 0, max: 99 });
  const tgt = reqNum(targetPct, 'Target charge (%)', { min: 1, max: 100 });
  if (tgt <= cur) throw new Error('Target % must exceed current charge %.');
  const kw = reqNum(chargerKw, 'Charger power (kW)', { min: 1, max: 400 });
  const rate = reqNum(ratePerKwh, 'Electricity rate / kWh', { min: 0, max: 50 });

  const kwhDelivered = Number((((tgt - cur) / 100) * cap * 1.1).toFixed(2)); // ~10% charging loss
  const chargeHours = Number((kwhDelivered / kw).toFixed(2));
  const sessionCost = Number((kwhDelivered * rate).toFixed(2));
  return { kwhDelivered, chargeHours, sessionCost };
}

export function compareEvVsPetrol({ annualKm = 15000, evKwhPer100Km = 16, electricityRate = 0.16, petrolLPer100Km = 7.5, petrolPrice = 1.6, years = 5 }) {
  const km = reqNum(annualKm, 'Annual distance (km)', { min: 100, max: 200000 });
  const evEff = reqNum(evKwhPer100Km, 'EV kWh / 100 km', { min: 5, max: 60 });
  const eRate = reqNum(electricityRate, 'Electricity rate / kWh', { min: 0, max: 50 });
  const pEff = reqNum(petrolLPer100Km, 'Petrol L / 100 km', { min: 1, max: 40 });
  const pPrice = reqNum(petrolPrice, 'Fuel price / liter', { min: 0, max: 50 });
  const yrs = reqNum(years, 'Years', { min: 1, max: 20 });

  const evTotal = Number((((km / 100) * evEff * eRate) * yrs).toFixed(2));
  const petrolTotal = Number((((km / 100) * pEff * pPrice) * yrs).toFixed(2));
  return { evTotal, petrolTotal, savings: Number((petrolTotal - evTotal).toFixed(2)) };
}

export function calcTireSpeedoError({ oldWidth = 205, oldAspect = 55, oldRim = 16, newWidth = 225, newAspect = 45, newRim = 17, speedShown = 100 }) {
  const diam = (w, a, r) => (2 * (w * (a / 100))) + r * 25.4;
  const oldD = diam(reqNum(oldWidth, 'OEM width', { min: 100, max: 400 }), reqNum(oldAspect, 'OEM aspect', { min: 20, max: 90 }), reqNum(oldRim, 'OEM rim', { min: 10, max: 26 }));
  const newD = diam(reqNum(newWidth, 'New width', { min: 100, max: 400 }), reqNum(newAspect, 'New aspect', { min: 20, max: 90 }), reqNum(newRim, 'New rim', { min: 10, max: 26 }));
  const spd = reqNum(speedShown, 'Speedometer reading', { min: 10, max: 250 });
  const diffPct = Number((((newD - oldD) / oldD) * 100).toFixed(2));
  const actualSpeed = Number((spd * (newD / oldD)).toFixed(1));
  return { oldDiameterMm: Number(oldD.toFixed(1)), newDiameterMm: Number(newD.toFixed(1)), diffPct, actualSpeed };
}

export function calcVehicleDepreciation({ purchasePrice = 30000, annualDepreciationPct = 15, years = 5 }) {
  const p = reqNum(purchasePrice, 'Purchase price', { min: 100, max: 1e7 });
  const r = reqNum(annualDepreciationPct, 'Annual depreciation (%)', { min: 0, max: 80 });
  const y = Math.round(reqNum(years, 'Years owned', { min: 1, max: 30 }));
  const resaleValue = Number((p * Math.pow(1 - r / 100, y)).toFixed(2));
  const valueLost = Number((p - resaleValue).toFixed(2));
  return { resaleValue, valueLost, retainedPct: Number(((resaleValue / p) * 100).toFixed(1)) };
}

export function compareAutoLeaseVsBuy({ leaseMonthly = 400, leaseDown = 2000, months = 36, loanMonthly = 620, loanDown = 3000, estResaleAfterTerm = 18000 }) {
  const lm = reqNum(leaseMonthly, 'Lease monthly', { min: 0, max: 50000 });
  const ld = reqNum(leaseDown, 'Lease down/fees', { min: 0, max: 500000 });
  const n = Math.round(reqNum(months, 'Term (months)', { min: 12, max: 84 }));
  const bm = reqNum(loanMonthly, 'Loan monthly', { min: 0, max: 50000 });
  const bd = reqNum(loanDown, 'Buy down payment', { min: 0, max: 500000 });
  const resale = reqNum(estResaleAfterTerm, 'Expected equity/resale value', { min: 0, max: 1e7 });

  const totalLeaseCost = Number((ld + lm * n).toFixed(2));
  const netBuyCost = Number((bd + bm * n - resale).toFixed(2));
  return { totalLeaseCost, netBuyCost, verdict: netBuyCost < totalLeaseCost ? 'Buying has lower net cost' : 'Leasing has lower cash outflow' };
}

export function solveSpeedPace({ distanceKm = 120, hours = 1.5 }) {
  const d = reqNum(distanceKm, 'Distance (km)', { min: 0.1, max: 50000 });
  const h = reqNum(hours, 'Duration (hours)', { min: 0.05, max: 500 });
  const kmh = Number((d / h).toFixed(2));
  const mph = Number((kmh * 0.621371).toFixed(2));
  const ms = Number((kmh / 3.6).toFixed(2));
  return { kmh, mph, ms };
}

export function convertFuelEconomy({ value = 30, unit = 'us_mpg' }) {
  const v = reqNum(value, 'Fuel economy', { min: 0.1, max: 500 });
  let kml;
  if (unit === 'us_mpg') kml = v * 0.425144;
  else if (unit === 'uk_mpg') kml = v * 0.354006;
  else if (unit === 'kml') kml = v;
  else if (unit === 'l100km') kml = 100 / v;
  else throw new Error('Unsupported fuel economy unit.');

  return {
    usMpg: Number((kml / 0.425144).toFixed(2)),
    ukMpg: Number((kml / 0.354006).toFixed(2)),
    kml: Number(kml.toFixed(2)),
    l100km: Number((100 / kml).toFixed(2))
  };
}

export function calcParkingPassBreakEven({ dailyRate = 15, monthlyPassCost = 210, commuteDaysPerMonth = 20 }) {
  const daily = reqNum(dailyRate, 'Daily parking fee', { min: 0.1, max: 500 });
  const pass = reqNum(monthlyPassCost, 'Monthly pass price', { min: 1, max: 10000 });
  const days = Math.round(reqNum(commuteDaysPerMonth, 'Commute days / month', { min: 1, max: 31 }));
  const payPerUseTotal = Number((daily * days).toFixed(2));
  const breakEvenDays = Math.ceil(pass / daily);
  return { payPerUseTotal, breakEvenDays, betterChoice: pass < payPerUseTotal ? 'Monthly pass saves money' : 'Pay-per-day is cheaper' };
}

export function checkCargoPayload({ maxPayloadKg = 450, passengersKg = 210, trunkCargoKg = 90, roofLoadKg = 40, roofLimitKg = 75 }) {
  const maxP = reqNum(maxPayloadKg, 'Vehicle max payload (kg)', { min: 50, max: 5000 });
  const pax = reqNum(passengersKg, 'Passengers weight (kg)', { min: 0, max: 2000 });
  const trunk = reqNum(trunkCargoKg, 'Trunk cargo (kg)', { min: 0, max: 5000 });
  const roof = reqNum(roofLoadKg, 'Roof load (kg)', { min: 0, max: 500 });
  const roofMax = reqNum(roofLimitKg, 'Roof limit (kg)', { min: 0, max: 500 });
  const totalLoad = Number((pax + trunk + roof).toFixed(1));
  const remainingKg = Number((maxP - totalLoad).toFixed(1));
  const safe = remainingKg >= 0 && roof <= roofMax;
  return { totalLoad, remainingKg, status: safe ? 'Within payload & roof limits' : 'Overloaded — reduce cargo!' };
}

export function predictServiceDate({ currentKm = 42000, nextServiceKm = 50000, weeklyKm = 250, todayDate = '2026-12-04' }) {
  const cur = reqNum(currentKm, 'Current odometer (km)', { min: 0, max: 2000000 });
  const next = reqNum(nextServiceKm, 'Next service odometer (km)', { min: 1, max: 2000000 });
  const wk = reqNum(weeklyKm, 'Weekly driving (km)', { min: 1, max: 10000 });
  if (next <= cur) throw new Error('Service is already due (next service km ≤ current km).');
  const dt = new Date(`${todayDate}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) throw new Error('Invalid reference date.');
  const weeksLeft = (next - cur) / wk;
  const daysLeft = Math.round(weeksLeft * 7);
  const due = new Date(dt.getTime() + daysLeft * 86400000);
  return { kmRemaining: next - cur, daysLeft, estimatedDate: due.toISOString().slice(0, 10) };
}
