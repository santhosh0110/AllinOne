/**
 * Pure domain logic for Legal & Compliance (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

function parseIsoDate(str, label = 'Date') {
  const m = String(str || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) throw new Error(`${label} must use YYYY-MM-DD format.`);
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1 || d.getUTCDate() !== Number(m[3])) {
    throw new Error(`${label} is not a valid calendar date.`);
  }
  return d;
}

function fmtDate(d) {
  return d.toISOString().slice(0, 10);
}

export function calcStatutoryNoticeDeadline({ serviceDate = '2026-12-01', noticeDays = 30, dayType = 'calendar' }) {
  const start = parseIsoDate(serviceDate, 'Notice service date');
  const days = Math.round(reqNum(noticeDays, 'Statutory notice period (days)', { min: 1, max: 3650 }));
  const cur = new Date(start.getTime());
  if (dayType === 'business') {
    let added = 0;
    while (added < days) {
      cur.setUTCDate(cur.getUTCDate() + 1);
      const wd = cur.getUTCDay();
      if (wd !== 0 && wd !== 6) added++;
    }
  } else {
    cur.setUTCDate(cur.getUTCDate() + days);
  }
  return {
    deadlineDate: fmtDate(cur),
    weekday: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][cur.getUTCDay()],
    countingBasis: dayType === 'business' ? 'Business Days (Mon–Fri)' : 'Calendar Days'
  };
}

export function calcContractRenewalOptOut({ contractEndDate = '2027-06-30', requiredNoticeDays = 60, bufferDays = 7 }) {
  const end = parseIsoDate(contractEndDate, 'Contract end date');
  const notice = Math.round(reqNum(requiredNoticeDays, 'Required notice days', { min: 1, max: 365 }));
  const buf = Math.round(reqNum(bufferDays, 'Internal review buffer (days)', { min: 0, max: 90 }));
  const lastNotice = new Date(end.getTime());
  lastNotice.setUTCDate(lastNotice.getUTCDate() - notice);
  const internalReminder = new Date(lastNotice.getTime());
  internalReminder.setUTCDate(internalReminder.getUTCDate() - buf);
  return {
    lastOptOutDate: fmtDate(lastNotice),
    internalAlertDate: fmtDate(internalReminder),
    contractEndDate: fmtDate(end)
  };
}

export function calcNdaRetentionExpiry({ effectiveDate = '2026-12-01', termYears = 3, survivalYears = 5 }) {
  const start = parseIsoDate(effectiveDate, 'Effective date');
  const term = Math.round(reqNum(termYears, 'Agreement term (years)', { min: 0, max: 50 }));
  const surv = Math.round(reqNum(survivalYears, 'Confidentiality survival (years)', { min: 0, max: 99 }));
  const termEnd = new Date(start.getTime());
  termEnd.setUTCFullYear(termEnd.getUTCFullYear() + term);
  const finalExpiry = new Date(termEnd.getTime());
  finalExpiry.setUTCFullYear(finalExpiry.getUTCFullYear() + surv);
  return {
    agreementEndDate: fmtDate(termEnd),
    obligationExpiryDate: fmtDate(finalExpiry),
    totalYearsProtected: term + surv
  };
}

export function calcStatuteLimitationsDate({ incidentDate = '2026-01-15', limitationYears = 4, tollingDays = 0 }) {
  const inc = parseIsoDate(incidentDate, 'Incident / breach date');
  const yrs = Math.round(reqNum(limitationYears, 'Limitation period (years)', { min: 1, max: 30 }));
  const toll = Math.round(reqNum(tollingDays, 'Tolling adjustment (days)', { min: 0, max: 1825 }));
  const filingCutoff = new Date(inc.getTime());
  filingCutoff.setUTCFullYear(filingCutoff.getUTCFullYear() + yrs);
  filingCutoff.setUTCDate(filingCutoff.getUTCDate() + toll);
  return {
    baseExpirationDate: fmtDate(new Date(Date.UTC(inc.getUTCFullYear() + yrs, inc.getUTCMonth(), inc.getUTCDate()))),
    adjustedFilingCutoff: fmtDate(filingCutoff),
    tollingAddedDays: toll
  };
}

export function calcStatutoryLateInterest({ principalOverdue, annualInterestPct = 12, daysPastDue = 45, compounding = 'simple' }) {
  const p = reqNum(principalOverdue, 'Overdue principal amount', { min: 0.01, max: 1e10 });
  const r = reqNum(annualInterestPct, 'Annual statutory rate (%)', { min: 0, max: 100 });
  const days = reqNum(daysPastDue, 'Days past due', { min: 0, max: 10000 });
  const interest = compounding === 'daily_compound'
    ? p * (Math.pow(1 + r / 100 / 365, days) - 1)
    : p * (r / 100) * (days / 365);
  return {
    accruedInterest: Number(interest.toFixed(2)),
    totalSettlementDue: Number((p + interest).toFixed(2)),
    dailyAccrual: Number(((p * (r / 100)) / 365).toFixed(4))
  };
}

export function calcGdprBreachDeadline({ discoveryIso = '2026-12-07T09:00', targetHours = 72 }) {
  const raw = String(discoveryIso || '').trim();
  const dt = new Date(raw.endsWith('Z') ? raw : `${raw}:00Z`);
  if (Number.isNaN(dt.getTime())) throw new Error('Enter valid ISO date-time (e.g. 2026-12-07T09:00).');
  const hrs = reqNum(targetHours, 'Notification window (hours)', { min: 1, max: 720 });
  const deadline = new Date(dt.getTime() + hrs * 3600 * 1000);
  const internalTriage = new Date(dt.getTime() + Math.min(hrs * 0.5, 24) * 3600 * 1000);
  return {
    supervisoryDeadlineUtc: deadline.toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
    internalDpoEscalationUtc: internalTriage.toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
    windowHours: hrs
  };
}

export function calcIpTermEstimator({ filingOrCreationYear = 2026, ipType = 'trademark' }) {
  const yr = Math.round(reqNum(filingOrCreationYear, 'Filing / creation year', { min: 1900, max: 2100 }));
  if (ipType === 'patent_utility') {
    return { renewalOrExpiryYear: yr + 20, durationLabel: '20 years from filing (subject to maintenance fees)', category: 'Utility Patent' };
  }
  if (ipType === 'copyright_corporate') {
    return { renewalOrExpiryYear: yr + 95, durationLabel: '95 years from publication (corporate / work-for-hire)', category: 'Corporate Copyright' };
  }
  return { renewalOrExpiryYear: yr + 10, durationLabel: '10-year renewable trademark cycle', category: 'Registered Trademark' };
}

export function calcLiquidatedDamages({ contractValue, dailyDelayRatePct = 0.5, delayDays = 14, liabilityCapPct = 10 }) {
  const val = reqNum(contractValue, 'Total contract value', { min: 1, max: 1e11 });
  const rate = reqNum(dailyDelayRatePct, 'Daily delay penalty (%)', { min: 0, max: 10 });
  const days = reqNum(delayDays, 'Delay days', { min: 0, max: 3650 });
  const capPct = reqNum(liabilityCapPct, 'Contractual cap (%)', { min: 0, max: 100 });
  const uncapped = val * (rate / 100) * days;
  const capAmount = val * (capPct / 100);
  const payable = Math.min(uncapped, capAmount);
  return {
    uncappedDamages: Number(uncapped.toFixed(2)),
    contractCapAmount: Number(capAmount.toFixed(2)),
    enforceableDamages: Number(payable.toFixed(2)),
    capTriggered: uncapped > capAmount ? 'Yes (Capped)' : 'No'
  };
}

export function calcSeverancePackage({ weeklySalary, yearsOfService = 4, weeksPerYear = 2, unusedPtoDays = 6, medicalMonths = 2, monthlyCobra = 450 }) {
  const wk = reqNum(weeklySalary, 'Gross weekly salary', { min: 1, max: 1e6 });
  const yrs = reqNum(yearsOfService, 'Years of completed service', { min: 0, max: 60 });
  const wpy = reqNum(weeksPerYear, 'Severance weeks per year', { min: 0, max: 12 });
  const pto = reqNum(unusedPtoDays, 'Unused PTO days', { min: 0, max: 365 });
  const medMos = reqNum(medicalMonths, 'Benefits continuation (months)', { min: 0, max: 36 });
  const cobra = reqNum(monthlyCobra, 'Monthly benefits cost', { min: 0, max: 1e5 });
  const baseSeverance = wk * yrs * wpy;
  const ptoPayout = (wk / 5) * pto;
  const benefitsValue = medMos * cobra;
  return {
    baseSeverance: Number(baseSeverance.toFixed(2)),
    ptoPayout: Number(ptoPayout.toFixed(2)),
    benefitsValue: Number(benefitsValue.toFixed(2)),
    totalPackageValue: Number((baseSeverance + ptoPayout + benefitsValue).toFixed(2))
  };
}

export function calcArbitrationFeeShare({ claimAmount, tierRatePct = 1.5, adminFee = 950, splitParties = 2 }) {
  const claim = reqNum(claimAmount, 'Dispute claim amount', { min: 1, max: 1e11 });
  const rate = reqNum(tierRatePct, 'Arbitration scale (%)', { min: 0.05, max: 15 });
  const admin = reqNum(adminFee, 'Fixed administrative filing fee', { min: 0, max: 1e7 });
  const parties = Math.round(reqNum(splitParties, 'Number of splitting parties', { min: 1, max: 20 }));
  const totalFee = admin + (claim * rate) / 100;
  return {
    totalArbitrationFee: Number(totalFee.toFixed(2)),
    perPartyShare: Number((totalFee / parties).toFixed(2)),
    feePctOfClaim: Number(((totalFee / claim) * 100).toFixed(2))
  };
}
