/**
 * Pure domain logic for HR & Recruiting (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function compareJobOffers({ baseA = 95000, bonusPctA = 10, equityYearA = 8000, benefitsA = 6000, baseB = 102000, bonusPctB = 5, equityYearB = 4000, benefitsB = 5000 }) {
  const compA = reqNum(baseA, 'Offer A base', { min: 0, max: 1e9 }) * (1 + reqNum(bonusPctA, 'Offer A bonus %', { min: 0, max: 200 }) / 100) +
    reqNum(equityYearA, 'Offer A equity/yr', { min: 0, max: 1e9 }) + reqNum(benefitsA, 'Offer A benefits', { min: 0, max: 1e8 });
  const compB = reqNum(baseB, 'Offer B base', { min: 0, max: 1e9 }) * (1 + reqNum(bonusPctB, 'Offer B bonus %', { min: 0, max: 200 }) / 100) +
    reqNum(equityYearB, 'Offer B equity/yr', { min: 0, max: 1e9 }) + reqNum(benefitsB, 'Offer B benefits', { min: 0, max: 1e8 });
  const diff = compA - compB;
  return {
    totalCompA: Number(compA.toFixed(2)),
    totalCompB: Number(compB.toFixed(2)),
    winner: diff === 0 ? 'Equal total package' : diff > 0 ? `Offer A leads by ${diff.toFixed(0)}` : `Offer B leads by ${Math.abs(diff).toFixed(0)}`
  };
}

export function calcEmployeeAttrition({ startingHeadcount = 120, endingHeadcount = 126, annualSeparations = 18 }) {
  const start = reqNum(startingHeadcount, 'Starting headcount', { min: 1, max: 1e7 });
  const end = reqNum(endingHeadcount, 'Ending headcount', { min: 0, max: 1e7 });
  const sep = reqNum(annualSeparations, 'Annual departures', { min: 0, max: 1e7 });
  const avgHeadcount = (start + end) / 2;
  if (avgHeadcount <= 0) throw new Error('Average headcount must be positive.');
  const attritionRatePct = (sep / avgHeadcount) * 100;
  return {
    avgHeadcount: Number(avgHeadcount.toFixed(1)),
    attritionRatePct: Number(attritionRatePct.toFixed(2)),
    retentionRatePct: Number(Math.max(0, 100 - attritionRatePct).toFixed(2))
  };
}

export function calcCostPerHire({ jobBoardSpend = 1800, recruiterFees = 4500, interviewingHoursCost = 1200, hiresMade = 4 }) {
  const internalExternal =
    reqNum(jobBoardSpend, 'Job board & ads', { min: 0, max: 1e9 }) +
    reqNum(recruiterFees, 'Agency / recruiter fees', { min: 0, max: 1e9 }) +
    reqNum(interviewingHoursCost, 'Internal interview time cost', { min: 0, max: 1e9 });
  const hires = reqNum(hiresMade, 'Number of hires', { min: 1, max: 1e6 });
  return {
    totalRecruitingSpend: Number(internalExternal.toFixed(2)),
    costPerHire: Number((internalExternal / hires).toFixed(2))
  };
}

export function calcPtoAccrualBalance({ annualEntitlementDays = 20, currentBalanceDays = 4.5, monthsRemaining = 6, plannedLeaveDays = 3 }) {
  const annual = reqNum(annualEntitlementDays, 'Annual PTO entitlement', { min: 0, max: 365 });
  const bal = reqNum(currentBalanceDays, 'Current accrued balance', { min: -30, max: 365 });
  const mos = reqNum(monthsRemaining, 'Months remaining', { min: 0, max: 36 });
  const planned = reqNum(plannedLeaveDays, 'Planned days off', { min: 0, max: 365 });
  const monthlyAccrual = annual / 12;
  const projectedBalance = bal + monthlyAccrual * mos - planned;
  return {
    monthlyAccrualDays: Number(monthlyAccrual.toFixed(2)),
    projectedYearEndBalance: Number(projectedBalance.toFixed(2))
  };
}

export function calcRecruitingFunnelYield({ applicants = 250, phoneScreens = 40, onsiteInterviews = 12, offersExtended = 3, hiresAccepted = 2 }) {
  const app = reqNum(applicants, 'Total applicants', { min: 1, max: 1e7 });
  const scr = reqNum(phoneScreens, 'Phone screens', { min: 0, max: app });
  const ons = reqNum(onsiteInterviews, 'Final interviews', { min: 0, max: scr });
  const off = reqNum(offersExtended, 'Offers extended', { min: 0, max: ons });
  const hir = reqNum(hiresAccepted, 'Offers accepted', { min: 0, max: off });
  return {
    screenRatePct: Number(((scr / app) * 100).toFixed(1)),
    offerAcceptancePct: off > 0 ? Number(((hir / off) * 100).toFixed(1)) : 0,
    overallHireConversionPct: Number(((hir / app) * 100).toFixed(2)),
    applicantsPerHire: hir > 0 ? Math.round(app / hir) : 'N/A'
  };
}

export function calcNoticeLastWorkingDay({ resignationDate = '2026-12-07', noticePeriodDays = 30 }) {
  const m = String(resignationDate || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) throw new Error('Resignation date must use YYYY-MM-DD format.');
  const start = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  const days = Math.round(reqNum(noticePeriodDays, 'Notice period (calendar days)', { min: 1, max: 365 }));
  const lwd = new Date(start.getTime());
  lwd.setUTCDate(lwd.getUTCDate() + days);
  return {
    lastWorkingDate: lwd.toISOString().slice(0, 10),
    weekday: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][lwd.getUTCDay()]
  };
}

export function calcShiftOvertimePay({ baseHourlyRate = 28, regularHours = 40, overtimeHours = 8, overtimeMultiplier = 1.5, nightDifferential = 2.5 }) {
  const rate = reqNum(baseHourlyRate, 'Base hourly rate', { min: 0.01, max: 1e5 });
  const reg = reqNum(regularHours, 'Regular hours', { min: 0, max: 168 });
  const ot = reqNum(overtimeHours, 'Overtime hours', { min: 0, max: 168 });
  const mult = reqNum(overtimeMultiplier, 'OT multiplier', { min: 1, max: 5 });
  const diff = reqNum(nightDifferential, 'Shift differential / hr', { min: 0, max: 1e4 });
  const effRate = rate + diff;
  const regPay = effRate * reg;
  const otPay = effRate * mult * ot;
  return {
    regularPay: Number(regPay.toFixed(2)),
    overtimePay: Number(otPay.toFixed(2)),
    grossWeeklyPay: Number((regPay + otPay).toFixed(2))
  };
}

export function calcTrainingRoi({ programCost = 15000, participants = 20, annualBenefitPerEmployee = 1400 }) {
  const cost = reqNum(programCost, 'Total training cost', { min: 1, max: 1e9 });
  const people = reqNum(participants, 'Trained employees', { min: 1, max: 1e6 });
  const ben = reqNum(annualBenefitPerEmployee, 'Estimated annual gain / person', { min: 0, max: 1e8 });
  const totalBenefit = people * ben;
  const netReturn = totalBenefit - cost;
  return {
    costPerParticipant: Number((cost / people).toFixed(2)),
    totalAnnualBenefit: Number(totalBenefit.toFixed(2)),
    roiPct: Number(((netReturn / cost) * 100).toFixed(1))
  };
}

export function calcHeadcountBurnRate({ newHiresCount = 3, avgBaseSalary = 85000, employerBurdenPct = 22 }) {
  const cnt = reqNum(newHiresCount, 'Planned hires', { min: 1, max: 1e5 });
  const sal = reqNum(avgBaseSalary, 'Average annual salary', { min: 1, max: 1e8 });
  const burden = reqNum(employerBurdenPct, 'Taxes & benefits burden (%)', { min: 0, max: 100 });
  const fullyLoadedAnnualPerHire = sal * (1 + burden / 100);
  const monthlyBurnAdded = (fullyLoadedAnnualPerHire * cnt) / 12;
  return {
    fullyLoadedPerHire: Number(fullyLoadedAnnualPerHire.toFixed(2)),
    addedMonthlyBurn: Number(monthlyBurnAdded.toFixed(2)),
    addedAnnualRunRate: Number((fullyLoadedAnnualPerHire * cnt).toFixed(2))
  };
}

export function scoreCandidateRubric({ technicalScore = 4, technicalWeight = 45, problemSolvingScore = 5, problemSolvingWeight = 30, communicationScore = 4, communicationWeight = 25 }) {
  const s1 = reqNum(technicalScore, 'Technical skill (1-5)', { min: 1, max: 5 });
  const w1 = reqNum(technicalWeight, 'Technical weight (%)', { min: 0, max: 100 });
  const s2 = reqNum(problemSolvingScore, 'Problem solving (1-5)', { min: 1, max: 5 });
  const w2 = reqNum(problemSolvingWeight, 'Problem solving weight (%)', { min: 0, max: 100 });
  const s3 = reqNum(communicationScore, 'Communication (1-5)', { min: 1, max: 5 });
  const w3 = reqNum(communicationWeight, 'Communication weight (%)', { min: 0, max: 100 });
  const wSum = w1 + w2 + w3;
  if (wSum <= 0) throw new Error('Weights must sum above zero.');
  const weightedAverage = (s1 * w1 + s2 * w2 + s3 * w3) / wSum;
  return {
    weightedScoreOutOf5: Number(weightedAverage.toFixed(2)),
    scorePercent: Number(((weightedAverage / 5) * 100).toFixed(1)),
    recommendation: weightedAverage >= 4.2 ? 'Strong Hire' : weightedAverage >= 3.4 ? 'Hire / Proceed' : 'No Hire / Hold'
  };
}
