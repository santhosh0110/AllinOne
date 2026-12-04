import * as logic from '../../logic/expansion/education.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'gpa-cgpa-calculator': {
    actionLabel: 'Calculate GPA/CGPA',
    fields: [
      { name: 'prevCgpa', label: 'Previous CGPA', defaultValue: 3.5, min: 0, max: 10 },
      { name: 'prevCredits', label: 'Prior Credits', defaultValue: 45, min: 0 },
      { name: 'c1Grade', label: 'Course 1 Grade Points', defaultValue: 4.0, min: 0 },
      { name: 'c1Credits', label: 'Course 1 Credits', defaultValue: 3, min: 0 },
      { name: 'c2Grade', label: 'Course 2 Grade Points', defaultValue: 3.7, min: 0 },
      { name: 'c2Credits', label: 'Course 2 Credits', defaultValue: 4, min: 0 },
      { name: 'c3Grade', label: 'Course 3 Grade Points', defaultValue: 3.3, min: 0 },
      { name: 'c3Credits', label: 'Course 3 Credits', defaultValue: 3, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcGpaCgpa(v);
      return { stats: [{ label: 'Semester GPA', value: r.semesterGpa }, { label: 'New Cumulative CGPA', value: r.cumulativeCgpa }, { label: 'Total Credits', value: r.totalCredits }] };
    }
  },
  'grade-needed-calculator': {
    actionLabel: 'Calculate Needed Score',
    fields: [
      { name: 'currentGrade', label: 'Current Grade (%)', defaultValue: 84, min: 0 },
      { name: 'targetGrade', label: 'Target Final Grade (%)', defaultValue: 90, min: 0 },
      { name: 'finalWeightPct', label: 'Final Exam Weight (%)', defaultValue: 30, min: 1, max: 100 }
    ],
    run: (v) => {
      const r = logic.calcGradeNeeded(v);
      return { stats: [{ label: 'Score Needed on Final', value: `${r.neededScore}%` }, { label: 'Status', value: r.status }] };
    }
  },
  'weighted-grade-calculator': {
    actionLabel: 'Compute Weighted Grade',
    fields: [
      { name: 'score1', label: 'Assignments Score (%)', defaultValue: 90, min: 0 },
      { name: 'weight1', label: 'Assignments Weight (%)', defaultValue: 25, min: 0 },
      { name: 'score2', label: 'Midterm Score (%)', defaultValue: 82, min: 0 },
      { name: 'weight2', label: 'Midterm Weight (%)', defaultValue: 30, min: 0 },
      { name: 'score3', label: 'Final Score (%)', defaultValue: 88, min: 0 },
      { name: 'weight3', label: 'Final Weight (%)', defaultValue: 45, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcWeightedGrade(v);
      return { stats: [{ label: 'Weighted Grade', value: `${r.weightedPercentage}%` }, { label: 'Total Weight Sum', value: `${r.totalWeight}%` }] };
    }
  },
  'attendance-percentage-calculator': {
    actionLabel: 'Check Attendance',
    fields: [
      { name: 'attendedClasses', label: 'Classes Attended', defaultValue: 34, min: 0 },
      { name: 'totalClasses', label: 'Total Classes Held', defaultValue: 40, min: 1 },
      { name: 'requiredPct', label: 'Minimum Required (%)', defaultValue: 75, min: 1, max: 99 }
    ],
    run: (v) => {
      const r = logic.calcAttendanceStatus(v);
      return { stats: [{ label: 'Current Attendance', value: `${r.currentPct}%` }, { label: 'Status', value: r.status }, { label: r.classesNeeded > 0 ? 'Must Attend Consecutively' : 'Can Miss Safely', value: r.classesNeeded > 0 ? r.classesNeeded : r.canMissSafely }] };
    }
  },
  'study-schedule-planner': {
    actionLabel: 'Allocate Study Hours',
    fields: [
      { name: 'totalHoursAvailable', label: 'Total Study Hours', defaultValue: 24, min: 1 },
      { name: 'daysUntilExam', label: 'Days Remaining', defaultValue: 8, min: 1 },
      { name: 'hardSubjects', label: 'Hard / High-Priority Subjects', defaultValue: 2, min: 0 },
      { name: 'easySubjects', label: 'Review / Light Subjects', defaultValue: 2, min: 0 }
    ],
    run: (v) => {
      const r = logic.planStudySchedule(v);
      return { stats: [{ label: 'Daily Target', value: `${r.hoursPerDay} hrs/day` }, { label: 'Per Hard Subject', value: `${r.perHardSubject} hrs` }, { label: 'Per Light Subject', value: `${r.perEasySubject} hrs` }] };
    }
  },
  'citation-apa-mla-formatter': {
    actionLabel: 'Format Citations',
    fields: [
      { name: 'author', label: 'Author (Last, First)', type: 'text', defaultValue: 'Turing, Alan' },
      { name: 'year', label: 'Year', type: 'text', defaultValue: '1950' },
      { name: 'title', label: 'Work Title', type: 'text', defaultValue: 'Computing Machinery and Intelligence', fullWidth: true },
      { name: 'source', label: 'Publisher / Journal', type: 'text', defaultValue: 'Mind' },
      { name: 'url', label: 'URL (Optional)', type: 'text', defaultValue: '' }
    ],
    run: (v) => {
      const r = logic.formatApaMlaCitation(v);
      return { outputText: `APA 7th:\n${r.apa}\n\nMLA 9th:\n${r.mla}` };
    }
  },
  'flashcard-spaced-interval-calculator': {
    actionLabel: 'Compute Next Review',
    fields: [
      { name: 'repetition', label: 'Successful Recall Count', defaultValue: 3, min: 1 },
      { name: 'previousIntervalDays', label: 'Previous Interval (days)', defaultValue: 6, min: 1 },
      { name: 'qualityScore', label: 'Recall Confidence (1–5)', defaultValue: 4, min: 1, max: 5 }
    ],
    run: (v) => {
      const r = logic.calcSpacedInterval(v);
      return { stats: [{ label: 'Next Review In', value: `${r.nextIntervalDays} days` }, ...(r.easeFactor ? [{ label: 'Ease Factor', value: r.easeFactor }] : [])], note: r.note || '' };
    }
  },
  'essay-reading-level-analyzer': {
    actionLabel: 'Analyze Readability',
    fields: [
      { name: 'text', label: 'Essay or Paragraph Text', type: 'textarea', defaultValue: 'Clear writing helps readers grasp complex ideas rapidly. Short sentences improve clarity and comprehension for everyone.', fullWidth: true }
    ],
    run: (v) => {
      const r = logic.analyzeEssayReadability(v);
      return { stats: [{ label: 'Flesch Reading Ease', value: r.fleschEase }, { label: 'U.S. Grade Level', value: r.fkGrade }, { label: 'Words', value: r.totalWords }, { label: 'Sentences', value: r.totalSentences }] };
    }
  },
  'pomodoro-study-blocks-planner': {
    actionLabel: 'Plan Study Blocks',
    fields: [
      { name: 'totalStudyMinutes', label: 'Total Study Target (min)', defaultValue: 120, min: 10 },
      { name: 'focusMinutes', label: 'Focus Block (min)', defaultValue: 25, min: 5 },
      { name: 'breakMinutes', label: 'Break Duration (min)', defaultValue: 5, min: 1 }
    ],
    run: (v) => {
      const r = logic.planStudyBlocks(v);
      return { stats: [{ label: 'Focus Blocks', value: r.blocks }, { label: 'Active Focus', value: `${r.actualFocusMin} min` }, { label: 'Total With Breaks', value: `${r.totalElapsedMin} min` }] };
    }
  },
  'scholarship-loan-net-cost-calculator': {
    actionLabel: 'Calculate Net Cost',
    fields: [
      { name: 'annualTuition', label: 'Annual Tuition', defaultValue: 22000, min: 0 },
      { name: 'annualFees', label: 'Annual Fees & Books', defaultValue: 1500, min: 0 },
      { name: 'annualScholarship', label: 'Annual Scholarships / Aid', defaultValue: 8500, min: 0 },
      { name: 'years', label: 'Program Years', defaultValue: 4, min: 1, max: 10 }
    ],
    run: (v) => {
      const r = logic.calcTuitionNetCost(v);
      return { stats: [{ label: 'Net Annual Cost', value: r.netAnnual.toLocaleString() }, { label: 'Total Degree Net Cost', value: r.netTotal.toLocaleString() }] };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
