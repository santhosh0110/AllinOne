import * as logic from '../../logic/expansion/fitness-sports.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'running-pace-split-calculator': {
    actionLabel: 'Calculate Pace & Splits',
    fields: [
      { name: 'distanceKm', label: 'Distance (km)', defaultValue: 10, min: 0.1 },
      { name: 'minutes', label: 'Target Time (minutes)', defaultValue: 50, min: 0.5 }
    ],
    run: (v) => {
      const r = logic.calcRunningPace(v);
      return { stats: [{ label: 'Pace / km', value: r.pacePerKm }, { label: 'Pace / mile', value: r.pacePerMile }, { label: 'Est. 5K', value: r.est5k }, { label: 'Est. 10K', value: r.est10k }, { label: 'Est. Half Marathon', value: r.estHalf }, { label: 'Est. Marathon', value: r.estMarathon }] };
    }
  },
  'one-rep-max-calculator': {
    actionLabel: 'Calculate 1RM',
    fields: [
      { name: 'weightLifted', label: 'Weight Lifted (kg or lbs)', defaultValue: 80, min: 1 },
      { name: 'reps', label: 'Clean Reps Completed (1–20)', defaultValue: 5, min: 1, max: 20 }
    ],
    run: (v) => {
      const r = logic.calcOneRepMax(v);
      return { stats: [{ label: 'Epley 1RM', value: r.epley1Rm }, { label: 'Brzycki 1RM', value: r.brzycki1Rm }, { label: '85% (~5 reps)', value: r.pct85 }, { label: '75% (~10 reps)', value: r.pct75 }] };
    }
  },
  'heart-rate-zones-calculator': {
    actionLabel: 'Calculate Zones',
    fields: [
      { name: 'age', label: 'Age (years)', defaultValue: 30, min: 10 },
      { name: 'restingHr', label: 'Resting Heart Rate (bpm)', defaultValue: 62, min: 30, max: 120 }
    ],
    run: (v) => {
      const r = logic.calcHeartRateZones(v);
      return { stats: [{ label: 'Est. Max HR', value: `${r.maxHr} bpm` }, { label: 'Zone 2 (Easy)', value: r.zone2Easy }, { label: 'Zone 3 (Tempo)', value: r.zone3Tempo }, { label: 'Zone 4 (Threshold)', value: r.zone4Threshold }, { label: 'Zone 5 (Max)', value: r.zone5Max }] };
    }
  },
  'cycling-power-watts-kg-calculator': {
    actionLabel: 'Calculate Watts/kg',
    fields: [
      { name: 'ftpWatts', label: 'FTP Power (Watts)', defaultValue: 240, min: 30 },
      { name: 'weightKg', label: 'Rider Weight (kg)', defaultValue: 72, min: 30 }
    ],
    run: (v) => {
      const r = logic.calcCyclingWattsKg(v);
      return { stats: [{ label: 'Power-to-Weight', value: `${r.wattsPerKg} W/kg` }, { label: 'Tier', value: r.tier }] };
    }
  },
  'calories-burned-met-calculator': {
    actionLabel: 'Estimate Burn',
    fields: [
      { name: 'met', label: 'Activity MET (e.g. Run=9.8, Walk=3.8)', defaultValue: 8, min: 1 },
      { name: 'weightKg', label: 'Body Weight (kg)', defaultValue: 70, min: 20 },
      { name: 'durationMinutes', label: 'Duration (min)', defaultValue: 45, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcCaloriesBurnedMet(v);
      return { stats: [{ label: 'Estimated Burn', value: `${r.calories} kcal` }, { label: 'Rate', value: `${r.caloriesPerMinute} kcal/min` }] };
    }
  },
  'vo2-max-cooper-estimator': {
    actionLabel: 'Estimate VO2 Max',
    fields: [{ name: 'distanceMeters', label: '12-Min Cooper Run Distance (m)', defaultValue: 2400, min: 600 }],
    run: (v) => {
      const r = logic.estimateVo2MaxCooper(v);
      return { stats: [{ label: 'Estimated VO2 Max', value: `${r.vo2Max} ml/kg/min` }] };
    }
  },
  'wilks-strength-score-calculator': {
    actionLabel: 'Calculate Dots Score',
    fields: [
      { name: 'bodyWeightKg', label: 'Lifter Body Weight (kg)', defaultValue: 80, min: 35 },
      { name: 'totalLiftedKg', label: 'Squat + Bench + Deadlift Total (kg)', defaultValue: 500, min: 20 },
      { name: 'sex', label: 'Division', type: 'select', defaultValue: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] }
    ],
    run: (v) => {
      const r = logic.calcDotsStrengthScore(v);
      return { stats: [{ label: 'DOTS Score', value: r.dotsScore }, { label: 'Bodyweight Multiple', value: `${r.bodyweightRatio}×` }] };
    }
  },
  'swim-pace-css-calculator': {
    actionLabel: 'Calculate CSS Pace',
    fields: [
      { name: 'time400mSeconds', label: '400m Time Trial (seconds)', defaultValue: 400, min: 150 },
      { name: 'time200mSeconds', label: '200m Time Trial (seconds)', defaultValue: 185, min: 60 }
    ],
    run: (v) => {
      const r = logic.calcSwimCssPace(v);
      return { stats: [{ label: 'CSS Pace / 100m', value: r.cssPer100m }, { label: 'Seconds / 100m', value: `${r.cssSeconds}s` }] };
    }
  },
  'step-stride-distance-calculator': {
    actionLabel: 'Convert Steps',
    fields: [
      { name: 'steps', label: 'Total Steps', defaultValue: 10000, min: 1 },
      { name: 'heightCm', label: 'Height (cm)', defaultValue: 175, min: 80 }
    ],
    run: (v) => {
      const r = logic.calcStepsDistance(v);
      return { stats: [{ label: 'Distance (km)', value: `${r.distanceKm} km` }, { label: 'Distance (miles)', value: `${r.distanceMiles} mi` }, { label: 'Est. Stride', value: `${r.strideCm} cm` }] };
    }
  },
  'race-hydration-sodium-calculator': {
    actionLabel: 'Calculate Sweat Plan',
    fields: [
      { name: 'preWeightKg', label: 'Pre-Session Weight (kg)', defaultValue: 70, min: 25 },
      { name: 'postWeightKg', label: 'Post-Session Weight (kg)', defaultValue: 69.2, min: 25 },
      { name: 'fluidDrunkMl', label: 'Fluid Consumed (ml)', defaultValue: 500, min: 0 },
      { name: 'durationHours', label: 'Session Duration (hrs)', defaultValue: 1.5, min: 0.25 },
      { name: 'sodiumMgPerLiter', label: 'Sweat Sodium Concentration (mg/L)', defaultValue: 700, min: 200 }
    ],
    run: (v) => {
      const r = logic.calcRaceHydration(v);
      return { stats: [{ label: 'Sweat Rate', value: `${r.sweatRateLPerHr} L/hr` }, { label: 'Fluid Target', value: `${r.targetFluidMlPerHr} ml/hr` }, { label: 'Sodium Target', value: `${r.targetSodiumMgPerHr} mg/hr` }] };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
