import * as logic from '../../logic/expansion/family-children.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'baby-feeding-schedule-calculator': {
    actionLabel: 'Estimate Feeding',
    disclaimer: 'General infant guideline only — consult your pediatrician for personalized feeding schedules.',
    fields: [
      { name: 'babyWeightKg', label: 'Baby Weight (kg)', defaultValue: 5.5, min: 1.5 },
      { name: 'feedingsPerDay', label: 'Feedings / Day', defaultValue: 8, min: 2, max: 16 }
    ],
    run: (v) => {
      const r = logic.calcBabyFeeding(v);
      return { stats: [{ label: 'Daily Total', value: `${r.dailyMl} ml (${r.dailyOz} oz)` }, { label: 'Per Feeding', value: `${r.perFeedMl} ml` }] };
    }
  },
  'diaper-cost-budget-calculator': {
    actionLabel: 'Calculate Diaper Cost',
    fields: [
      { name: 'diapersPerDay', label: 'Diapers / Day', defaultValue: 7, min: 1 },
      { name: 'pricePerDiaper', label: 'Unit Cost / Diaper', defaultValue: 0.28, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcDiaperBudget(v);
      return { stats: [{ label: 'Monthly Diapers', value: r.monthlyCount }, { label: 'Monthly Cost', value: r.monthlyCost }, { label: 'Yearly Cost', value: r.yearlyCost }] };
    }
  },
  'child-height-predictor': {
    actionLabel: 'Predict Adult Height',
    fields: [
      { name: 'fatherCm', label: 'Father Height (cm)', defaultValue: 178, min: 120 },
      { name: 'motherCm', label: 'Mother Height (cm)', defaultValue: 165, min: 120 },
      { name: 'childSex', label: 'Child Sex', type: 'select', defaultValue: 'boy', options: [{ value: 'boy', label: 'Boy' }, { value: 'girl', label: 'Girl' }] }
    ],
    run: (v) => {
      const r = logic.predictChildHeight(v);
      return { stats: [{ label: 'Mid-Parental Estimate', value: `${r.predictedCm} cm (${r.predictedFtIn})` }, { label: 'Typical Range (±8.5 cm)', value: r.rangeCm }] };
    }
  },
  'allowance-chore-points-calculator': {
    actionLabel: 'Calculate Allowance',
    fields: [
      { name: 'pointsEarned', label: 'Chore Points Earned', defaultValue: 18, min: 0 },
      { name: 'ratePerPoint', label: 'Reward / Point', defaultValue: 0.5, min: 0 },
      { name: 'savePercent', label: 'Savings Jar Split (%)', defaultValue: 25, min: 0, max: 100 }
    ],
    run: (v) => {
      const r = logic.calcKidsAllowance(v);
      return { stats: [{ label: 'Total Earned', value: r.totalPayout }, { label: 'Savings Jar', value: r.savingsAmount }, { label: 'Spendable', value: r.spendAmount }] };
    }
  },
  'screen-free-activity-picker': {
    actionLabel: 'Pick Activity',
    fields: [
      { name: 'ageGroup', label: 'Age Group', type: 'select', defaultValue: 'young', options: [{ value: 'young', label: 'Ages 3–7' }, { value: 'tween', label: 'Ages 8–13' }] },
      { name: 'setting', label: 'Setting', type: 'select', defaultValue: 'indoor', options: [{ value: 'indoor', label: 'Indoor' }, { value: 'outdoor', label: 'Outdoor' }] }
    ],
    run: (v) => {
      const r = logic.pickScreenFreeActivity(v);
      return { stats: [{ label: 'Suggested Screen-Free Idea', value: r.activity }] };
    }
  },
  'college-savings-529-estimator': {
    actionLabel: 'Calculate Monthly Target',
    fields: [
      { name: 'childAge', label: 'Child Current Age', defaultValue: 4, min: 0, max: 17 },
      { name: 'targetAge', label: 'College Start Age', defaultValue: 18, min: 1, max: 25 },
      { name: 'goalAmount', label: 'Target Fund Goal', defaultValue: 60000, min: 100 },
      { name: 'currentSaved', label: 'Current Savings', defaultValue: 5000, min: 0 },
      { name: 'annualReturnPct', label: 'Expected Annual Return (%)', defaultValue: 6, min: 0, max: 20 }
    ],
    run: (v) => {
      const r = logic.estimateCollegeSavings(v);
      return { stats: [{ label: 'Years Remaining', value: r.yearsLeft }, { label: 'Monthly Contribution Needed', value: r.monthlyNeeded.toLocaleString() }] };
    }
  },
  'family-chore-fairness-splitter': {
    actionLabel: 'Balance Chores',
    fields: [
      { name: 'totalWeeklyMinutes', label: 'Total Weekly Chore Minutes', defaultValue: 240, min: 10 },
      { name: 'adults', label: 'Adults', defaultValue: 2, min: 1 },
      { name: 'teens', label: 'Teens', defaultValue: 1, min: 0 },
      { name: 'kids', label: 'Younger Kids', defaultValue: 1, min: 0 }
    ],
    run: (v) => {
      const r = logic.balanceFamilyChores(v);
      return { stats: [{ label: 'Per Adult / Week', value: `${r.adultMinutes} min` }, { label: 'Per Teen / Week', value: `${r.teenMinutes} min` }, { label: 'Per Kid / Week', value: `${r.kidMinutes} min` }] };
    }
  },
  'babysitter-pay-calculator': {
    actionLabel: 'Calculate Pay',
    fields: [
      { name: 'hours', label: 'Total Hours', defaultValue: 4.5, min: 0.25 },
      { name: 'baseHourlyRate', label: 'Base Hourly Rate', defaultValue: 18, min: 0 },
      { name: 'extraChildren', label: 'Additional Children', defaultValue: 1, min: 0 },
      { name: 'extraChildHourly', label: 'Extra Child Rate / hr', defaultValue: 3, min: 0 },
      { name: 'overtimeAfterHours', label: 'Overtime After (hrs)', defaultValue: 8, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcBabysitterPay(v);
      return { stats: [{ label: 'Effective Rate / hr', value: r.effectiveHourlyRate }, { label: 'Total Payout', value: r.totalPay }] };
    }
  },
  'pediatric-growth-bmi-helper': {
    actionLabel: 'Compute Summary',
    disclaimer: HEALTH_NOTE(),
    fields: [
      { name: 'ageMonths', label: 'Child Age (months)', defaultValue: 60, min: 1, max: 228 },
      { name: 'weightKg', label: 'Weight (kg)', defaultValue: 18, min: 2 },
      { name: 'heightCm', label: 'Height (cm)', defaultValue: 110, min: 45 }
    ],
    run: (v) => {
      const r = logic.calcChildGrowthSummary(v);
      return { stats: [{ label: 'Age', value: `${r.ageYears} yrs` }, { label: 'Raw BMI', value: r.bmi }], note: r.note };
    }
  },
  'school-supply-budget-planner': {
    actionLabel: 'Calculate School Budget',
    fields: [
      { name: 'students', label: 'Number of Students', defaultValue: 2, min: 1 },
      { name: 'backpackCost', label: 'Backpack / Child', defaultValue: 35, min: 0 },
      { name: 'stationeryCost', label: 'Books & Stationery / Child', defaultValue: 45, min: 0 },
      { name: 'uniformCost', label: 'Uniform & Shoes / Child', defaultValue: 60, min: 0 }
    ],
    run: (v) => {
      const r = logic.planSchoolSupplyBudget(v);
      return { stats: [{ label: 'Cost Per Child', value: r.perChild }, { label: 'Total Family Budget', value: r.totalBudget }] };
    }
  }
};

function HEALTH_NOTE() {
  return 'Informational summary only; always evaluate child growth with official WHO/CDC percentile charts and a pediatrician.';
}

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
