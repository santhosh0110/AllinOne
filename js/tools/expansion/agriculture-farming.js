import * as logic from '../../logic/expansion/agriculture-farming.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'seed-rate-acreage-calculator': {
    actionLabel: 'Calculate Seed Needed',
    fields: [
      { name: 'areaHectares', label: 'Field Area (hectares)', defaultValue: 5, min: 0.01 },
      { name: 'baseRateKgPerHa', label: 'Target Rate (kg / ha)', defaultValue: 80, min: 0.1 },
      { name: 'germinationPct', label: 'Seed Germination (%)', defaultValue: 90, min: 10, max: 100 }
    ],
    run: (v) => {
      const r = logic.calcSeedRate(v);
      return { stats: [{ label: 'Adjusted Rate', value: `${r.adjustedRateKgPerHa} kg/ha` }, { label: 'Total Seed Needed', value: `${r.totalSeedKg} kg` }] };
    }
  },
  'fertilizer-npk-ratio-calculator': {
    actionLabel: 'Calculate Nutrients',
    fields: [
      { name: 'bagWeightKg', label: 'Bag Weight (kg)', defaultValue: 50, min: 1 },
      { name: 'nPct', label: 'Nitrogen N (%)', defaultValue: 20, min: 0, max: 100 },
      { name: 'pPct', label: 'Phosphorus P (%)', defaultValue: 10, min: 0, max: 100 },
      { name: 'kPct', label: 'Potassium K (%)', defaultValue: 10, min: 0, max: 100 },
      { name: 'bagCount', label: 'Number of Bags', defaultValue: 10, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcFertilizerNpk(v);
      return { stats: [{ label: 'Total Mix', value: `${r.totalFertilizerKg} kg` }, { label: 'Nitrogen (N)', value: `${r.nitrogenKg} kg` }, { label: 'Phosphorus (P)', value: `${r.phosphorusKg} kg` }, { label: 'Potassium (K)', value: `${r.potassiumKg} kg` }] };
    }
  },
  'crop-yield-per-hectare-calculator': {
    actionLabel: 'Convert Yield',
    fields: [
      { name: 'value', label: 'Yield Value', defaultValue: 4500, min: 0 },
      { name: 'unit', label: 'Input Unit', type: 'select', defaultValue: 'kg_ha', options: [{ value: 'kg_ha', label: 'kg / hectare' }, { value: 't_ha', label: 'Metric Tons / hectare' }, { value: 't_acre', label: 'Metric Tons / acre' }] }
    ],
    run: (v) => {
      const r = logic.convertCropYield(v);
      return { stats: [{ label: 'kg / hectare', value: r.kgPerHectare }, { label: 't / hectare', value: r.tonsPerHectare }, { label: 't / acre', value: r.tonsPerAcre }] };
    }
  },
  'irrigation-water-volume-calculator': {
    actionLabel: 'Calculate Water Volume',
    fields: [
      { name: 'areaHectares', label: 'Field Area (hectares)', defaultValue: 2, min: 0.01 },
      { name: 'depthMm', label: 'Application Depth (mm)', defaultValue: 25, min: 1 },
      { name: 'efficiencyPct', label: 'Irrigation Efficiency (%)', defaultValue: 85, min: 20, max: 100 }
    ],
    run: (v) => {
      const r = logic.calcIrrigationVolume(v);
      return { stats: [{ label: 'Gross Cubic Meters', value: `${r.grossCubicMeters} m³` }, { label: 'Gross Liters', value: `${r.grossLiters.toLocaleString()} L` }] };
    }
  },
  'farm-land-area-converter': {
    actionLabel: 'Convert Land Area',
    fields: [
      { name: 'value', label: 'Land Value', defaultValue: 1, min: 0 },
      { name: 'unit', label: 'Unit', type: 'select', defaultValue: 'acre', options: [{ value: 'acre', label: 'Acres' }, { value: 'hectare', label: 'Hectares' }, { value: 'bigha_std', label: 'Bigha (Standard 2529 m²)' }, { value: 'sqm', label: 'Square Meters' }, { value: 'sqft', label: 'Square Feet' }] }
    ],
    run: (v) => {
      const r = logic.convertFarmLandArea(v);
      return { stats: [{ label: 'Acres', value: r.acres }, { label: 'Hectares', value: r.hectares }, { label: 'Standard Bigha', value: r.bighaStandard }, { label: 'Square Meters', value: r.sqMeters.toLocaleString() }] };
    }
  },
  'livestock-feed-ration-calculator': {
    actionLabel: 'Estimate Feed',
    fields: [
      { name: 'headCount', label: 'Animal Head Count', defaultValue: 25, min: 1 },
      { name: 'avgBodyWeightKg', label: 'Avg Body Weight (kg)', defaultValue: 500, min: 5 },
      { name: 'dryMatterPct', label: 'Daily Dry Matter (% BW)', defaultValue: 2.5, min: 0.5, max: 6 }
    ],
    run: (v) => {
      const r = logic.calcLivestockRation(v);
      return { stats: [{ label: 'Daily Dry Matter', value: `${r.dailyTotalKg} kg/day` }, { label: '30-Day Feed Stock', value: `${r.monthlyTons} metric tons` }] };
    }
  },
  'grain-moisture-shrink-calculator': {
    actionLabel: 'Calculate Dry Weight',
    fields: [
      { name: 'wetWeightKg', label: 'Wet Harvest Weight (kg)', defaultValue: 10000, min: 1 },
      { name: 'initialMoisturePct', label: 'Initial Moisture (%)', defaultValue: 20, min: 5, max: 50 },
      { name: 'targetMoisturePct', label: 'Target Dry Moisture (%)', defaultValue: 14, min: 5, max: 35 }
    ],
    run: (v) => {
      const r = logic.calcGrainMoistureShrink(v);
      return { stats: [{ label: 'Net Dry Weight', value: `${r.dryWeightKg.toLocaleString()} kg` }, { label: 'Moisture Shrink Loss', value: `${r.shrinkLossKg.toLocaleString()} kg` }] };
    }
  },
  'greenhouse-heating-btu-calculator': {
    actionLabel: 'Estimate Heating BTU',
    fields: [
      { name: 'surfaceAreaSqFt', label: 'Surface Area (sq ft)', defaultValue: 1200, min: 20 },
      { name: 'tempDiffF', label: 'Temp Difference (°F)', defaultValue: 35, min: 1 },
      { name: 'heatLossFactor', label: 'Cover Factor (0.7 Double Poly / 1.1 Single)', defaultValue: 0.7, min: 0.3, max: 2 }
    ],
    run: (v) => {
      const r = logic.calcGreenhouseHeatingBtu(v);
      return { stats: [{ label: 'Heating Load', value: `${r.btuPerHour.toLocaleString()} BTU/hr` }, { label: 'Electric Equivalent', value: `${r.kwEquivalent} kW` }] };
    }
  },
  'sprayer-tank-mix-calculator': {
    actionLabel: 'Calculate Mix',
    fields: [
      { name: 'fieldAreaHa', label: 'Field Area (ha)', defaultValue: 8, min: 0.05 },
      { name: 'sprayVolumeLPerHa', label: 'Water Rate (L / ha)', defaultValue: 150, min: 10 },
      { name: 'productRateMlPerHa', label: 'Product Rate (ml / ha)', defaultValue: 500, min: 1 },
      { name: 'tankCapacityLiters', label: 'Sprayer Tank Size (L)', defaultValue: 400, min: 5 }
    ],
    run: (v) => {
      const r = logic.calcSprayerTankMix(v);
      return { stats: [{ label: 'Total Water', value: `${r.totalWaterL.toLocaleString()} L` }, { label: 'Total Product', value: `${r.totalProductL} L` }, { label: 'Tank Fills', value: r.tankFills }] };
    }
  },
  'planting-row-spacing-counter': {
    actionLabel: 'Count Plants',
    fields: [
      { name: 'plotLengthM', label: 'Plot Length (m)', defaultValue: 50, min: 0.5 },
      { name: 'plotWidthM', label: 'Plot Width (m)', defaultValue: 20, min: 0.5 },
      { name: 'rowSpacingM', label: 'Between-Row Spacing (m)', defaultValue: 1.2, min: 0.1 },
      { name: 'plantSpacingM', label: 'In-Row Plant Spacing (m)', defaultValue: 0.5, min: 0.05 }
    ],
    run: (v) => {
      const r = logic.countPlantingRows(v);
      return { stats: [{ label: 'Rows', value: r.rows }, { label: 'Plants / Row', value: r.plantsPerRow }, { label: 'Total Plants', value: r.totalPlants.toLocaleString() }] };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
