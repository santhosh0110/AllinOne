import * as logic from '../../logic/expansion/home-management.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'electricity-bill-estimator': {
    actionLabel: 'Estimate Cost',
    exampleText: 'A 1,500W appliance running 4 hrs/day uses 180 kWh/month.',
    fields: [
      { name: 'watts', label: 'Appliance Power (Watts)', defaultValue: 1500, min: 1 },
      { name: 'hoursPerDay', label: 'Usage (Hours / Day)', defaultValue: 4, min: 0, max: 24 },
      { name: 'ratePerKwh', label: 'Electricity Rate (per kWh)', defaultValue: 0.15, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcElectricityCost(v);
      return {
        stats: [
          { label: 'Daily kWh', value: r.dailyKwh },
          { label: 'Monthly kWh', value: r.monthlyKwh },
          { label: 'Monthly Cost', value: r.monthlyCost },
          { label: 'Yearly Cost', value: r.yearlyCost }
        ]
      };
    }
  },
  'room-area-calculator': {
    actionLabel: 'Calculate Area',
    exampleText: '12 × 14 ft room with 9 ft ceiling and 20 sq ft doors/windows = 168 sq ft floor, 448 sq ft net walls.',
    fields: [
      { name: 'length', label: 'Room Length', defaultValue: 12, min: 1 },
      { name: 'width', label: 'Room Width', defaultValue: 14, min: 1 },
      { name: 'height', label: 'Ceiling Height', defaultValue: 9, min: 1 },
      { name: 'deductionsArea', label: 'Door/Window Area Deduction', defaultValue: 20, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcRoomArea(v);
      return {
        stats: [
          { label: 'Floor Area', value: r.floorArea },
          { label: 'Perimeter', value: r.perimeter },
          { label: 'Gross Wall Area', value: r.grossWallArea },
          { label: 'Net Wall Area', value: r.netWallArea }
        ]
      };
    }
  },
  'paint-coverage-calculator': {
    actionLabel: 'Calculate Paint',
    exampleText: '450 sq ft walls × 2 coats at 110 sq ft/liter requires 9 liters (~2.16 gallons).',
    fields: [
      { name: 'wallAreaSqFt', label: 'Net Wall Area (sq ft)', defaultValue: 450, min: 1 },
      { name: 'coats', label: 'Coats', defaultValue: 2, min: 1, max: 6 },
      { name: 'coveragePerLiter', label: 'Paint Coverage (sq ft / liter)', defaultValue: 110, min: 10 }
    ],
    run: (v) => {
      const r = logic.calcPaintCoverage(v);
      return {
        stats: [
          { label: 'Total Painted Area', value: `${r.totalSqFtPainted} sq ft` },
          { label: 'Recommended Liters', value: `${r.litersRounded} L (${r.litersExact} exact)` },
          { label: 'US Gallons', value: r.gallons }
        ]
      };
    }
  },
  'ac-tonnage-calculator': {
    actionLabel: 'Size AC Unit',
    exampleText: '200 sq ft room with moderate sun and 2 occupants recommends ~5,000–6,000 BTU (~0.5–1.0 Ton).',
    fields: [
      { name: 'roomAreaSqFt', label: 'Room Area (sq ft)', defaultValue: 240, min: 40 },
      { name: 'sunExposure', label: 'Sun Exposure', type: 'select', defaultValue: 'moderate', options: [{ value: 'low', label: 'Shaded / Low' }, { value: 'moderate', label: 'Moderate' }, { value: 'high', label: 'Heavy / Top Floor' }] },
      { name: 'occupants', label: 'Typical Occupants', defaultValue: 2, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcAcTonnage(v);
      return {
        stats: [
          { label: 'Recommended Cooling', value: `${r.recommendedBtu.toLocaleString()} BTU/hr` },
          { label: 'Estimated Tonnage', value: `${r.tonnage} Ton` }
        ]
      };
    }
  },
  'water-tank-capacity-calculator': {
    actionLabel: 'Calculate Capacity',
    exampleText: '1.2m diameter × 1.5m tall cylindrical tank holds ~1,696 liters.',
    fields: [
      { name: 'shape', label: 'Tank Shape', type: 'select', defaultValue: 'cylinder', options: [{ value: 'cylinder', label: 'Cylindrical' }, { value: 'rectangular', label: 'Rectangular' }] },
      { name: 'diameterOrLength', label: 'Diameter or Length (m)', defaultValue: 1.2, min: 0.1 },
      { name: 'width', label: 'Width (m, Rectangular only)', defaultValue: 1.0, min: 0.1 },
      { name: 'height', label: 'Height / Depth (m)', defaultValue: 1.5, min: 0.1 }
    ],
    run: (v) => {
      const r = logic.calcWaterTankVolume(v);
      return {
        stats: [
          { label: 'Volume (m³)', value: r.cubicMeters },
          { label: 'Liters', value: r.liters.toLocaleString() },
          { label: 'US Gallons', value: r.gallons.toLocaleString() }
        ]
      };
    }
  },
  'solar-panel-sizing-calculator': {
    actionLabel: 'Estimate Solar Size',
    exampleText: '450 kWh/month with 5 peak sun hours/day needs ~3.75 kW (~10 panels at 400W).',
    fields: [
      { name: 'monthlyKwh', label: 'Monthly Usage (kWh)', defaultValue: 450, min: 10 },
      { name: 'sunHoursPerDay', label: 'Peak Sun Hours / Day', defaultValue: 5, min: 1, max: 12 },
      { name: 'panelWatts', label: 'Panel Rating (Watts)', defaultValue: 400, min: 100 }
    ],
    run: (v) => {
      const r = logic.calcSolarSizing(v);
      return {
        stats: [
          { label: 'System Size', value: `${r.systemKw} kW` },
          { label: 'Panels Needed', value: r.panelCount },
          { label: 'Est. Monthly Output', value: `${r.estimatedMonthlyGenKwh} kWh` }
        ]
      };
    }
  },
  'laundry-cost-calculator': {
    actionLabel: 'Calculate Laundry Cost',
    fields: [
      { name: 'loadsPerWeek', label: 'Loads / Week', defaultValue: 4, min: 1 },
      { name: 'kwhPerLoad', label: 'kWh / Load', defaultValue: 1.2, min: 0.1 },
      { name: 'electricityRate', label: 'Electricity Rate / kWh', defaultValue: 0.15, min: 0 },
      { name: 'detergentPerLoad', label: 'Detergent Cost / Load', defaultValue: 0.25, min: 0 },
      { name: 'waterLitersPerLoad', label: 'Water Liters / Load', defaultValue: 55, min: 10 }
    ],
    run: (v) => {
      const r = logic.calcLaundryCost(v);
      return {
        stats: [
          { label: 'Monthly Loads', value: r.monthlyLoads },
          { label: 'Monthly Cost', value: r.monthlyCost },
          { label: 'Yearly Cost', value: r.yearlyCost },
          { label: 'Monthly Water', value: `${r.monthlyWaterLiters} L` }
        ]
      };
    }
  },
  'fridge-storage-planner': {
    actionLabel: 'Check Shelf Life',
    fields: [
      { name: 'item', label: 'Food Item', type: 'select', defaultValue: 'cooked_meat', options: [{ value: 'cooked_meat', label: 'Cooked Meat / Leftovers' }, { value: 'raw_poultry', label: 'Raw Poultry' }, { value: 'milk', label: 'Milk' }, { value: 'eggs', label: 'Fresh Eggs' }, { value: 'leafy_greens', label: 'Leafy Greens' }, { value: 'bread', label: 'Bread' }] },
      { name: 'storageZone', label: 'Storage Zone', type: 'select', defaultValue: 'fridge', options: [{ value: 'fridge', label: 'Refrigerator (≤4°C)' }, { value: 'freezer', label: 'Freezer (-18°C)' }, { value: 'pantry', label: 'Pantry (Room Temp)' }] },
      { name: 'startDate', label: 'Stored Date', type: 'date', defaultValue: '2026-12-04' }
    ],
    run: (v) => {
      const r = logic.planFridgeStorage(v);
      return {
        stats: [
          { label: 'Safe Storage Days', value: r.safeDays },
          { label: 'Recommended Use-By', value: r.useByDate }
        ],
        note: r.warning
      };
    }
  },
  'moving-box-estimator': {
    actionLabel: 'Estimate Boxes',
    fields: [
      { name: 'bedrooms', label: 'Bedrooms', defaultValue: 2, min: 1, max: 12 },
      { name: 'householdSize', label: 'Household Members', defaultValue: 2, min: 1, max: 15 },
      { name: 'packingStyle', label: 'Belongings Volume', type: 'select', defaultValue: 'standard', options: [{ value: 'minimalist', label: 'Minimalist' }, { value: 'standard', label: 'Standard' }, { value: 'heavy', label: 'Full / Heavy' }] }
    ],
    run: (v) => {
      const r = logic.estimateMovingBoxes(v);
      return {
        stats: [
          { label: 'Total Boxes', value: r.totalBoxes },
          { label: 'Small / Medium / Large', value: `${r.smallBoxes} / ${r.mediumBoxes} / ${r.largeBoxes}` },
          { label: 'Tape Rolls', value: r.tapeRolls }
        ]
      };
    }
  },
  'rent-to-income-calculator': {
    actionLabel: 'Check Affordability',
    fields: [
      { name: 'monthlyNetIncome', label: 'Monthly Net Income', defaultValue: 4000, min: 1 },
      { name: 'monthlyRent', label: 'Monthly Rent', defaultValue: 1200, min: 0 },
      { name: 'monthlyUtilities', label: 'Monthly Utilities', defaultValue: 150, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcRentToIncome(v);
      return {
        stats: [
          { label: 'Rent Ratio', value: `${r.rentPercent}%` },
          { label: 'Rent + Utilities', value: `${r.totalHousingPercent}%` },
          { label: '30% Max Rent Target', value: r.recommendedMaxRent },
          { label: 'Assessment', value: r.status }
        ]
      };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
