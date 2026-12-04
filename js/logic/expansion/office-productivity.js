/**
 * Pure logic for Subcategory 6: Office & Productivity (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcMeetingCost({ attendees, avgHourlyRate, durationMinutes, meetingsPerMonth = 1 }) {
  const att = Math.round(reqNum(attendees, 'Attendees', { min: 1, max: 500 }));
  const rate = reqNum(avgHourlyRate, 'Average loaded hourly rate', { min: 0, max: 10000 });
  const mins = reqNum(durationMinutes, 'Duration (minutes)', { min: 1, max: 600 });
  const freq = reqNum(meetingsPerMonth, 'Occurrences / month', { min: 1, max: 100 });
  const singleCost = Number((att * rate * (mins / 60)).toFixed(2));
  const personHours = Number((att * (mins / 60)).toFixed(2));
  const monthlyCost = Number((singleCost * freq).toFixed(2));
  return { singleCost, personHours, monthlyCost };
}

export function calcTimesheetHours({ mon = 8, tue = 8, wed = 8, thu = 8, fri = 8, hourlyRate = 30, regularCap = 40, overtimeMult = 1.5 }) {
  const hours =
    reqNum(mon, 'Monday hours', { min: 0, max: 24 }) +
    reqNum(tue, 'Tuesday hours', { min: 0, max: 24 }) +
    reqNum(wed, 'Wednesday hours', { min: 0, max: 24 }) +
    reqNum(thu, 'Thursday hours', { min: 0, max: 24 }) +
    reqNum(fri, 'Friday hours', { min: 0, max: 24 });
  const rate = reqNum(hourlyRate, 'Hourly rate', { min: 0, max: 10000 });
  const cap = reqNum(regularCap, 'Regular weekly cap', { min: 1, max: 80 });
  const mult = reqNum(overtimeMult, 'Overtime multiplier', { min: 1, max: 3 });

  const regularHours = Number(Math.min(hours, cap).toFixed(2));
  const overtimeHours = Number(Math.max(0, hours - cap).toFixed(2));
  const grossPay = Number((regularHours * rate + overtimeHours * rate * mult).toFixed(2));
  return { totalHours: Number(hours.toFixed(2)), regularHours, overtimeHours, grossPay };
}

export function sortEisenhowerTask({ taskName = 'Quarterly report', urgent = true, important = true }) {
  const name = String(taskName || '').trim() || 'Task';
  if (urgent && important) return { taskName: name, quadrant: 'Quadrant I: Do First', action: 'Execute immediately today.' };
  if (!urgent && important) return { taskName: name, quadrant: 'Quadrant II: Schedule', action: 'Block dedicated deep-work calendar time.' };
  if (urgent && !important) return { taskName: name, quadrant: 'Quadrant III: Delegate', action: 'Delegate or batch into a quick slot.' };
  return { taskName: name, quadrant: 'Quadrant IV: Eliminate', action: 'Defer or drop from active list.' };
}

export function calcSlaDowntime({ uptimePercent = 99.9 }) {
  const pct = reqNum(uptimePercent, 'Uptime SLA (%)', { min: 50, max: 100 });
  const downFrac = (100 - pct) / 100;
  const fmt = (mins) => {
    if (mins < 1) return `${(mins * 60).toFixed(1)}s`;
    if (mins < 60) return `${mins.toFixed(1)}m`;
    const h = Math.floor(mins / 60);
    const m = Math.round(mins % 60);
    return `${h}h ${m}m`;
  };
  return {
    dailyDowntime: fmt(1440 * downFrac),
    monthlyDowntime: fmt(43800 * downFrac),
    yearlyDowntime: fmt(525600 * downFrac)
  };
}

export function calcPertEstimate({ optimistic, mostLikely, pessimistic }) {
  const o = reqNum(optimistic, 'Optimistic estimate', { min: 0, max: 100000 });
  const m = reqNum(mostLikely, 'Most likely estimate', { min: 0, max: 100000 });
  const p = reqNum(pessimistic, 'Pessimistic estimate', { min: 0, max: 100000 });
  if (o > m || m > p) throw new Error('Require Optimistic ≤ Most Likely ≤ Pessimistic.');
  const expected = Number(((o + 4 * m + p) / 6).toFixed(2));
  const stdDev = Number(((p - o) / 6).toFixed(2));
  return { expected, stdDev, safe95Upper: Number((expected + 2 * stdDev).toFixed(2)) };
}

export function calcTeamCapacity({ members = 5, sprintWorkdays = 10, hoursPerDay = 6, ptoDaysTotal = 2 }) {
  const mem = Math.round(reqNum(members, 'Team members', { min: 1, max: 200 }));
  const days = reqNum(sprintWorkdays, 'Sprint workdays', { min: 1, max: 60 });
  const hpd = reqNum(hoursPerDay, 'Productive focus hrs/day', { min: 1, max: 12 });
  const pto = reqNum(ptoDaysTotal, 'Total team PTO days', { min: 0, max: mem * days });
  const grossPersonDays = mem * days;
  const netPersonDays = Math.max(0, grossPersonDays - pto);
  const netHours = Number((netPersonDays * hpd).toFixed(1));
  return { grossPersonDays, netPersonDays, netHours };
}

export function calcAutomationRoi({ manualMinutesPerRun, runsPerWeek, setupHours }) {
  const m = reqNum(manualMinutesPerRun, 'Minutes saved per run', { min: 0.1, max: 1440 });
  const r = reqNum(runsPerWeek, 'Runs per week', { min: 0.1, max: 10000 });
  const setup = reqNum(setupHours, 'Automation setup hours', { min: 0.1, max: 2000 });
  const savedHoursPerWeek = Number(((m * r) / 60).toFixed(2));
  const breakEvenWeeks = Number((setup / savedHoursPerWeek).toFixed(1));
  const firstYearNetHours = Number((savedHoursPerWeek * 52 - setup).toFixed(1));
  return { savedHoursPerWeek, breakEvenWeeks, firstYearNetHours };
}

export function findTimezoneOverlap({ offsetA = -5, offsetB = 5.5, startHour = 9, endHour = 18 }) {
  const a = reqNum(offsetA, 'Timezone A UTC offset', { min: -12, max: 14 });
  const b = reqNum(offsetB, 'Timezone B UTC offset', { min: -12, max: 14 });
  const s = reqNum(startHour, 'Workday start hour', { min: 0, max: 23 });
  const e = reqNum(endHour, 'Workday end hour', { min: 1, max: 24 });
  if (s >= e) throw new Error('Workday start hour must be earlier than end hour.');

  const slots = [];
  for (let utc = 0; utc < 24; utc += 0.5) {
    const locA = ((utc + a) % 24 + 24) % 24;
    const locB = ((utc + b) % 24 + 24) % 24;
    if (locA >= s && locA < e && locB >= s && locB < e) {
      const fmt = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${h % 1 === 0.5 ? '30' : '00'}`;
      slots.push({ utc: fmt(utc), localA: fmt(locA), localB: fmt(locB) });
    }
  }
  return { overlapHours: Number((slots.length * 0.5).toFixed(1)), slots };
}

export function calcWorkdayDeadline({ startDate = '2026-12-04', businessDays = 10 }) {
  const dt = new Date(`${startDate}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) throw new Error('Enter a valid start date.');
  const days = Math.round(reqNum(businessDays, 'Business days to add', { min: 0, max: 1000 }));
  let added = 0;
  const cursor = new Date(dt.getTime());
  while (added < days) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const dow = cursor.getUTCDay();
    if (dow !== 0 && dow !== 6) added++;
  }
  const calendarDays = Math.round((cursor.getTime() - dt.getTime()) / 86400000);
  return { deadlineDate: cursor.toISOString().slice(0, 10), calendarDays };
}

export function calcFocusRatio({ totalWorkHours = 40, meetingHours = 12, meetingCount = 8 }) {
  const total = reqNum(totalWorkHours, 'Total weekly work hours', { min: 1, max: 100 });
  const meet = reqNum(meetingHours, 'Weekly meeting hours', { min: 0, max: total });
  const count = Math.round(reqNum(meetingCount, 'Number of meetings', { min: 0, max: 200 }));
  const deepHours = Number((total - meet).toFixed(1));
  const deepPct = Number(((deepHours / total) * 100).toFixed(1));
  const avgMeetingMins = count > 0 ? Math.round((meet * 60) / count) : 0;
  return { deepHours, deepPct, meetingPct: Number((100 - deepPct).toFixed(1)), avgMeetingMins };
}
