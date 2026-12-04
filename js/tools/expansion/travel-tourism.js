import * as logic from '../../logic/expansion/travel-tourism.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'trip-budget-splitter': {
    actionLabel: 'Split Trip Cost',
    fields: [
      { name: 'lodging', label: 'Lodging Total', defaultValue: 640, min: 0 },
      { name: 'transport', label: 'Transport / Fuel / Flights', defaultValue: 360, min: 0 },
      { name: 'food', label: 'Food & Dining', defaultValue: 280, min: 0 },
      { name: 'activities', label: 'Tickets & Activities', defaultValue: 160, min: 0 },
      { name: 'travelers', label: 'Travelers', defaultValue: 4, min: 1 }
    ],
    run: (v) => {
      const r = logic.splitTripBudget(v);
      return { stats: [{ label: 'Total Trip Spend', value: r.totalTripCost.toLocaleString() }, { label: 'Share Per Person', value: r.perPersonShare.toLocaleString() }] };
    }
  },
  'flight-time-timezone-calculator': {
    actionLabel: 'Calculate Arrival',
    fields: [
      { name: 'departureLocal', label: 'Departure Local Date & Time', type: 'datetime-local', defaultValue: '2026-12-04T09:30' },
      { name: 'flightMinutes', label: 'Flight Duration (minutes)', defaultValue: 420, min: 15 },
      { name: 'originUtcOffset', label: 'Origin UTC Offset', defaultValue: -5, min: -12, max: 14 },
      { name: 'destUtcOffset', label: 'Destination UTC Offset', defaultValue: 1, min: -12, max: 14 }
    ],
    run: (v) => {
      const r = logic.calcFlightArrival(v);
      return { stats: [{ label: 'Local Arrival', value: r.arrivalLocal }, { label: 'Timezone Shift', value: `${r.tzShiftHours >= 0 ? '+' : ''}${r.tzShiftHours} hrs` }] };
    }
  },
  'baggage-weight-allowance-checker': {
    actionLabel: 'Check Baggage',
    fields: [
      { name: 'bag1Kg', label: 'Bag 1 Weight (kg)', defaultValue: 19, min: 0 },
      { name: 'bag2Kg', label: 'Bag 2 Weight (kg)', defaultValue: 6, min: 0 },
      { name: 'allowanceKg', label: 'Allowance Limit (kg)', defaultValue: 23, min: 1 },
      { name: 'feePerExtraKg', label: 'Excess Fee / kg', defaultValue: 15, min: 0 }
    ],
    run: (v) => {
      const r = logic.checkBaggageAllowance(v);
      return { stats: [{ label: 'Total Weight', value: `${r.totalKg} kg` }, { label: 'Excess Weight', value: `${r.excessKg} kg` }, { label: 'Est. Fee', value: r.estimatedFee }, { label: 'Status', value: r.status }] };
    }
  },
  'currency-exchange-fee-calculator': {
    actionLabel: 'Check FX Markup',
    fields: [
      { name: 'amountHome', label: 'Home Currency Amount', defaultValue: 1000, min: 1 },
      { name: 'midMarketRate', label: 'Mid-Market Rate', defaultValue: 0.92, min: 0.0001 },
      { name: 'offeredRate', label: 'Offered Rate', defaultValue: 0.88, min: 0.0001 },
      { name: 'flatFee', label: 'Flat Service Fee', defaultValue: 10, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcFxMarkup(v);
      return { stats: [{ label: 'You Receive', value: r.receivedForeign }, { label: 'Mid-Market Value', value: r.idealForeign }, { label: 'Hidden Markup', value: `${r.hiddenCostPct}%` }] };
    }
  },
  'hotel-stay-total-calculator': {
    actionLabel: 'Calculate Stay Total',
    fields: [
      { name: 'nightlyRate', label: 'Nightly Base Rate', defaultValue: 160, min: 0 },
      { name: 'nights', label: 'Nights', defaultValue: 4, min: 1 },
      { name: 'occupancyTaxPct', label: 'Room Tax (%)', defaultValue: 12, min: 0 },
      { name: 'resortFeePerNight', label: 'Resort Fee / Night', defaultValue: 25, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcHotelStayTotal(v);
      return { stats: [{ label: 'Total Stay Cost', value: r.grandTotal.toLocaleString() }, { label: 'Effective / Night', value: r.effectivePerNight.toLocaleString() }, { label: 'Total Taxes', value: r.taxesTotal.toLocaleString() }] };
    }
  },
  'road-trip-eta-calculator': {
    actionLabel: 'Calculate ETA',
    fields: [
      { name: 'distanceKm', label: 'Distance (km)', defaultValue: 360, min: 1 },
      { name: 'avgSpeedKmh', label: 'Average Speed (km/h)', defaultValue: 80, min: 5 },
      { name: 'restStopMinutes', label: 'Rest & Fuel Stops (min)', defaultValue: 30, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcRoadTripEta(v);
      return { stats: [{ label: 'Driving Time', value: r.driveHoursMinutes }, { label: 'Total With Breaks', value: r.totalHoursMinutes }] };
    }
  },
  'visa-stay-days-counter': {
    actionLabel: 'Check Visa Days',
    fields: [
      { name: 'trip1Days', label: 'Trip 1 Days (in 180d)', defaultValue: 28, min: 0 },
      { name: 'trip2Days', label: 'Trip 2 Days (in 180d)', defaultValue: 21, min: 0 },
      { name: 'trip3Days', label: 'Trip 3 Days (in 180d)', defaultValue: 0, min: 0 },
      { name: 'maxAllowedDays', label: 'Max Allowed Days', defaultValue: 90, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcVisaStayDays(v);
      return { stats: [{ label: 'Days Used', value: r.usedDays }, { label: 'Days Remaining', value: r.remainingDays }, { label: 'Compliance', value: r.overstayed ? 'Over Limit!' : 'Within Allowance' }] };
    }
  },
  'luggage-volume-calculator': {
    actionLabel: 'Check Suitcase Size',
    fields: [
      { name: 'lengthCm', label: 'Length (cm)', defaultValue: 55, min: 5 },
      { name: 'widthCm', label: 'Width (cm)', defaultValue: 35, min: 5 },
      { name: 'depthCm', label: 'Depth (cm)', defaultValue: 22, min: 5 }
    ],
    run: (v) => {
      const r = logic.calcLuggageVolume(v);
      return { stats: [{ label: 'Linear Sum (L+W+H)', value: `${r.linearCm} cm` }, { label: 'Volume', value: `${r.volumeLiters} L` }, { label: 'Carry-On Check', value: r.carryOnFit }] };
    }
  },
  'altitude-boiling-point-calculator': {
    actionLabel: 'Estimate Altitude Effects',
    fields: [
      { name: 'elevationMeters', label: 'Elevation (meters)', defaultValue: 2500, min: -400, max: 9000 },
      { name: 'seaLevelTempC', label: 'Sea-Level Temp (°C)', defaultValue: 20, min: -60, max: 60 }
    ],
    run: (v) => {
      const r = logic.calcAltitudeEffects(v);
      return { stats: [{ label: 'Expected Air Temp', value: `${r.expectedAirTempC} °C` }, { label: 'Water Boiling Point', value: `${r.boilingPointC} °C` }] };
    }
  },
  'travel-itinerary-time-builder': {
    actionLabel: 'Check Day Buffer',
    fields: [
      { name: 'totalDayHours', label: 'Active Sightseeing Hours', defaultValue: 10, min: 1, max: 24 },
      { name: 'activityMinutes', label: 'Planned Stop Minutes', defaultValue: 360, min: 0 },
      { name: 'transitMinutes', label: 'Local Transit Minutes', defaultValue: 90, min: 0 }
    ],
    run: (v) => {
      const r = logic.buildItineraryBuffer(v);
      return { stats: [{ label: 'Scheduled Time', value: `${r.scheduledMinutes} min` }, { label: 'Remaining Buffer', value: r.status }] };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
