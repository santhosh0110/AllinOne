/**
 * Pure logic for Subcategory 1: Personal Daily Life (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) {
    throw new Error(`${label} must be between ${min} and ${max}.`);
  }
  return n;
}

export function calcHabitStreak({ completedDays, totalDays, targetStreak }) {
  const done = Math.round(reqNum(completedDays, 'Completed days', { min: 0, max: 10000 }));
  const total = Math.round(reqNum(totalDays, 'Total days', { min: 1, max: 10000 }));
  const target = Math.round(reqNum(targetStreak, 'Target streak', { min: 1, max: 3650 }));
  if (done > total) throw new Error('Completed days cannot exceed total days.');
  const rate = Number(((done / total) * 100).toFixed(1));
  const remaining = Math.max(0, target - done);
  return { rate, remaining, completedDays: done, totalDays: total, targetStreak: target };
}

export function calcSleepCycles({ mode = 'wake', time = '07:00', fallAsleepMinutes = 15 }) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(time || '').trim());
  if (!m) throw new Error('Enter time in HH:MM 24-hour format.');
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) throw new Error('Invalid clock time.');
  const latency = Math.round(reqNum(fallAsleepMinutes, 'Wind-down minutes', { min: 0, max: 90 }));
  const baseMins = hh * 60 + mm;

  const fmt = (mins) => {
    const wrapped = ((mins % 1440) + 1440) % 1440;
    const h = String(Math.floor(wrapped / 60)).padStart(2, '0');
    const min = String(wrapped % 60).padStart(2, '0');
    return `${h}:${min}`;
  };

  const cycles = [4, 5, 6].map((c) => {
    const sleepMins = c * 90;
    const target = mode === 'wake' ? baseMins - sleepMins - latency : baseMins + sleepMins + latency;
    return { cycles: c, hours: (sleepMins / 60).toFixed(1), time: fmt(target) };
  });
  return { mode, baseTime: time, cycles };
}

export function planMorningRoutine({ departTime = '08:30', prepMinutes, breakfastMinutes, commuteMinutes, bufferMinutes }) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(departTime || '').trim());
  if (!m) throw new Error('Enter departure time in HH:MM format.');
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (hh > 23 || mm > 59) throw new Error('Invalid departure time.');

  const prep = Math.round(reqNum(prepMinutes, 'Hygiene & dress minutes', { min: 0, max: 240 }));
  const bfast = Math.round(reqNum(breakfastMinutes, 'Breakfast minutes', { min: 0, max: 180 }));
  const comm = Math.round(reqNum(commuteMinutes, 'Commute minutes', { min: 0, max: 300 }));
  const buf = Math.round(reqNum(bufferMinutes, 'Buffer minutes', { min: 0, max: 120 }));

  const totalMinutes = prep + bfast + comm + buf;
  const departMins = hh * 60 + mm;
  const wakeMins = ((departMins - totalMinutes) % 1440 + 1440) % 1440;
  const wakeUpTime = `${String(Math.floor(wakeMins / 60)).padStart(2, '0')}:${String(wakeMins % 60).padStart(2, '0')}`;
  return { wakeUpTime, totalMinutes, leaveHomeAt: departTime };
}

export function calcWaterIntake({ weightKg, exerciseMinutes = 30, climate = 'temperate' }) {
  const w = reqNum(weightKg, 'Weight (kg)', { min: 15, max: 300 });
  const ex = reqNum(exerciseMinutes, 'Daily exercise (minutes)', { min: 0, max: 360 });
  const climateBonus = climate === 'hot' ? 0.5 : climate === 'humid' ? 0.35 : 0;
  const liters = Number((w * 0.033 + (ex / 30) * 0.35 + climateBonus).toFixed(2));
  const glasses250ml = Math.ceil((liters * 1000) / 250);
  return { liters, ml: Math.round(liters * 1000), glasses250ml };
}

export function calcCommuteTime({ oneWayMinutes, daysPerWeek = 5, weeksPerYear = 48 }) {
  const mins = reqNum(oneWayMinutes, 'One-way commute (minutes)', { min: 1, max: 360 });
  const days = reqNum(daysPerWeek, 'Days per week', { min: 1, max: 7 });
  const weeks = reqNum(weeksPerYear, 'Working weeks per year', { min: 1, max: 52 });
  const weeklyHours = Number(((mins * 2 * days) / 60).toFixed(1));
  const yearlyHours = Number((weeklyHours * weeks).toFixed(1));
  const fullDaysPerYear = Number((yearlyHours / 24).toFixed(1));
  const workdaysPerYear = Number((yearlyHours / 8).toFixed(1));
  return { weeklyHours, yearlyHours, fullDaysPerYear, workdaysPerYear };
}

export function estimateScreenTime({ dailyHours, years = 10 }) {
  const hrs = reqNum(dailyHours, 'Daily screen hours', { min: 0, max: 24 });
  const yrs = reqNum(years, 'Years to project', { min: 1, max: 80 });
  const hoursPerYear = Number((hrs * 365).toFixed(0));
  const daysPerYear = Number((hoursPerYear / 24).toFixed(1));
  const totalDays = Number((daysPerYear * yrs).toFixed(1));
  const totalYearsWaking = Number(((hrs / 16) * yrs).toFixed(2));
  return { hoursPerYear, daysPerYear, totalDays, totalYearsWaking };
}

export function generateChoreRotation({ membersText, choresText, weeks = 4 }) {
  const members = String(membersText || '').split(',').map((s) => s.trim()).filter(Boolean);
  const chores = String(choresText || '').split(',').map((s) => s.trim()).filter(Boolean);
  const wCount = Math.round(reqNum(weeks, 'Weeks', { min: 1, max: 12 }));
  if (members.length < 2) throw new Error('Enter at least 2 comma-separated household members.');
  if (chores.length < 1) throw new Error('Enter at least 1 comma-separated chore.');

  const schedule = [];
  for (let w = 0; w < wCount; w++) {
    const assignments = chores.map((chore, idx) => ({
      chore,
      member: members[(idx + w) % members.length]
    }));
    schedule.push({ week: w + 1, assignments });
  }
  return { schedule, memberCount: members.length, choreCount: chores.length };
}

export function generatePackingList({ days = 4, climate = 'mild', businessTrip = false }) {
  const d = Math.round(reqNum(days, 'Trip days', { min: 1, max: 60 }));
  const items = [
    `${d + 1} pairs of underwear & socks`,
    `${Math.min(d, 7)} tops / shirts`,
    `${Math.max(1, Math.ceil(d / 3))} bottoms / pants`,
    'Toiletries kit & toothbrush',
    'Phone charger & power bank',
    'ID / passport & payment cards'
  ];
  if (climate === 'cold') items.push('Warm jacket / coat', 'Thermal layer & gloves');
  else if (climate === 'rainy') items.push('Waterproof rain jacket', 'Compact umbrella');
  else items.push('Sunglasses & breathable layer');

  if (businessTrip) items.push('Laptop & charger', 'Formal outfit', 'Notebook & pen');
  return { days: d, items };
}

export function calcReadingTime({ totalPages, wordsPerPage = 275, readingWpm = 220, minutesPerDay = 30 }) {
  const pages = reqNum(totalPages, 'Total pages', { min: 1, max: 10000 });
  const wpp = reqNum(wordsPerPage, 'Words per page', { min: 50, max: 1000 });
  const wpm = reqNum(readingWpm, 'Reading speed (WPM)', { min: 50, max: 1200 });
  const mpd = reqNum(minutesPerDay, 'Daily reading minutes', { min: 5, max: 720 });

  const totalWords = pages * wpp;
  const totalMinutes = Math.ceil(totalWords / wpm);
  const totalHours = Number((totalMinutes / 60).toFixed(1));
  const daysToFinish = Math.ceil(totalMinutes / mpd);
  return { totalWords, totalMinutes, totalHours, daysToFinish };
}

export function scoreDecisionMatrix({
  optionAName = 'Option A',
  optionBName = 'Option B',
  weightCost = 4,
  weightQuality = 4,
  weightSpeed = 2,
  aCost = 7,
  aQuality = 8,
  aSpeed = 6,
  bCost = 9,
  bQuality = 6,
  bSpeed = 8
}) {
  const w1 = reqNum(weightCost, 'Cost weight', { min: 1, max: 10 });
  const w2 = reqNum(weightQuality, 'Quality weight', { min: 1, max: 10 });
  const w3 = reqNum(weightSpeed, 'Speed weight', { min: 1, max: 10 });
  const scoreA =
    w1 * reqNum(aCost, 'Option A cost score', { min: 1, max: 10 }) +
    w2 * reqNum(aQuality, 'Option A quality score', { min: 1, max: 10 }) +
    w3 * reqNum(aSpeed, 'Option A speed score', { min: 1, max: 10 });
  const scoreB =
    w1 * reqNum(bCost, 'Option B cost score', { min: 1, max: 10 }) +
    w2 * reqNum(bQuality, 'Option B quality score', { min: 1, max: 10 }) +
    w3 * reqNum(bSpeed, 'Option B speed score', { min: 1, max: 10 });
  const winner = scoreA === scoreB ? 'Tie' : (scoreA > scoreB ? optionAName : optionBName);
  return { optionAName, optionBName, scoreA, scoreB, winner };
}
