import * as logic from '../../logic/expansion/environment-sustainability.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'carbon-footprint-commute-calculator': {
    actionLabel: 'Calculate Emissions',
    fields: [
      { name: 'oneWayKm', label: 'One-Way Distance (km)', defaultValue: 15, min: 0.1 },
      { name: 'daysPerWeek', label: 'Days / Week', defaultValue: 5, min: 1, max: 7 },
      { name: 'mode', label: 'Commute Mode', type: 'select', defaultValue: 'petrol_car', options: [{ value: 'petrol_car', label: 'Petrol / Gas Car' }, { value: 'hybrid_car', label: 'Hybrid Car' }, { value: 'ev', label: 'Electric Vehicle' }, { value: 'bus', label: 'City Bus' }, { value: 'train', label: 'Commuter Train' }, { value: 'bike_walk', label: 'Bicycle / Walk' }] }
    ],
    run: (v) => {
      const r = logic.calcCommuteCo2(v);
      return { stats: [{ label: 'Annual Distance', value: `${r.yearlyKm.toLocaleString()} km` }, { label: 'Annual CO2', value: `${r.yearlyCo2Kg} kg` }, { label: 'EV Benchmark', value: `${r.evComparisonKg} kg` }] };
    }
  },
  'flight-emissions-estimator': {
    actionLabel: 'Estimate Flight CO2',
    fields: [
      { name: 'distanceKm', label: 'One-Way Flight Distance (km)', defaultValue: 1500, min: 50 },
      { name: 'passengers', label: 'Passengers', defaultValue: 1, min: 1 },
      { name: 'cabinClass', label: 'Cabin Class', type: 'select', defaultValue: 'economy', options: [{ value: 'economy', label: 'Economy' }, { value: 'business', label: 'Business' }, { value: 'first', label: 'First Class' }] }
    ],
    run: (v) => {
      const r = logic.estimateFlightCo2(v);
      return { stats: [{ label: 'Estimated CO2', value: `${r.co2Kg} kg` }, { label: 'Tree-Years to Offset', value: r.treeYearsToOffset }] };
    }
  },
  'home-water-footprint-calculator': {
    actionLabel: 'Estimate Water Use',
    fields: [
      { name: 'showerMinutes', label: 'Avg Shower (min / person)', defaultValue: 8, min: 1 },
      { name: 'people', label: 'Household Size', defaultValue: 3, min: 1 },
      { name: 'laundryLoadsPerWeek', label: 'Laundry Loads / Week', defaultValue: 4, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcWaterFootprint(v);
      return { stats: [{ label: 'Daily Household', value: `${r.dailyLiters} L` }, { label: 'Monthly Total', value: `${r.monthlyLiters.toLocaleString()} L` }, { label: 'Per Person / Day', value: `${r.perPersonDaily} L` }] };
    }
  },
  'led-vs-incandescent-savings-calculator': {
    actionLabel: 'Calculate LED Savings',
    fields: [
      { name: 'bulbCount', label: 'Bulbs Replaced', defaultValue: 12, min: 1 },
      { name: 'oldWatts', label: 'Old Bulb Watts', defaultValue: 60, min: 1 },
      { name: 'ledWatts', label: 'LED Watts', defaultValue: 9, min: 1 },
      { name: 'hoursPerDay', label: 'Hours / Day', defaultValue: 5, min: 0.1 },
      { name: 'ratePerKwh', label: 'Electricity Rate / kWh', defaultValue: 0.15, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcLedSavings(v);
      return { stats: [{ label: 'kWh Saved / Year', value: r.savedKwhYear }, { label: 'Money Saved / Year', value: r.moneySavedYear }, { label: 'CO2 Avoided', value: `${r.co2SavedKg} kg` }] };
    }
  },
  'solar-rooftop-co2-offset-calculator': {
    actionLabel: 'Calculate Offset',
    fields: [
      { name: 'annualKwhGenerated', label: 'Annual Solar Output (kWh)', defaultValue: 4800, min: 10 },
      { name: 'gridEmissionKgPerKwh', label: 'Grid Intensity (kg CO2/kWh)', defaultValue: 0.42, min: 0.05 }
    ],
    run: (v) => {
      const r = logic.calcSolarCo2Offset(v);
      return { stats: [{ label: 'Annual CO2 Avoided', value: `${r.co2AvoidedKg} kg` }, { label: 'Equivalent Mature Trees', value: r.matureTreesEquivalent }] };
    }
  },
  'plastic-bottle-waste-calculator': {
    actionLabel: 'Calculate Bottle Savings',
    fields: [
      { name: 'bottlesPerWeek', label: 'Single-Use Bottles / Week', defaultValue: 7, min: 1 },
      { name: 'bottlePrice', label: 'Avg Price / Bottle', defaultValue: 1.25, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcPlasticBottleSavings(v);
      return { stats: [{ label: 'Bottles Avoided / Yr', value: r.yearlyBottles }, { label: 'Plastic Weight Saved', value: `${r.plasticKgAvoided} kg` }, { label: 'Annual Savings', value: r.yearlyMoneySaved }] };
    }
  },
  'compost-carbon-nitrogen-calculator': {
    actionLabel: 'Check C:N Balance',
    fields: [
      { name: 'greenBuckets', label: 'Green Scraps / Grass (buckets)', defaultValue: 2, min: 0.1 },
      { name: 'brownBuckets', label: 'Brown Leaves / Cardboard (buckets)', defaultValue: 4, min: 0.1 }
    ],
    run: (v) => {
      const r = logic.calcCompostRatio(v);
      return { stats: [{ label: 'Estimated C:N Ratio', value: r.cnRatio }, { label: 'Balance Check', value: r.status }] };
    }
  },
  'rainwater-harvesting-calculator': {
    actionLabel: 'Estimate Harvest',
    fields: [
      { name: 'roofAreaSqM', label: 'Roof Catchment Area (m²)', defaultValue: 120, min: 1 },
      { name: 'annualRainfallMm', label: 'Annual Rainfall (mm)', defaultValue: 800, min: 1 },
      { name: 'runoffCoefficient', label: 'Collection Efficiency (0.3–0.98)', defaultValue: 0.85, min: 0.3, max: 0.98 }
    ],
    run: (v) => {
      const r = logic.calcRainwaterHarvesting(v);
      return { stats: [{ label: 'Annual Harvest', value: `${r.litersPerYear.toLocaleString()} L` }, { label: 'Cubic Meters', value: `${r.cubicMeters} m³` }, { label: 'Monthly Average', value: `${r.monthlyAvgLiters.toLocaleString()} L` }] };
    }
  },
  'paper-trees-saved-calculator': {
    actionLabel: 'Calculate Savings',
    fields: [{ name: 'sheetsSavedPerMonth', label: 'Paper Sheets Saved / Month', defaultValue: 500, min: 1 }],
    run: (v) => {
      const r = logic.calcPaperTreesSaved(v);
      return { stats: [{ label: 'Yearly Sheets Saved', value: r.yearlySheets.toLocaleString() }, { label: 'Trees Equivalent', value: r.treesSaved }, { label: 'Production Water Saved', value: `${r.waterSavedLiters.toLocaleString()} L` }] };
    }
  },
  'appliance-standby-phantom-load-calculator': {
    actionLabel: 'Calculate Standby Waste',
    fields: [
      { name: 'idleWattsTotal', label: 'Idle Standby Power (Watts)', defaultValue: 45, min: 1 },
      { name: 'idleHoursPerDay', label: 'Idle Hours / Day', defaultValue: 20, min: 1, max: 24 },
      { name: 'ratePerKwh', label: 'Electricity Rate / kWh', defaultValue: 0.15, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcStandbyPhantomLoad(v);
      return { stats: [{ label: 'Wasted kWh / Year', value: r.yearlyKwh }, { label: 'Wasted Cost / Year', value: r.yearlyCost }] };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
