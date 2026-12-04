/**
 * Pure logic for Subcategory 13: Events & Celebrations (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function allocateEventBudget({ totalBudget = 10000 }) {
  const b = reqNum(totalBudget, 'Total event budget', { min: 50, max: 1e9 });
  return {
    venueAndCatering45: Number((b * 0.45).toFixed(2)),
    decorAndFlowers15: Number((b * 0.15).toFixed(2)),
    photoAndMusic20: Number((b * 0.2).toFixed(2)),
    attireAndInvites10: Number((b * 0.1).toFixed(2)),
    contingency10: Number((b * 0.1).toFixed(2))
  };
}

export function planWeddingSeating({ totalGuests = 120, seatsPerTable = 8 }) {
  const guests = Math.round(reqNum(totalGuests, 'Confirmed guests', { min: 1, max: 10000 }));
  const seats = Math.round(reqNum(seatsPerTable, 'Seats per table', { min: 2, max: 24 }));
  const tablesNeeded = Math.ceil(guests / seats);
  const totalSeats = tablesNeeded * seats;
  return { tablesNeeded, totalSeats, spareSeats: totalSeats - guests };
}

export function estimateRsvpHeadcount({ localInvited = 80, outOfTownInvited = 40, bufferPct = 5 }) {
  const loc = Math.round(reqNum(localInvited, 'Local invitees', { min: 0, max: 10000 }));
  const oot = Math.round(reqNum(outOfTownInvited, 'Out-of-town invitees', { min: 0, max: 10000 }));
  const buf = reqNum(bufferPct, 'Catering buffer (%)', { min: 0, max: 50 });
  const expected = Math.round(loc * 0.85 + oot * 0.55);
  const cateringTarget = Math.ceil(expected * (1 + buf / 100));
  return { totalInvited: loc + oot, expectedAttendees: expected, cateringHeadcount: cateringTarget };
}

export function calcCakeServings({ tier1Inches = 6, tier2Inches = 8, tier3Inches = 10, shape = 'round' }) {
  const tiers = [tier1Inches, tier2Inches, tier3Inches].map((v) => Number(v) || 0).filter((v) => v > 0);
  if (tiers.length === 0) throw new Error('Enter at least one cake tier size in inches.');
  const roundMap = { 6: 12, 8: 24, 9: 32, 10: 38, 12: 56, 14: 78 };
  let totalServings = 0;
  for (const size of tiers) {
    if (shape === 'square') totalServings += Math.round((size * size) / 2);
    else totalServings += roundMap[size] || Math.round((Math.PI * (size / 2) ** 2) / 2.2);
  }
  return { tierCount: tiers.length, totalServings };
}

export function calcPartyDrinksIce({ guests = 40, hours = 4 }) {
  const g = Math.round(reqNum(guests, 'Guest count', { min: 1, max: 5000 }));
  const h = reqNum(hours, 'Duration (hours)', { min: 1, max: 16 });
  const drinks = Math.ceil(g * (1 + h));
  const iceKg = Number((g * 0.7).toFixed(1));
  const cups = Math.ceil(g * 2.5);
  return { drinks, iceKg, cups };
}

export function generateSecretSanta({ namesText }, randomFn = null) {
  const names = String(namesText || '').split(',').map((s) => s.trim()).filter(Boolean);
  const unique = [...new Set(names)];
  if (unique.length < 3) throw new Error('Enter at least 3 unique participant names separated by commas.');

  const receivers = [...unique];
  // Sattolo's algorithm guarantees a single derangement cycle (nobody draws themselves!)
  for (let i = receivers.length - 1; i > 0; i--) {
    let j;
    if (typeof randomFn === 'function') {
      j = Math.floor(randomFn() * i);
    } else if (globalThis.crypto && typeof globalThis.crypto.getRandomValues === 'function') {
      const buf = new Uint32Array(1);
      globalThis.crypto.getRandomValues(buf);
      j = buf[0] % i;
    } else {
      j = (i - 1);
    }
    [receivers[i], receivers[j]] = [receivers[j], receivers[i]];
  }
  return unique.map((giver, idx) => ({ giver, receiver: receivers[idx] }));
}

export function planEventMilestones({ eventDate = '2026-12-25' }) {
  const dt = new Date(`${eventDate}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) throw new Error('Enter a valid event date.');
  const shiftDays = (days) => new Date(dt.getTime() - days * 86400000).toISOString().slice(0, 10);
  return [
    { milestone: 'Book Venue & Core Vendors (6 months before)', date: shiftDays(180) },
    { milestone: 'Send Invitations (8 weeks before)', date: shiftDays(56) },
    { milestone: 'Finalize Menu & RSVPs (3 weeks before)', date: shiftDays(21) },
    { milestone: 'Confirm Seating & Run Sheet (7 days before)', date: shiftDays(7) }
  ];
}

export function calcVenueCapacity({ floorAreaSqFt = 2000, layout = 'banquet' }) {
  const area = reqNum(floorAreaSqFt, 'Usable floor area (sq ft)', { min: 100, max: 500000 });
  const sqFtPerGuest = layout === 'theater' ? 8 : layout === 'standing' ? 7 : 14;
  return { maxGuests: Math.floor(area / sqFtPerGuest), sqFtPerGuest };
}

export function calcCateringPerHead({ menuPerGuest = 45, guests = 80, serviceFeePct = 18, taxPct = 8 }) {
  const menu = reqNum(menuPerGuest, 'Menu price / guest', { min: 0, max: 10000 });
  const g = Math.round(reqNum(guests, 'Guests', { min: 1, max: 10000 }));
  const svc = reqNum(serviceFeePct, 'Service charge (%)', { min: 0, max: 50 });
  const tax = reqNum(taxPct, 'Tax (%)', { min: 0, max: 50 });
  const subtotal = menu * g;
  const serviceAmount = (subtotal * svc) / 100;
  const taxAmount = ((subtotal + serviceAmount) * tax) / 100;
  const grandTotal = Number((subtotal + serviceAmount + taxAmount).toFixed(2));
  return { grandTotal, truePerGuest: Number((grandTotal / g).toFixed(2)) };
}

export function findBirthdayMilestones({ dobIso = '1998-06-15' }) {
  const dt = new Date(`${dobIso}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) throw new Error('Enter a valid birth date.');
  const addDays = (d) => new Date(dt.getTime() + d * 86400000).toISOString().slice(0, 10);
  const halfBday = new Date(dt.getTime());
  halfBday.setUTCFullYear(2026);
  halfBday.setUTCMonth(dt.getUTCMonth() + 6);
  return {
    day10000: addDays(10000),
    day20000: addDays(20000),
    halfBirthday2026: halfBday.toISOString().slice(0, 10)
  };
}
