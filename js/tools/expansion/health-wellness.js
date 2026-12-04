import * as logic from '../../logic/expansion/health-wellness.js';
import { mountExpansionTool } from '../expansion-runner.js';

const HEALTH_DISCLAIMER = 'Educational wellness estimates only — not medical diagnosis, treatment, or clinical advice.';

const SPECS = {
  'bmi-calculator': {
    actionLabel: 'Calculate BMI',
    disclaimer: HEALTH_DISCLAIMER,
    fields: [
      { name: 'weightKg', label: 'Weight (kg)', defaultValue: 70, min: 15 },
      { name: 'heightCm', label: 'Height (cm)', defaultValue: 175, min: 80 }
    ],
    run: (v) => {
      const r = logic.calcBmi(v);
      return { stats: [{ label: 'BMI', value: r.bmi }, { label: 'Category', value: r.category }, { label: 'Healthy Weight Range', value: `${r.healthyMinKg}–${r.healthyMaxKg} kg` }] };
    }
  },
  'bmr-tdee-calculator': {
    actionLabel: 'Calculate BMR & TDEE',
    disclaimer: HEALTH_DISCLAIMER,
    fields: [
      { name: 'sex', label: 'Sex', type: 'select', defaultValue: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
      { name: 'age', label: 'Age (years)', defaultValue: 30, min: 15 },
      { name: 'weightKg', label: 'Weight (kg)', defaultValue: 72, min: 25 },
      { name: 'heightCm', label: 'Height (cm)', defaultValue: 175, min: 100 },
      { name: 'activityMultiplier', label: 'Activity Level', type: 'select', defaultValue: '1.55', options: [{ value: '1.2', label: 'Sedentary (1.2)' }, { value: '1.375', label: 'Lightly Active (1.375)' }, { value: '1.55', label: 'Moderately Active (1.55)' }, { value: '1.725', label: 'Very Active (1.725)' }] }
    ],
    run: (v) => {
      const r = logic.calcBmrTdee(v);
      return { stats: [{ label: 'Basal BMR', value: `${r.bmr} kcal` }, { label: 'Maintenance TDEE', value: `${r.tdee} kcal` }, { label: 'Mild Deficit Target', value: `${r.mildLossCalories} kcal` }] };
    }
  },
  'ideal-body-weight-calculator': {
    actionLabel: 'Calculate Ideal Range',
    disclaimer: HEALTH_DISCLAIMER,
    fields: [
      { name: 'sex', label: 'Sex', type: 'select', defaultValue: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
      { name: 'heightCm', label: 'Height (cm)', defaultValue: 175, min: 130, max: 230 }
    ],
    run: (v) => {
      const r = logic.calcIdealBodyWeight(v);
      return { stats: [{ label: 'Devine Formula', value: `${r.devineKg} kg` }, { label: 'Robinson Formula', value: `${r.robinsonKg} kg` }] };
    }
  },
  'body-fat-navy-calculator': {
    actionLabel: 'Estimate Body Fat',
    disclaimer: HEALTH_DISCLAIMER,
    fields: [
      { name: 'sex', label: 'Sex', type: 'select', defaultValue: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
      { name: 'heightCm', label: 'Height (cm)', defaultValue: 175, min: 120 },
      { name: 'neckCm', label: 'Neck Circumference (cm)', defaultValue: 38, min: 20 },
      { name: 'waistCm', label: 'Waist Circumference (cm)', defaultValue: 84, min: 40 },
      { name: 'hipCm', label: 'Hip (cm, Female only)', defaultValue: 95, min: 50 }
    ],
    run: (v) => {
      const r = logic.calcNavyBodyFat(v);
      return { stats: [{ label: 'Estimated Body Fat', value: `${r.bodyFatPercent}%` }] };
    }
  },
  'waist-to-height-ratio-calculator': {
    actionLabel: 'Check WHtR',
    disclaimer: HEALTH_DISCLAIMER,
    fields: [
      { name: 'waistCm', label: 'Waist (cm)', defaultValue: 82, min: 40 },
      { name: 'heightCm', label: 'Height (cm)', defaultValue: 175, min: 80 }
    ],
    run: (v) => {
      const r = logic.calcWaistToHeight(v);
      return { stats: [{ label: 'Waist-to-Height Ratio', value: r.ratio }, { label: '0.50 Benchmark Max', value: `${r.maxRecommendedWaistCm} cm` }, { label: 'Assessment', value: r.status }] };
    }
  },
  'target-sleep-bedtime-calculator': {
    actionLabel: 'Check Sleep Target',
    disclaimer: HEALTH_DISCLAIMER,
    fields: [{ name: 'ageYears', label: 'Age (years)', defaultValue: 28, min: 1, max: 110 }],
    run: (v) => {
      const r = logic.recommendSleepTarget(v);
      return { stats: [{ label: 'Age', value: `${r.age} yrs` }, { label: 'Recommended Sleep', value: r.recommendedRange }] };
    }
  },
  'caffeine-half-life-calculator': {
    actionLabel: 'Estimate Clearance',
    disclaimer: HEALTH_DISCLAIMER,
    fields: [
      { name: 'caffeineMg', label: 'Caffeine Intake (mg)', defaultValue: 200, min: 1 },
      { name: 'hoursElapsed', label: 'Hours Elapsed', defaultValue: 5, min: 0 },
      { name: 'bedtimeTargetMg', label: 'Bedtime Cutoff Level (mg)', defaultValue: 50, min: 5 }
    ],
    run: (v) => {
      const r = logic.calcCaffeineClearance(v);
      return { stats: [{ label: 'Remaining Caffeine', value: `${r.remainingMg} mg` }, { label: 'Hours Until Cutoff', value: `${r.hoursToCutoff} hrs` }] };
    }
  },
  'blood-alcohol-estimator': {
    actionLabel: 'Estimate Widmark BAC',
    disclaimer: 'Purely educational Widmark formula estimate. Never use this tool to decide whether it is safe to drive.',
    fields: [
      { name: 'alcoholGrams', label: 'Pure Alcohol Consumed (g, ~14g/drink)', defaultValue: 28, min: 1 },
      { name: 'weightKg', label: 'Body Weight (kg)', defaultValue: 70, min: 30 },
      { name: 'sex', label: 'Sex', type: 'select', defaultValue: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
      { name: 'hoursSinceFirstDrink', label: 'Hours Since First Drink', defaultValue: 2, min: 0 }
    ],
    run: (v) => {
      const r = logic.estimateWidmarkBac(v);
      return { stats: [{ label: 'Estimated BAC', value: `${r.bac}%` }, { label: 'Est. Hours to 0.00%', value: `${r.hoursToZero} hrs` }] };
    }
  },
  'pregnancy-due-date-calculator': {
    actionLabel: 'Estimate Due Date',
    disclaimer: HEALTH_DISCLAIMER,
    fields: [
      { name: 'lmpDate', label: 'First Day of Last Period', type: 'date', defaultValue: '2026-09-01' },
      { name: 'cycleDays', label: 'Average Cycle Length (days)', defaultValue: 28, min: 20, max: 45 }
    ],
    run: (v) => {
      const r = logic.calcDueDate(v);
      return { stats: [{ label: 'Estimated Due Date', value: r.estimatedDueDate }, { label: 'Gestation Span', value: `${r.gestationTotalDays} days` }] };
    }
  },
  'stress-breathing-pacer': {
    actionLabel: 'Plan Breathing Session',
    disclaimer: HEALTH_DISCLAIMER,
    fields: [
      { name: 'pattern', label: 'Breathing Pattern', type: 'select', defaultValue: 'box', options: [{ value: 'box', label: 'Box Breathing (4-4-4-4)' }, { value: '478', label: 'Relaxing (4-7-8)' }, { value: 'coherent', label: 'Coherent (5-5)' }] },
      { name: 'cycles', label: 'Number of Cycles', defaultValue: 6, min: 1, max: 60 }
    ],
    run: (v) => {
      const r = logic.calcBreathingCadence(v);
      return { stats: [{ label: 'Pattern', value: r.patternLabel }, { label: 'Seconds / Cycle', value: `${r.secPerCycle}s` }, { label: 'Total Session Time', value: `${r.totalSeconds}s (${r.minutes} min)` }] };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
