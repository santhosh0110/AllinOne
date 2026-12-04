/**
 * Pure logic for Subcategory 7: Education (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcGpaCgpa({ prevCgpa = 3.5, prevCredits = 45, c1Grade = 4.0, c1Credits = 3, c2Grade = 3.7, c2Credits = 4, c3Grade = 3.3, c3Credits = 3 }) {
  const pGpa = reqNum(prevCgpa, 'Previous CGPA', { min: 0, max: 10 });
  const pCr = reqNum(prevCredits, 'Previous completed credits', { min: 0, max: 500 });
  const courses = [
    [reqNum(c1Grade, 'Course 1 grade points', { min: 0, max: 10 }), reqNum(c1Credits, 'Course 1 credits', { min: 0, max: 30 })],
    [reqNum(c2Grade, 'Course 2 grade points', { min: 0, max: 10 }), reqNum(c2Credits, 'Course 2 credits', { min: 0, max: 30 })],
    [reqNum(c3Grade, 'Course 3 grade points', { min: 0, max: 10 }), reqNum(c3Credits, 'Course 3 credits', { min: 0, max: 30 })]
  ];
  const semCredits = courses.reduce((s, [, c]) => s + c, 0);
  if (semCredits <= 0) throw new Error('Enter at least 1 semester credit.');
  const semPoints = courses.reduce((s, [g, c]) => s + g * c, 0);
  const semesterGpa = Number((semPoints / semCredits).toFixed(3));
  const cumulativeCgpa = Number(((pGpa * pCr + semPoints) / (pCr + semCredits)).toFixed(3));
  return { semesterGpa, cumulativeCgpa, totalCredits: pCr + semCredits };
}

export function calcGradeNeeded({ currentGrade, targetGrade, finalWeightPct }) {
  const cur = reqNum(currentGrade, 'Current grade (%)', { min: 0, max: 120 });
  const target = reqNum(targetGrade, 'Target overall grade (%)', { min: 0, max: 120 });
  const weight = reqNum(finalWeightPct, 'Final exam weight (%)', { min: 1, max: 100 });
  const w = weight / 100;
  const needed = Number(((target - cur * (1 - w)) / w).toFixed(2));
  const status = needed > 100 ? 'Above 100% (check extra credit)' : needed <= 0 ? 'Already secured!' : 'Achievable';
  return { neededScore: needed, status };
}

export function calcWeightedGrade({ score1 = 88, weight1 = 20, score2 = 82, weight2 = 30, score3 = 91, weight3 = 50 }) {
  const items = [
    [reqNum(score1, 'Part 1 score', { min: 0, max: 200 }), reqNum(weight1, 'Part 1 weight %', { min: 0, max: 100 })],
    [reqNum(score2, 'Part 2 score', { min: 0, max: 200 }), reqNum(weight2, 'Part 2 weight %', { min: 0, max: 100 })],
    [reqNum(score3, 'Part 3 score', { min: 0, max: 200 }), reqNum(weight3, 'Part 3 weight %', { min: 0, max: 100 })]
  ];
  const totalWeight = items.reduce((s, [, w]) => s + w, 0);
  if (totalWeight <= 0) throw new Error('Total weight must be greater than 0.');
  const weighted = items.reduce((s, [sc, w]) => s + sc * w, 0) / totalWeight;
  return { weightedPercentage: Number(weighted.toFixed(2)), totalWeight };
}

export function calcAttendanceStatus({ attendedClasses, totalClasses, requiredPct = 75 }) {
  const att = Math.round(reqNum(attendedClasses, 'Classes attended', { min: 0, max: 10000 }));
  const tot = Math.round(reqNum(totalClasses, 'Total classes held', { min: 1, max: 10000 }));
  const reqPct = reqNum(requiredPct, 'Required attendance (%)', { min: 1, max: 99 });
  if (att > tot) throw new Error('Attended classes cannot exceed total classes.');

  const currentPct = Number(((att / tot) * 100).toFixed(2));
  const r = reqPct / 100;
  if (currentPct >= reqPct) {
    const canMiss = Math.floor(att / r - tot);
    return { currentPct, status: 'On Track', classesNeeded: 0, canMissSafely: Math.max(0, canMiss) };
  }
  const needed = Math.ceil((r * tot - att) / (1 - r));
  return { currentPct, status: 'Below Target', classesNeeded: Math.max(0, needed), canMissSafely: 0 };
}

export function planStudySchedule({ totalHoursAvailable = 20, daysUntilExam = 7, hardSubjects = 2, easySubjects = 2 }) {
  const hrs = reqNum(totalHoursAvailable, 'Total study hours', { min: 1, max: 500 });
  const days = Math.round(reqNum(daysUntilExam, 'Days until exam', { min: 1, max: 180 }));
  const hard = Math.round(reqNum(hardSubjects, 'Priority/Hard subjects', { min: 0, max: 20 }));
  const easy = Math.round(reqNum(easySubjects, 'Light/Review subjects', { min: 0, max: 20 }));
  const totalWeight = hard * 2 + easy;
  if (totalWeight <= 0) throw new Error('Include at least 1 subject.');
  const perHardSubject = hard > 0 ? Number(((hrs * 2) / totalWeight).toFixed(1)) : 0;
  const perEasySubject = easy > 0 ? Number((hrs / totalWeight).toFixed(1)) : 0;
  return { hoursPerDay: Number((hrs / days).toFixed(2)), perHardSubject, perEasySubject };
}

export function formatApaMlaCitation({ author = 'Doe, Jane', year = '2025', title = 'Designing Fast Web Tools', source = 'EverydayKit Press', url = 'https://everydaykit.example' }) {
  const a = String(author || '').trim();
  const y = String(year || '').trim();
  const t = String(title || '').trim();
  const s = String(source || '').trim();
  const u = String(url || '').trim();
  if (!a || !t) throw new Error('Author and Title are required.');
  const apa = `${a} (${y || 'n.d.'}). ${t}. ${s ? `${s}. ` : ''}${u}`.trim();
  const mla = `${a}. "${t}." ${s ? `${s}, ` : ''}${y || 'n.d.'}${u ? `, ${u}` : ''}.`.trim();
  return { apa, mla };
}

export function calcSpacedInterval({ repetition = 3, previousIntervalDays = 6, qualityScore = 4 }) {
  const rep = Math.round(reqNum(repetition, 'Repetition number', { min: 1, max: 50 }));
  const prev = reqNum(previousIntervalDays, 'Previous interval (days)', { min: 1, max: 3650 });
  const q = Math.round(reqNum(qualityScore, 'Recall quality (1–5)', { min: 1, max: 5 }));
  if (q < 3) return { nextIntervalDays: 1, note: 'Reset to 1 day due to low recall score (<3).' };
  const ease = Math.max(1.3, 2.5 + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  const nextIntervalDays = rep === 1 ? 1 : rep === 2 ? 6 : Math.round(prev * ease);
  return { nextIntervalDays, easeFactor: Number(ease.toFixed(2)) };
}

export function analyzeEssayReadability({ text }) {
  const raw = String(text || '').trim();
  if (!raw) throw new Error('Paste essay text to analyze readability.');
  const words = raw.split(/\s+/).filter(Boolean);
  const sentences = raw.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
  const countSyllables = (w) => {
    const clean = w.toLowerCase().replace(/[^a-z]/g, '');
    if (!clean) return 0;
    if (clean.length <= 3) return 1;
    const stripped = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
    const groups = stripped.match(/[aeiouy]{1,2}/g);
    return groups ? groups.length : 1;
  };
  const totalWords = words.length;
  const totalSentences = Math.max(1, sentences.length);
  const totalSyllables = words.reduce((s, w) => s + countSyllables(w), 0);
  const fleschEase = Number((206.835 - 1.015 * (totalWords / totalSentences) - 84.6 * (totalSyllables / totalWords)).toFixed(1));
  const fkGrade = Number((0.39 * (totalWords / totalSentences) + 11.8 * (totalSyllables / totalWords) - 15.59).toFixed(1));
  return { totalWords, totalSentences, totalSyllables, fleschEase, fkGrade: Math.max(1, fkGrade) };
}

export function planStudyBlocks({ totalStudyMinutes = 120, focusMinutes = 25, breakMinutes = 5 }) {
  const total = Math.round(reqNum(totalStudyMinutes, 'Total study minutes', { min: 10, max: 720 }));
  const focus = Math.round(reqNum(focusMinutes, 'Focus block (min)', { min: 5, max: 120 }));
  const brk = Math.round(reqNum(breakMinutes, 'Break (min)', { min: 1, max: 60 }));
  const blocks = Math.max(1, Math.floor(total / focus));
  const actualFocusMin = blocks * focus;
  const totalBreakMin = Math.max(0, blocks - 1) * brk;
  return { blocks, actualFocusMin, totalBreakMin, totalElapsedMin: actualFocusMin + totalBreakMin };
}

export function calcTuitionNetCost({ annualTuition, annualFees = 1500, annualScholarship = 8000, years = 4 }) {
  const t = reqNum(annualTuition, 'Annual tuition', { min: 0, max: 500000 });
  const f = reqNum(annualFees, 'Annual fees & books', { min: 0, max: 100000 });
  const sch = reqNum(annualScholarship, 'Annual scholarships/grants', { min: 0, max: 500000 });
  const y = Math.round(reqNum(years, 'Program years', { min: 1, max: 10 }));
  const netAnnual = Number(Math.max(0, t + f - sch).toFixed(2));
  return { netAnnual, netTotal: Number((netAnnual * y).toFixed(2)) };
}
