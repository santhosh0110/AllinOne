import * as logic from '../../logic/expansion/construction-maintenance.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'concrete-volume-bag-calculator': {
    actionLabel: 'Calculate Concrete Bags',
    fields: [
      { name: 'lengthM', label: 'Length (m)', defaultValue: 4, min: 0.1 },
      { name: 'widthM', label: 'Width (m)', defaultValue: 3, min: 0.1 },
      { name: 'thicknessCm', label: 'Slab Thickness (cm)', defaultValue: 12, min: 1 },
      { name: 'bagYieldCubicMeters', label: 'Yield / Bag (m³, e.g. 0.014)', defaultValue: 0.014, min: 0.005 }
    ],
    run: (v) => {
      const r = logic.calcConcreteBags(v);
      return { stats: [{ label: 'Slab Volume', value: `${r.volumeM3} m³` }, { label: 'Bags Needed (+5% waste)', value: r.bagsNeededWithWaste }] };
    }
  },
  'tile-flooring-waste-calculator': {
    actionLabel: 'Calculate Tiles & Boxes',
    fields: [
      { name: 'roomAreaSqM', label: 'Floor Area (m²)', defaultValue: 20, min: 0.5 },
      { name: 'tileWidthCm', label: 'Tile Width (cm)', defaultValue: 60, min: 2 },
      { name: 'tileLengthCm', label: 'Tile Length (cm)', defaultValue: 60, min: 2 },
      { name: 'tilesPerBox', label: 'Tiles / Box', defaultValue: 4, min: 1 },
      { name: 'wastePct', label: 'Cutting Waste (%)', defaultValue: 10, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcTileFlooring(v);
      return { stats: [{ label: 'Tiles Needed', value: r.tilesNeeded }, { label: 'Boxes to Order', value: r.boxesNeeded }] };
    }
  },
  'brick-masonry-wall-calculator': {
    actionLabel: 'Estimate Bricks',
    fields: [
      { name: 'wallLengthM', label: 'Wall Length (m)', defaultValue: 6, min: 0.5 },
      { name: 'wallHeightM', label: 'Wall Height (m)', defaultValue: 2.8, min: 0.5 },
      { name: 'bricksPerSqM', label: 'Bricks / m²', defaultValue: 60, min: 10 },
      { name: 'wastePct', label: 'Wastage (%)', defaultValue: 5, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcBrickMasonry(v);
      return { stats: [{ label: 'Wall Surface Area', value: `${r.wallAreaSqM} m²` }, { label: 'Total Bricks (+Waste)', value: r.totalBricks.toLocaleString() }] };
    }
  },
  'staircase-riser-tread-calculator': {
    actionLabel: 'Calculate Steps',
    fields: [
      { name: 'totalRiseCm', label: 'Total Rise (cm)', defaultValue: 280, min: 30 },
      { name: 'targetRiserCm', label: 'Target Riser Height (cm)', defaultValue: 17.5, min: 10 },
      { name: 'treadRunCm', label: 'Tread Depth (cm)', defaultValue: 27, min: 18 }
    ],
    run: (v) => {
      const r = logic.calcStaircaseRiserTread(v);
      return { stats: [{ label: 'Total Risers / Steps', value: r.steps }, { label: 'Exact Riser Height', value: `${r.actualRiserCm} cm` }, { label: 'Total Horizontal Run', value: `${r.totalRunCm} cm` }, { label: 'Stair Angle', value: `${r.angleDeg}°` }] };
    }
  },
  'roof-pitch-rafter-calculator': {
    actionLabel: 'Calculate Roof Pitch',
    fields: [
      { name: 'rise', label: 'Rise (per Run)', defaultValue: 6, min: 0.1 },
      { name: 'run', label: 'Run', defaultValue: 12, min: 1 },
      { name: 'spanWidth', label: 'Building Span Width', defaultValue: 24, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcRoofPitchRafter(v);
      return { stats: [{ label: 'Pitch Ratio', value: r.pitchLabel }, { label: 'Slope Angle', value: `${r.slopeDegrees}°` }, { label: 'Half-Span Rafter Length', value: r.rafterLength }] };
    }
  },
  'lumber-board-feet-calculator': {
    actionLabel: 'Calculate Board Feet',
    fields: [
      { name: 'thicknessIn', label: 'Thickness (inches)', defaultValue: 2, min: 0.25 },
      { name: 'widthIn', label: 'Width (inches)', defaultValue: 6, min: 0.5 },
      { name: 'lengthFt', label: 'Length (feet)', defaultValue: 8, min: 0.5 },
      { name: 'quantity', label: 'Pieces', defaultValue: 12, min: 1 },
      { name: 'pricePerBoardFoot', label: 'Price / Board Foot', defaultValue: 3.5, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcLumberBoardFeet(v);
      return { stats: [{ label: 'Total Board Feet', value: r.totalBoardFeet }, { label: 'Estimated Lumber Cost', value: r.estimatedCost }] };
    }
  },
  'wire-gauge-voltage-drop-calculator': {
    actionLabel: 'Calculate Voltage Drop',
    fields: [
      { name: 'awg', label: 'Copper Wire Gauge (AWG)', type: 'select', defaultValue: '12', options: ['14', '12', '10', '8', '6'] },
      { name: 'oneWayFeet', label: 'One-Way Run (feet)', defaultValue: 100, min: 1 },
      { name: 'currentAmps', label: 'Load Current (Amps)', defaultValue: 15, min: 0.1 },
      { name: 'systemVoltage', label: 'Supply Voltage (V)', defaultValue: 120, min: 5 }
    ],
    run: (v) => {
      const r = logic.calcWireVoltageDrop(v);
      return { stats: [{ label: 'Voltage Drop', value: `${r.voltageDropV} V` }, { label: 'Drop Percentage', value: `${r.dropPercent}%` }, { label: 'NEC Guideline', value: r.status }] };
    }
  },
  'gravel-mulch-tonnage-calculator': {
    actionLabel: 'Calculate Tonnage',
    fields: [
      { name: 'lengthFt', label: 'Area Length (ft)', defaultValue: 40, min: 1 },
      { name: 'widthFt', label: 'Area Width (ft)', defaultValue: 10, min: 1 },
      { name: 'depthInches', label: 'Depth (inches)', defaultValue: 3, min: 0.5 },
      { name: 'densityTonsPerCuYd', label: 'Density (tons/yd³, Gravel≈1.4)', defaultValue: 1.4, min: 0.2 }
    ],
    run: (v) => {
      const r = logic.calcGravelMulchTonnage(v);
      return { stats: [{ label: 'Volume', value: `${r.cubicYards} yd³` }, { label: 'Estimated Weight', value: `${r.tons} tons` }] };
    }
  },
  'drywall-sheet-estimator': {
    actionLabel: 'Estimate Sheets',
    fields: [
      { name: 'wallAreaSqFt', label: 'Wall/Ceiling Area (sq ft)', defaultValue: 640, min: 10 },
      { name: 'sheetSqFt', label: 'Sheet Size', type: 'select', defaultValue: '32', options: [{ value: '32', label: '4×8 ft (32 sq ft)' }, { value: '48', label: '4×12 ft (48 sq ft)' }] },
      { name: 'wastePct', label: 'Waste (%)', defaultValue: 10, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcDrywallSheets(v);
      return { stats: [{ label: 'Drywall Sheets', value: r.sheetsNeeded }, { label: 'Est. Drywall Screws', value: r.screwsNeeded.toLocaleString() }] };
    }
  },
  'pipe-flow-volume-calculator': {
    actionLabel: 'Calculate Pipe Volume',
    fields: [
      { name: 'diameterMm', label: 'Inner Diameter (mm)', defaultValue: 25, min: 2 },
      { name: 'lengthM', label: 'Pipe Length (m)', defaultValue: 20, min: 0.1 },
      { name: 'flowRateLpm', label: 'Flow Rate (L / min)', defaultValue: 30, min: 0.1 }
    ],
    run: (v) => {
      const r = logic.calcPipeFlowVolume(v);
      return { stats: [{ label: 'Internal Volume', value: `${r.volumeLiters} L` }, { label: 'Flow Velocity', value: `${r.velocityMs} m/s` }] };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
