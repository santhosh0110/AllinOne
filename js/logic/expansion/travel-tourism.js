/**
 * Pure logic for Subcategory 8: Travel & Tourism (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function splitTripBudget({ lodging = 600, transport = 320, food = 280, activities = 200, travelers = 4 }) {
  const total =
    reqNum(lodging, 'Lodging', { min: 0, max: 1e8 }) +
    reqNum(transport, 'Transport', { min: 0, max: 1e8 }) +
    reqNum(food, 'Food', { min: 0, max: 1e8 }) +
    reqNum(activities, 'Activities', { min: 0, max: 1e8 });
  const people = Math.round(reqNum(travelers, 'Travelers', { min: 1, max: 100 }));
  return { totalTripCost: Number(total.toFixed(2)), perPersonShare: Number((total / people).toFixed(2)) };
}

export function calcFlightArrival({ departureLocal = '2026-12-04T09:30', flightMinutes = 420, originUtcOffset = -5, destUtcOffset = 1 }) {
  const dep = new Date(`${departureLocal}:00Z`);
  if (Number.isNaN(dep.getTime())) throw new Error('Enter a valid departure date and time.');
  const dur = reqNum(flightMinutes, 'Flight duration (minutes)', { min: 15, max: 1800 });
  const origTz = reqNum(originUtcOffset, 'Origin UTC offset', { min: -12, max: 14 });
  const destTz = reqNum(destUtcOffset, 'Destination UTC offset', { min: -12, max: 14 });
  const tzDiffMins = (destTz - origTz) * 60;
  const arrivalLocalMs = dep.getTime() + (dur + tzDiffMins) * 60000;
  const arr = new Date(arrivalLocalMs);
  return {
    arrivalLocal: arr.toISOString().slice(0, 16).replace('T', ' '),
    tzShiftHours: Number((destTz - origTz).toFixed(1))
  };
}

export function checkBaggageAllowance({ bag1Kg = 18, bag2Kg = 7, allowanceKg = 23, feePerExtraKg = 15 }) {
  const b1 = reqNum(bag1Kg, 'Bag 1 weight (kg)', { min: 0, max: 100 });
  const b2 = reqNum(bag2Kg, 'Bag 2 weight (kg)', { min: 0, max: 100 });
  const limit = reqNum(allowanceKg, 'Airline limit (kg)', { min: 1, max: 100 });
  const fee = reqNum(feePerExtraKg, 'Overweight fee / kg', { min: 0, max: 500 });
  const totalKg = Number((b1 + b2).toFixed(2));
  const excessKg = Number(Math.max(0, totalKg - limit).toFixed(2));
  return { totalKg, excessKg, estimatedFee: Number((excessKg * fee).toFixed(2)), status: excessKg > 0 ? 'Over Limit' : 'Within Limit' };
}

export function calcFxMarkup({ amountHome, midMarketRate, offeredRate, flatFee = 0 }) {
  const amt = reqNum(amountHome, 'Home currency amount', { min: 1, max: 1e9 });
  const mid = reqNum(midMarketRate, 'Mid-market FX rate', { min: 0.0001, max: 100000 });
  const off = reqNum(offeredRate, 'Offered exchange rate', { min: 0.0001, max: 100000 });
  const fee = reqNum(flatFee, 'Flat bank fee', { min: 0, max: amt });
  const netHome = amt - fee;
  const receivedForeign = Number((netHome * off).toFixed(2));
  const idealForeign = amt * mid;
  const hiddenCostPct = Number((((idealForeign - receivedForeign) / idealForeign) * 100).toFixed(2));
  return { receivedForeign, idealForeign: Number(idealForeign.toFixed(2)), hiddenCostPct };
}

export function calcHotelStayTotal({ nightlyRate, nights = 4, occupancyTaxPct = 12, resortFeePerNight = 25 }) {
  const rate = reqNum(nightlyRate, 'Nightly rate', { min: 0, max: 100000 });
  const n = Math.round(reqNum(nights, 'Nights', { min: 1, max: 365 }));
  const taxPct = reqNum(occupancyTaxPct, 'Occupancy tax (%)', { min: 0, max: 60 });
  const resort = reqNum(resortFeePerNight, 'Resort/cleaning fee / night', { min: 0, max: 5000 });
  const baseRoom = rate * n;
  const taxes = (baseRoom * taxPct) / 100;
  const resortTotal = resort * n;
  const grandTotal = Number((baseRoom + taxes + resortTotal).toFixed(2));
  return { grandTotal, effectivePerNight: Number((grandTotal / n).toFixed(2)), taxesTotal: Number(taxes.toFixed(2)) };
}

export function calcRoadTripEta({ distanceKm, avgSpeedKmh = 80, restStopMinutes = 30 }) {
  const d = reqNum(distanceKm, 'Trip distance (km)', { min: 1, max: 20000 });
  const spd = reqNum(avgSpeedKmh, 'Average driving speed (km/h)', { min: 5, max: 200 });
  const rest = reqNum(restStopMinutes, 'Planned rest stops (min)', { min: 0, max: 1440 });
  const driveMins = Math.round((d / spd) * 60);
  const totalMins = driveMins + Math.round(rest);
  return {
    driveHoursMinutes: `${Math.floor(driveMins / 60)}h ${driveMins % 60}m`,
    totalHoursMinutes: `${Math.floor(totalMins / 60)}h ${totalMins % 60}m`,
    totalMinutes: totalMins
  };
}

export function calcVisaStayDays({ trip1Days = 25, trip2Days = 18, trip3Days = 0, maxAllowedDays = 90 }) {
  const used =
    Math.round(reqNum(trip1Days, 'Trip 1 days in 180-day window', { min: 0, max: 180 })) +
    Math.round(reqNum(trip2Days, 'Trip 2 days in 180-day window', { min: 0, max: 180 })) +
    Math.round(reqNum(trip3Days, 'Trip 3 days in 180-day window', { min: 0, max: 180 }));
  const maxDays = Math.round(reqNum(maxAllowedDays, 'Max allowed stay days', { min: 1, max: 365 }));
  const remaining = Math.max(0, maxDays - used);
  return { usedDays: used, remainingDays: remaining, overstayed: used > maxDays };
}

export function calcLuggageVolume({ lengthCm = 55, widthCm = 35, depthCm = 22 }) {
  const l = reqNum(lengthCm, 'Length (cm)', { min: 5, max: 200 });
  const w = reqNum(widthCm, 'Width (cm)', { min: 5, max: 200 });
  const d = reqNum(depthCm, 'Depth (cm)', { min: 5, max: 200 });
  const linearCm = Number((l + w + d).toFixed(1));
  const volumeLiters = Number(((l * w * d) / 1000).toFixed(1));
  return { linearCm, volumeLiters, carryOnFit: linearCm <= 115 ? 'Fits standard 115cm carry-on' : 'Check airline size limit' };
}

export function calcAltitudeEffects({ elevationMeters = 2500, seaLevelTempC = 20 }) {
  const elev = reqNum(elevationMeters, 'Elevation (meters)', { min: -400, max: 9000 });
  const temp = reqNum(seaLevelTempC, 'Sea-level air temp (°C)', { min: -60, max: 60 });
  const expectedAirTempC = Number((temp - (elev / 1000) * 6.5).toFixed(1));
  const boilingPointC = Number((100 - (elev / 300) * 1).toFixed(1));
  return { expectedAirTempC, boilingPointC };
}

export function buildItineraryBuffer({ totalDayHours = 10, activityMinutes = 360, transitMinutes = 90 }) {
  const dayMins = reqNum(totalDayHours, 'Active day hours', { min: 1, max: 24 }) * 60;
  const act = reqNum(activityMinutes, 'Planned activities (min)', { min: 0, max: 1440 });
  const tr = reqNum(transitMinutes, 'Transit between stops (min)', { min: 0, max: 1440 });
  const freeBufferMins = Math.round(dayMins - act - tr);
  return {
    scheduledMinutes: Math.round(act + tr),
    freeBufferMins,
    status: freeBufferMins >= 0 ? `${freeBufferMins} min buffer left` : `Overbooked by ${Math.abs(freeBufferMins)} min`
  };
}
