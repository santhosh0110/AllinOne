import * as logic from '../../logic/expansion/events-celebrations.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'event-budget-allocator': {
    actionLabel: 'Allocate Event Budget',
    fields: [{ name: 'totalBudget', label: 'Total Event Budget', defaultValue: 10000, min: 50 }],
    run: (v) => {
      const r = logic.allocateEventBudget(v);
      return { stats: [{ label: 'Venue & Catering (45%)', value: r.venueAndCatering45.toLocaleString() }, { label: 'Photo & Music (20%)', value: r.photoAndMusic20.toLocaleString() }, { label: 'Decor & Flowers (15%)', value: r.decorAndFlowers15.toLocaleString() }, { label: 'Attire & Invites (10%)', value: r.attireAndInvites10.toLocaleString() }, { label: 'Contingency (10%)', value: r.contingency10.toLocaleString() }] };
    }
  },
  'wedding-guest-seating-calculator': {
    actionLabel: 'Plan Tables',
    fields: [
      { name: 'totalGuests', label: 'Confirmed Guests', defaultValue: 120, min: 1 },
      { name: 'seatsPerTable', label: 'Seats Per Table', defaultValue: 8, min: 2, max: 24 }
    ],
    run: (v) => {
      const r = logic.planWeddingSeating(v);
      return { stats: [{ label: 'Tables Needed', value: r.tablesNeeded }, { label: 'Total Seats', value: r.totalSeats }, { label: 'Spare Seats', value: r.spareSeats }] };
    }
  },
  'invitation-rsvp-headcount-estimator': {
    actionLabel: 'Estimate Attendance',
    fields: [
      { name: 'localInvited', label: 'Local Guests Invited', defaultValue: 80, min: 0 },
      { name: 'outOfTownInvited', label: 'Out-of-Town Guests Invited', defaultValue: 40, min: 0 },
      { name: 'bufferPct', label: 'Catering Safety Buffer (%)', defaultValue: 5, min: 0 }
    ],
    run: (v) => {
      const r = logic.estimateRsvpHeadcount(v);
      return { stats: [{ label: 'Total Invited', value: r.totalInvited }, { label: 'Expected Attendees', value: r.expectedAttendees }, { label: 'Catering Headcount', value: r.cateringHeadcount }] };
    }
  },
  'cake-servings-tier-calculator': {
    actionLabel: 'Calculate Cake Slices',
    fields: [
      { name: 'tier1Inches', label: 'Top Tier Diameter (in)', defaultValue: 6, min: 0 },
      { name: 'tier2Inches', label: 'Middle Tier (in, 0 if none)', defaultValue: 8, min: 0 },
      { name: 'tier3Inches', label: 'Bottom Tier (in, 0 if none)', defaultValue: 10, min: 0 },
      { name: 'shape', label: 'Cake Shape', type: 'select', defaultValue: 'round', options: [{ value: 'round', label: 'Round' }, { value: 'square', label: 'Square' }] }
    ],
    run: (v) => {
      const r = logic.calcCakeServings(v);
      return { stats: [{ label: 'Active Tiers', value: r.tierCount }, { label: 'Estimated Party Servings', value: r.totalServings }] };
    }
  },
  'party-drink-ice-calculator': {
    actionLabel: 'Calculate Supplies',
    fields: [
      { name: 'guests', label: 'Guest Count', defaultValue: 40, min: 1 },
      { name: 'hours', label: 'Party Hours', defaultValue: 4, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcPartyDrinksIce(v);
      return { stats: [{ label: 'Drink Servings', value: r.drinks }, { label: 'Ice Needed', value: `${r.iceKg} kg` }, { label: 'Cups Needed', value: r.cups }] };
    }
  },
  'gift-exchange-secret-santa': {
    actionLabel: 'Draw Pairings',
    downloadFilename: 'secret-santa-pairs.txt',
    fields: [{ name: 'namesText', label: 'Participant Names (comma-separated, min 3)', type: 'textarea', defaultValue: 'Alice, Bob, Charlie, Diana, Ethan', fullWidth: true }],
    run: (v) => {
      const pairs = logic.generateSecretSanta(v);
      const text = pairs.map((p) => `${p.giver} -> ${p.receiver}`).join('\n');
      return { columns: ['Giver', 'Buys Gift For'], rows: pairs.map((p) => [p.giver, p.receiver]), copyText: text, downloadText: text };
    }
  },
  'event-countdown-milestone-planner': {
    actionLabel: 'Generate Milestones',
    downloadFilename: 'event-milestones.txt',
    fields: [{ name: 'eventDate', label: 'Target Event Date', type: 'date', defaultValue: '2026-12-25' }],
    run: (v) => {
      const items = logic.planEventMilestones(v);
      const text = items.map((i) => `${i.date}: ${i.milestone}`).join('\n');
      return { columns: ['Target Date', 'Milestone'], rows: items.map((i) => [i.date, i.milestone]), copyText: text, downloadText: text };
    }
  },
  'venue-space-capacity-calculator': {
    actionLabel: 'Check Capacity',
    fields: [
      { name: 'floorAreaSqFt', label: 'Usable Hall Area (sq ft)', defaultValue: 2000, min: 100 },
      { name: 'layout', label: 'Seating Style', type: 'select', defaultValue: 'banquet', options: [{ value: 'banquet', label: 'Banquet Tables (~14 sq ft/guest)' }, { value: 'theater', label: 'Theater Rows (~8 sq ft/guest)' }, { value: 'standing', label: 'Standing Cocktail (~7 sq ft/guest)' }] }
    ],
    run: (v) => {
      const r = logic.calcVenueCapacity(v);
      return { stats: [{ label: 'Max Capacity', value: `${r.maxGuests} guests` }, { label: 'Allocation', value: `${r.sqFtPerGuest} sq ft/guest` }] };
    }
  },
  'catering-cost-per-head-calculator': {
    actionLabel: 'Calculate Catering',
    fields: [
      { name: 'menuPerGuest', label: 'Base Menu / Guest', defaultValue: 45, min: 0 },
      { name: 'guests', label: 'Guests', defaultValue: 80, min: 1 },
      { name: 'serviceFeePct', label: 'Service Charge (%)', defaultValue: 18, min: 0 },
      { name: 'taxPct', label: 'Tax (%)', defaultValue: 8, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcCateringPerHead(v);
      return { stats: [{ label: 'Grand Total', value: r.grandTotal.toLocaleString() }, { label: 'True All-In / Guest', value: r.truePerGuest.toLocaleString() }] };
    }
  },
  'birthday-milestone-finder': {
    actionLabel: 'Find Milestones',
    fields: [{ name: 'dobIso', label: 'Date of Birth', type: 'date', defaultValue: '1998-06-15' }],
    run: (v) => {
      const r = logic.findBirthdayMilestones(v);
      return { stats: [{ label: '10,000th Day Alive', value: r.day10000 }, { label: '20,000th Day Alive', value: r.day20000 }, { label: 'Half-Birthday', value: r.halfBirthday2026 }] };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
