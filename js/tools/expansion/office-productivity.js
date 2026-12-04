import * as logic from '../../logic/expansion/office-productivity.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'meeting-cost-calculator': {
    actionLabel: 'Calculate Meeting Cost',
    fields: [
      { name: 'attendees', label: 'Attendees', defaultValue: 6, min: 1 },
      { name: 'avgHourlyRate', label: 'Avg Hourly Rate ($)', defaultValue: 45, min: 0 },
      { name: 'durationMinutes', label: 'Duration (min)', defaultValue: 45, min: 1 },
      { name: 'meetingsPerMonth', label: 'Meetings / Month', defaultValue: 4, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcMeetingCost(v);
      return { stats: [{ label: 'Single Meeting Cost', value: r.singleCost }, { label: 'Person-Hours', value: r.personHours }, { label: 'Monthly Cost', value: r.monthlyCost }] };
    }
  },
  'work-hours-timesheet-calculator': {
    actionLabel: 'Calculate Timesheet',
    fields: [
      { name: 'mon', label: 'Mon (hrs)', defaultValue: 8, min: 0, max: 24 },
      { name: 'tue', label: 'Tue (hrs)', defaultValue: 8.5, min: 0, max: 24 },
      { name: 'wed', label: 'Wed (hrs)', defaultValue: 9, min: 0, max: 24 },
      { name: 'thu', label: 'Thu (hrs)', defaultValue: 8, min: 0, max: 24 },
      { name: 'fri', label: 'Fri (hrs)', defaultValue: 8.5, min: 0, max: 24 },
      { name: 'hourlyRate', label: 'Hourly Rate', defaultValue: 30, min: 0 },
      { name: 'regularCap', label: 'Regular Cap (hrs)', defaultValue: 40, min: 1 },
      { name: 'overtimeMult', label: 'Overtime Multiplier', defaultValue: 1.5, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcTimesheetHours(v);
      return { stats: [{ label: 'Total Hours', value: r.totalHours }, { label: 'Regular Hours', value: r.regularHours }, { label: 'Overtime Hours', value: r.overtimeHours }, { label: 'Gross Pay', value: r.grossPay }] };
    }
  },
  'eisenhower-matrix-sorter': {
    actionLabel: 'Classify Task',
    fields: [
      { name: 'taskName', label: 'Task Description', type: 'text', defaultValue: 'Prepare quarterly review deck', fullWidth: true },
      { name: 'urgent', label: 'Time-sensitive / Urgent', type: 'checkbox', defaultValue: true },
      { name: 'important', label: 'High-impact / Important', type: 'checkbox', defaultValue: true }
    ],
    run: (v) => {
      const r = logic.sortEisenhowerTask(v);
      return { stats: [{ label: 'Quadrant', value: r.quadrant }], note: r.action };
    }
  },
  'sla-uptime-calculator': {
    actionLabel: 'Calculate Downtime',
    fields: [{ name: 'uptimePercent', label: 'SLA Uptime (%)', defaultValue: 99.9, min: 50, max: 100 }],
    run: (v) => {
      const r = logic.calcSlaDowntime(v);
      return { stats: [{ label: 'Daily Allowed', value: r.dailyDowntime }, { label: 'Monthly Allowed', value: r.monthlyDowntime }, { label: 'Yearly Allowed', value: r.yearlyDowntime }] };
    }
  },
  'project-buffer-estimator': {
    actionLabel: 'Calculate PERT',
    fields: [
      { name: 'optimistic', label: 'Optimistic (days/hrs)', defaultValue: 4, min: 0 },
      { name: 'mostLikely', label: 'Most Likely', defaultValue: 6, min: 0 },
      { name: 'pessimistic', label: 'Pessimistic', defaultValue: 12, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcPertEstimate(v);
      return { stats: [{ label: 'PERT Expected', value: r.expected }, { label: 'Std Deviation (σ)', value: r.stdDev }, { label: '95% Safe Upper Bound', value: r.safe95Upper }] };
    }
  },
  'team-capacity-planner': {
    actionLabel: 'Calculate Capacity',
    fields: [
      { name: 'members', label: 'Team Members', defaultValue: 5, min: 1 },
      { name: 'sprintWorkdays', label: 'Sprint Workdays', defaultValue: 10, min: 1 },
      { name: 'hoursPerDay', label: 'Focus Hours / Day', defaultValue: 6, min: 1, max: 12 },
      { name: 'ptoDaysTotal', label: 'Total PTO / Holiday Days', defaultValue: 3, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcTeamCapacity(v);
      return { stats: [{ label: 'Gross Person-Days', value: r.grossPersonDays }, { label: 'Net Person-Days', value: r.netPersonDays }, { label: 'Net Sprint Hours', value: `${r.netHours} hrs` }] };
    }
  },
  'break-even-productivity-calculator': {
    actionLabel: 'Calculate ROI',
    fields: [
      { name: 'manualMinutesPerRun', label: 'Minutes Saved / Run', defaultValue: 15, min: 0.1 },
      { name: 'runsPerWeek', label: 'Runs / Week', defaultValue: 10, min: 0.1 },
      { name: 'setupHours', label: 'Setup / Build Hours', defaultValue: 12, min: 0.1 }
    ],
    run: (v) => {
      const r = logic.calcAutomationRoi(v);
      return { stats: [{ label: 'Saved / Week', value: `${r.savedHoursPerWeek} hrs` }, { label: 'Break-Even', value: `${r.breakEvenWeeks} weeks` }, { label: 'Year-1 Net Gain', value: `${r.firstYearNetHours} hrs` }] };
    }
  },
  'timezone-meeting-planner': {
    actionLabel: 'Find Overlap',
    fields: [
      { name: 'offsetA', label: 'Team A UTC Offset', defaultValue: -5, min: -12, max: 14 },
      { name: 'offsetB', label: 'Team B UTC Offset', defaultValue: 5.5, min: -12, max: 14 },
      { name: 'startHour', label: 'Workday Start (0–23)', defaultValue: 9, min: 0, max: 23 },
      { name: 'endHour', label: 'Workday End (1–24)', defaultValue: 18, min: 1, max: 24 }
    ],
    run: (v) => {
      const r = logic.findTimezoneOverlap(v);
      return {
        stats: [{ label: 'Overlapping Hours', value: `${r.overlapHours} hrs` }],
        columns: ['UTC', 'Team A Local', 'Team B Local'],
        rows: r.slots.slice(0, 16).map((s) => [s.utc, s.localA, s.localB])
      };
    }
  },
  'deadline-workday-calculator': {
    actionLabel: 'Find Deadline',
    fields: [
      { name: 'startDate', label: 'Start Date', type: 'date', defaultValue: '2026-12-04' },
      { name: 'businessDays', label: 'Working Days to Add', defaultValue: 10, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcWorkdayDeadline(v);
      return { stats: [{ label: 'Target Delivery Date', value: r.deadlineDate }, { label: 'Calendar Days Elapsed', value: r.calendarDays }] };
    }
  },
  'focus-ratio-analyzer': {
    actionLabel: 'Analyze Week',
    fields: [
      { name: 'totalWorkHours', label: 'Total Weekly Hours', defaultValue: 40, min: 1 },
      { name: 'meetingHours', label: 'Meeting Hours', defaultValue: 12, min: 0 },
      { name: 'meetingCount', label: 'Number of Meetings', defaultValue: 8, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcFocusRatio(v);
      return { stats: [{ label: 'Deep Work Hours', value: `${r.deepHours} hrs (${r.deepPct}%)` }, { label: 'Meeting Share', value: `${r.meetingPct}%` }, { label: 'Avg Meeting Length', value: `${r.avgMeetingMins} min` }] };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
