import * as logic from '../../logic/expansion/vehicle-transport.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'ev-charging-cost-calculator': {
    actionLabel: 'Calculate EV Charge',
    fields: [
      { name: 'batteryKwh', label: 'Battery Size (kWh)', defaultValue: 60, min: 5 },
      { name: 'currentPct', label: 'Current Charge (%)', defaultValue: 20, min: 0, max: 99 },
      { name: 'targetPct', label: 'Target Charge (%)', defaultValue: 80, min: 1, max: 100 },
      { name: 'chargerKw', label: 'Charger Power (kW)', defaultValue: 7.2, min: 1 },
      { name: 'ratePerKwh', label: 'Rate / kWh', defaultValue: 0.16, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcEvCharging(v);
      return { stats: [{ label: 'Energy Needed (~10% loss)', value: `${r.kwhDelivered} kWh` }, { label: 'Charge Duration', value: `${r.chargeHours} hrs` }, { label: 'Session Cost', value: r.sessionCost }] };
    }
  },
  'ev-vs-petrol-cost-comparator': {
    actionLabel: 'Compare Fuel vs EV',
    fields: [
      { name: 'annualKm', label: 'Annual Driving (km)', defaultValue: 15000, min: 100 },
      { name: 'evKwhPer100Km', label: 'EV Efficiency (kWh/100km)', defaultValue: 16, min: 5 },
      { name: 'electricityRate', label: 'Electricity Rate / kWh', defaultValue: 0.16, min: 0 },
      { name: 'petrolLPer100Km', label: 'Fuel Consumption (L/100km)', defaultValue: 7.5, min: 1 },
      { name: 'petrolPrice', label: 'Fuel Price / Liter', defaultValue: 1.6, min: 0 },
      { name: 'years', label: 'Ownership Years', defaultValue: 5, min: 1 }
    ],
    run: (v) => {
      const r = logic.compareEvVsPetrol(v);
      return { stats: [{ label: 'EV Energy Total', value: r.evTotal.toLocaleString() }, { label: 'Petrol Total', value: r.petrolTotal.toLocaleString() }, { label: '5-Yr Fuel Savings', value: r.savings.toLocaleString() }] };
    }
  },
  'tire-size-speedometer-calculator': {
    actionLabel: 'Compare Tire Sizes',
    fields: [
      { name: 'oldWidth', label: 'OEM Width (mm)', defaultValue: 205, min: 100 },
      { name: 'oldAspect', label: 'OEM Aspect (%)', defaultValue: 55, min: 20 },
      { name: 'oldRim', label: 'OEM Rim (in)', defaultValue: 16, min: 10 },
      { name: 'newWidth', label: 'New Width (mm)', defaultValue: 225, min: 100 },
      { name: 'newAspect', label: 'New Aspect (%)', defaultValue: 45, min: 20 },
      { name: 'newRim', label: 'New Rim (in)', defaultValue: 17, min: 10 },
      { name: 'speedShown', label: 'Speedo Reading', defaultValue: 100, min: 10 }
    ],
    run: (v) => {
      const r = logic.calcTireSpeedoError(v);
      return { stats: [{ label: 'OEM Diameter', value: `${r.oldDiameterMm} mm` }, { label: 'New Diameter', value: `${r.newDiameterMm} mm` }, { label: 'Diameter Diff', value: `${r.diffPct}%` }, { label: 'Actual Speed', value: r.actualSpeed }] };
    }
  },
  'vehicle-depreciation-calculator': {
    actionLabel: 'Estimate Resale',
    fields: [
      { name: 'purchasePrice', label: 'Purchase Price', defaultValue: 30000, min: 100 },
      { name: 'annualDepreciationPct', label: 'Annual Depreciation (%)', defaultValue: 15, min: 0, max: 80 },
      { name: 'years', label: 'Years Owned', defaultValue: 5, min: 1, max: 30 }
    ],
    run: (v) => {
      const r = logic.calcVehicleDepreciation(v);
      return { stats: [{ label: 'Estimated Resale', value: r.resaleValue.toLocaleString() }, { label: 'Value Lost', value: r.valueLost.toLocaleString() }, { label: 'Value Retained', value: `${r.retainedPct}%` }] };
    }
  },
  'car-lease-vs-buy-calculator': {
    actionLabel: 'Compare Lease vs Buy',
    fields: [
      { name: 'leaseMonthly', label: 'Lease Monthly Payment', defaultValue: 400, min: 0 },
      { name: 'leaseDown', label: 'Lease Down + Fees', defaultValue: 2000, min: 0 },
      { name: 'months', label: 'Comparison Term (months)', defaultValue: 36, min: 12 },
      { name: 'loanMonthly', label: 'Loan Monthly Payment', defaultValue: 620, min: 0 },
      { name: 'loanDown', label: 'Loan Down Payment', defaultValue: 3000, min: 0 },
      { name: 'estResaleAfterTerm', label: 'Est. Vehicle Equity at End', defaultValue: 18000, min: 0 }
    ],
    run: (v) => {
      const r = logic.compareAutoLeaseVsBuy(v);
      return { stats: [{ label: 'Total Lease Outflow', value: r.totalLeaseCost.toLocaleString() }, { label: 'Net Buy Cost', value: r.netBuyCost.toLocaleString() }, { label: 'Verdict', value: r.verdict }] };
    }
  },
  'speed-time-pace-calculator': {
    actionLabel: 'Solve Speed',
    fields: [
      { name: 'distanceKm', label: 'Distance (km)', defaultValue: 120, min: 0.1 },
      { name: 'hours', label: 'Travel Time (hours)', defaultValue: 1.5, min: 0.05 }
    ],
    run: (v) => {
      const r = logic.solveSpeedPace(v);
      return { stats: [{ label: 'km/h', value: r.kmh }, { label: 'mph', value: r.mph }, { label: 'm/s', value: r.ms }] };
    }
  },
  'mpg-l100km-kml-converter': {
    actionLabel: 'Convert Economy',
    fields: [
      { name: 'value', label: 'Value', defaultValue: 32, min: 0.1 },
      { name: 'unit', label: 'Input Unit', type: 'select', defaultValue: 'us_mpg', options: [{ value: 'us_mpg', label: 'US MPG' }, { value: 'uk_mpg', label: 'UK MPG' }, { value: 'l100km', label: 'L / 100 km' }, { value: 'kml', label: 'km / L' }] }
    ],
    run: (v) => {
      const r = logic.convertFuelEconomy(v);
      return { stats: [{ label: 'US MPG', value: r.usMpg }, { label: 'UK MPG', value: r.ukMpg }, { label: 'L / 100 km', value: r.l100km }, { label: 'km / L', value: r.kml }] };
    }
  },
  'parking-commute-pass-calculator': {
    actionLabel: 'Compare Parking',
    fields: [
      { name: 'dailyRate', label: 'Daily Parking Fee', defaultValue: 15, min: 0.1 },
      { name: 'monthlyPassCost', label: 'Monthly Pass Cost', defaultValue: 210, min: 1 },
      { name: 'commuteDaysPerMonth', label: 'Office Days / Month', defaultValue: 20, min: 1, max: 31 }
    ],
    run: (v) => {
      const r = logic.calcParkingPassBreakEven(v);
      return { stats: [{ label: 'Daily Pay Total', value: r.payPerUseTotal }, { label: 'Break-Even Days', value: `${r.breakEvenDays} days/mo` }, { label: 'Verdict', value: r.betterChoice }] };
    }
  },
  'cargo-payload-balance-calculator': {
    actionLabel: 'Check Payload',
    fields: [
      { name: 'maxPayloadKg', label: 'Max Vehicle Payload (kg)', defaultValue: 450, min: 50 },
      { name: 'passengersKg', label: 'Passengers Total (kg)', defaultValue: 210, min: 0 },
      { name: 'trunkCargoKg', label: 'Trunk / Bed Cargo (kg)', defaultValue: 90, min: 0 },
      { name: 'roofLoadKg', label: 'Roof Rack Load (kg)', defaultValue: 40, min: 0 },
      { name: 'roofLimitKg', label: 'Roof Rack Limit (kg)', defaultValue: 75, min: 0 }
    ],
    run: (v) => {
      const r = logic.checkCargoPayload(v);
      return { stats: [{ label: 'Total Load', value: `${r.totalLoad} kg` }, { label: 'Remaining Margin', value: `${r.remainingKg} kg` }, { label: 'Safety Check', value: r.status }] };
    }
  },
  'service-interval-predictor': {
    actionLabel: 'Predict Service Date',
    fields: [
      { name: 'currentKm', label: 'Current Odometer (km)', defaultValue: 42000, min: 0 },
      { name: 'nextServiceKm', label: 'Next Service Due (km)', defaultValue: 50000, min: 1 },
      { name: 'weeklyKm', label: 'Weekly Driving (km)', defaultValue: 250, min: 1 },
      { name: 'todayDate', label: 'Reference Date', type: 'date', defaultValue: '2026-12-04' }
    ],
    run: (v) => {
      const r = logic.predictServiceDate(v);
      return { stats: [{ label: 'Distance Remaining', value: `${r.kmRemaining} km` }, { label: 'Days Remaining', value: r.daysLeft }, { label: 'Estimated Due Date', value: r.estimatedDate }] };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
