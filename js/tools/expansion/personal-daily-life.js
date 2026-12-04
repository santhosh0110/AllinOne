import * as logic from '../../logic/expansion/personal-daily-life.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'habit-streak-calculator': {
    actionLabel: 'Calculate Consistency',
    exampleText: '24 completed days out of 30 equals 80% consistency and 42 days left to reach a 66-day habit goal.',
    fields: [
      { name: 'completedDays', label: 'Completed Days', defaultValue: 24, min: 0 },
      { name: 'totalDays', label: 'Total Elapsed Days', defaultValue: 30, min: 1 },
      { name: 'targetStreak', label: 'Target Streak Milestone (Days)', defaultValue: 66, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcHabitStreak(v);
      return {
        stats: [
          { label: 'Consistency Rate', value: `${r.rate}%` },
          { label: 'Days to Milestone', value: r.remaining }
        ]
      };
    }
  },
  'sleep-cycle-calculator': {
    actionLabel: 'Calculate Sleep Times',
    exampleText: 'Waking up at 07:00 with a 15-minute wind-down recommends sleeping at 23:15 (5 cycles / 7.5 hrs).',
    fields: [
      { name: 'mode', label: 'I know my...', type: 'select', defaultValue: 'wake', options: [{ value: 'wake', label: 'Desired Wake-Up Time' }, { value: 'sleep', label: 'Planned Bedtime' }] },
      { name: 'time', label: 'Clock Time (24h HH:MM)', type: 'time', defaultValue: '07:00' },
      { name: 'fallAsleepMinutes', label: 'Time to Fall Asleep (min)', defaultValue: 15, min: 0, max: 90 }
    ],
    run: (v) => {
      const r = logic.calcSleepCycles(v);
      return {
        stats: r.cycles.map((c) => ({ label: `${c.cycles} Cycles (${c.hours}h)`, value: c.time })),
        note: r.mode === 'wake' ? 'Suggested bedtimes to wake between 90-minute REM cycles.' : 'Suggested wake-up times after 4–6 complete 90-minute cycles.'
      };
    }
  },
  'morning-routine-planner': {
    actionLabel: 'Plan Wake-Up Time',
    exampleText: 'Leaving at 08:30 with 30m prep, 20m breakfast, 25m commute, and 10m buffer requires waking at 07:05.',
    fields: [
      { name: 'departTime', label: 'Target Arrival / Departure Time', type: 'time', defaultValue: '08:30' },
      { name: 'prepMinutes', label: 'Hygiene & Getting Dressed (min)', defaultValue: 30, min: 0 },
      { name: 'breakfastMinutes', label: 'Breakfast & Coffee (min)', defaultValue: 20, min: 0 },
      { name: 'commuteMinutes', label: 'Commute (min)', defaultValue: 25, min: 0 },
      { name: 'bufferMinutes', label: 'Buffer Time (min)', defaultValue: 10, min: 0 }
    ],
    run: (v) => {
      const r = logic.planMorningRoutine(v);
      return {
        stats: [
          { label: 'Recommended Wake-Up', value: r.wakeUpTime },
          { label: 'Total Routine Duration', value: `${r.totalMinutes} min` }
        ]
      };
    }
  },
  'water-intake-calculator': {
    actionLabel: 'Calculate Hydration',
    exampleText: '70 kg with 30 min exercise in temperate climate recommends ~2.66 L/day (11 glasses).',
    fields: [
      { name: 'weightKg', label: 'Body Weight (kg)', defaultValue: 70, min: 15 },
      { name: 'exerciseMinutes', label: 'Daily Exercise (min)', defaultValue: 30, min: 0 },
      { name: 'climate', label: 'Climate', type: 'select', defaultValue: 'temperate', options: [{ value: 'temperate', label: 'Temperate' }, { value: 'humid', label: 'Warm / Humid' }, { value: 'hot', label: 'Hot / Dry' }] }
    ],
    run: (v) => {
      const r = logic.calcWaterIntake(v);
      return {
        stats: [
          { label: 'Daily Target', value: `${r.liters} L` },
          { label: 'Milliliters', value: `${r.ml} ml` },
          { label: '250ml Glasses', value: `${r.glasses250ml} glasses` }
        ]
      };
    }
  },
  'commute-time-calculator': {
    actionLabel: 'Calculate Commute Hours',
    exampleText: '35 min one-way, 5 days/week for 48 weeks = 280 hours (35 full 8-hour workdays) per year.',
    fields: [
      { name: 'oneWayMinutes', label: 'One-Way Commute (min)', defaultValue: 35, min: 1 },
      { name: 'daysPerWeek', label: 'Commute Days / Week', defaultValue: 5, min: 1, max: 7 },
      { name: 'weeksPerYear', label: 'Working Weeks / Year', defaultValue: 48, min: 1, max: 52 }
    ],
    run: (v) => {
      const r = logic.calcCommuteTime(v);
      return {
        stats: [
          { label: 'Weekly Hours', value: `${r.weeklyHours} hrs` },
          { label: 'Yearly Hours', value: `${r.yearlyHours} hrs` },
          { label: '8-Hr Workdays / Year', value: r.workdaysPerYear },
          { label: '24-Hr Days / Year', value: r.fullDaysPerYear }
        ]
      };
    }
  },
  'screen-time-estimator': {
    actionLabel: 'Estimate Screen Time',
    exampleText: '5 hours/day equals 1,825 hours (76 full 24-hour days) per year.',
    fields: [
      { name: 'dailyHours', label: 'Daily Screen Time (hours)', defaultValue: 5, min: 0, max: 24 },
      { name: 'years', label: 'Projection Horizon (years)', defaultValue: 10, min: 1, max: 80 }
    ],
    run: (v) => {
      const r = logic.estimateScreenTime(v);
      return {
        stats: [
          { label: 'Hours / Year', value: r.hoursPerYear.toLocaleString() },
          { label: '24-Hr Days / Year', value: r.daysPerYear },
          { label: 'Total Days in Horizon', value: r.totalDays.toLocaleString() },
          { label: 'Waking Years Spent', value: r.totalYearsWaking }
        ]
      };
    }
  },
  'chore-rotation-generator': {
    actionLabel: 'Generate Rotation',
    downloadFilename: 'chore-rotation.txt',
    exampleText: 'Enter comma-separated names and chores to rotate tasks fairly week by week.',
    fields: [
      { name: 'membersText', label: 'Household Members (comma-separated)', type: 'text', defaultValue: 'Alex, Sam, Jordan', fullWidth: true },
      { name: 'choresText', label: 'Chores (comma-separated)', type: 'text', defaultValue: 'Dishes, Vacuuming, Trash, Bathroom', fullWidth: true },
      { name: 'weeks', label: 'Weeks to Plan', defaultValue: 4, min: 1, max: 12 }
    ],
    run: (v) => {
      const r = logic.generateChoreRotation(v);
      const rows = [];
      const lines = [];
      for (const wk of r.schedule) {
        for (const a of wk.assignments) {
          rows.push([`Week ${wk.week}`, a.chore, a.member]);
          lines.push(`Week ${wk.week}: ${a.chore} -> ${a.member}`);
        }
      }
      return {
        columns: ['Week', 'Chore', 'Assigned To'],
        rows,
        downloadText: lines.join('\n'),
        copyText: lines.join('\n')
      };
    }
  },
  'packing-list-generator': {
    actionLabel: 'Build Checklist',
    downloadFilename: 'packing-checklist.txt',
    exampleText: 'Select 4 days with cold climate and business toggle to generate an instant checklist.',
    fields: [
      { name: 'days', label: 'Trip Duration (days)', defaultValue: 4, min: 1, max: 60 },
      { name: 'climate', label: 'Destination Climate', type: 'select', defaultValue: 'mild', options: [{ value: 'mild', label: 'Mild / Warm' }, { value: 'cold', label: 'Cold' }, { value: 'rainy', label: 'Rainy' }] },
      { name: 'businessTrip', label: 'Include Business / Laptop Essentials', type: 'checkbox', defaultValue: false }
    ],
    run: (v) => {
      const r = logic.generatePackingList(v);
      const text = r.items.map((item) => `[ ] ${item}`).join('\n');
      return {
        stats: [{ label: 'Total Essentials', value: r.items.length }],
        outputText: text
      };
    }
  },
  'reading-time-calculator': {
    actionLabel: 'Calculate Reading Time',
    exampleText: 'A 320-page book at 275 words/page and 220 WPM takes ~6.7 hours (14 days at 30 min/day).',
    fields: [
      { name: 'totalPages', label: 'Book Pages', defaultValue: 320, min: 1 },
      { name: 'wordsPerPage', label: 'Avg Words / Page', defaultValue: 275, min: 50 },
      { name: 'readingWpm', label: 'Reading Speed (WPM)', defaultValue: 220, min: 50 },
      { name: 'minutesPerDay', label: 'Daily Reading Time (min)', defaultValue: 30, min: 5 }
    ],
    run: (v) => {
      const r = logic.calcReadingTime(v);
      return {
        stats: [
          { label: 'Estimated Words', value: r.totalWords.toLocaleString() },
          { label: 'Total Hours', value: `${r.totalHours} hrs` },
          { label: 'Days to Finish', value: `${r.daysToFinish} days` }
        ]
      };
    }
  },
  'decision-matrix-scorer': {
    actionLabel: 'Score Options',
    exampleText: 'Compare two choices objectively across weighted Cost, Quality, and Speed criteria.',
    fields: [
      { name: 'optionAName', label: 'Option A Name', type: 'text', defaultValue: 'Laptop A' },
      { name: 'optionBName', label: 'Option B Name', type: 'text', defaultValue: 'Laptop B' },
      { name: 'weightCost', label: 'Cost Weight (1–10)', defaultValue: 4, min: 1, max: 10 },
      { name: 'weightQuality', label: 'Quality Weight (1–10)', defaultValue: 4, min: 1, max: 10 },
      { name: 'weightSpeed', label: 'Speed Weight (1–10)', defaultValue: 2, min: 1, max: 10 },
      { name: 'aCost', label: 'Option A Cost Score (1–10)', defaultValue: 7, min: 1, max: 10 },
      { name: 'bCost', label: 'Option B Cost Score (1–10)', defaultValue: 9, min: 1, max: 10 },
      { name: 'aQuality', label: 'Option A Quality Score (1–10)', defaultValue: 9, min: 1, max: 10 },
      { name: 'bQuality', label: 'Option B Quality Score (1–10)', defaultValue: 6, min: 1, max: 10 },
      { name: 'aSpeed', label: 'Option A Speed Score (1–10)', defaultValue: 8, min: 1, max: 10 },
      { name: 'bSpeed', label: 'Option B Speed Score (1–10)', defaultValue: 7, min: 1, max: 10 }
    ],
    run: (v) => {
      const r = logic.scoreDecisionMatrix(v);
      return {
        stats: [
          { label: r.optionAName, value: r.scoreA },
          { label: r.optionBName, value: r.scoreB },
          { label: 'Recommended Winner', value: r.winner }
        ]
      };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
