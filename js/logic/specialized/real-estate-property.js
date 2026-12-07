/**
 * Pure domain logic for Real Estate & Property (12 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcCapRateNoi({ propertyPrice, annualGrossRent, vacancyPct = 5, annualOperatingExpenses = 4500 }) {
  const price = reqNum(propertyPrice, 'Property price', { min: 1, max: 1e10 });
  const gross = reqNum(annualGrossRent, 'Annual gross rent', { min: 0, max: 1e9 });
  const vac = reqNum(vacancyPct, 'Vacancy rate (%)', { min: 0, max: 100 });
  const opex = reqNum(annualOperatingExpenses, 'Annual operating expenses', { min: 0, max: 1e9 });
  const effectiveGrossIncome = gross * (1 - vac / 100);
  const noi = effectiveGrossIncome - opex;
  const capRatePct = (noi / price) * 100;
  return {
    effectiveGrossIncome: Number(effectiveGrossIncome.toFixed(2)),
    noi: Number(noi.toFixed(2)),
    capRatePct: Number(capRatePct.toFixed(2)),
    grm: gross > 0 ? Number((price / gross).toFixed(2)) : 0
  };
}

export function calcStampDutyRegistration({ propertyValue, stampDutyPct = 6, registrationPct = 1, legalFees = 500 }) {
  const val = reqNum(propertyValue, 'Property valuation', { min: 1, max: 1e11 });
  const dutyPct = reqNum(stampDutyPct, 'Stamp duty (%)', { min: 0, max: 35 });
  const regPct = reqNum(registrationPct, 'Registration fee (%)', { min: 0, max: 15 });
  const legal = reqNum(legalFees, 'Legal & documentation fee', { min: 0, max: 1e7 });
  const stampDuty = (val * dutyPct) / 100;
  const registrationFee = (val * regPct) / 100;
  const totalTransferCost = stampDuty + registrationFee + legal;
  return {
    stampDuty: Number(stampDuty.toFixed(2)),
    registrationFee: Number(registrationFee.toFixed(2)),
    totalTransferCost: Number(totalTransferCost.toFixed(2)),
    totalPurchaseOutlay: Number((val + totalTransferCost).toFixed(2))
  };
}

export function calcCashOnCashYield({ downPayment, closingCosts = 5000, rehabBudget = 0, annualPreTaxCashFlow }) {
  const down = reqNum(downPayment, 'Down payment', { min: 0, max: 1e10 });
  const closing = reqNum(closingCosts, 'Closing costs', { min: 0, max: 1e9 });
  const rehab = reqNum(rehabBudget, 'Rehab / initial repairs', { min: 0, max: 1e9 });
  const cf = reqNum(annualPreTaxCashFlow, 'Annual pre-tax cash flow', { min: -1e9, max: 1e9 });
  const totalCashInvested = down + closing + rehab;
  if (totalCashInvested <= 0) throw new Error('Total cash invested must be greater than zero.');
  const cashOnCashPct = (cf / totalCashInvested) * 100;
  const paybackYears = cf > 0 ? Number((totalCashInvested / cf).toFixed(1)) : Infinity;
  return {
    totalCashInvested: Number(totalCashInvested.toFixed(2)),
    cashOnCashPct: Number(cashOnCashPct.toFixed(2)),
    paybackYears: Number.isFinite(paybackYears) ? `${paybackYears} yrs` : 'Negative CF'
  };
}

export function calcDscrRatio({ annualNoi, annualDebtService }) {
  const noi = reqNum(annualNoi, 'Annual Net Operating Income (NOI)', { min: -1e9, max: 1e10 });
  const debt = reqNum(annualDebtService, 'Annual debt service', { min: 0.01, max: 1e10 });
  const dscr = noi / debt;
  let underwritingStatus = 'Below 1.0 (Negative Coverage)';
  if (dscr >= 1.25) underwritingStatus = 'Strong Lender Approval (≥1.25x)';
  else if (dscr >= 1.0) underwritingStatus = 'Tight Coverage (1.00x–1.24x)';
  return {
    dscr: Number(dscr.toFixed(2)),
    monthlyCushion: Number(((noi - debt) / 12).toFixed(2)),
    underwritingStatus
  };
}

export function calcClosingCosts({ homePrice, loanAmount, originationPct = 1, titleAppraisalFees = 2200, prepaidEscrowMonths = 3, monthlyTaxIns = 450 }) {
  const price = reqNum(homePrice, 'Purchase price', { min: 1, max: 1e11 });
  const loan = reqNum(loanAmount, 'Mortgage loan amount', { min: 0, max: price });
  const orig = reqNum(originationPct, 'Origination fee (%)', { min: 0, max: 10 });
  const titleFees = reqNum(titleAppraisalFees, 'Title & appraisal fees', { min: 0, max: 1e7 });
  const months = reqNum(prepaidEscrowMonths, 'Prepaid escrow (months)', { min: 0, max: 24 });
  const mti = reqNum(monthlyTaxIns, 'Monthly tax + insurance', { min: 0, max: 1e6 });
  const lenderFee = (loan * orig) / 100;
  const escrowPrepaid = months * mti;
  const totalClosing = lenderFee + titleFees + escrowPrepaid;
  return {
    lenderFee: Number(lenderFee.toFixed(2)),
    escrowPrepaid: Number(escrowPrepaid.toFixed(2)),
    totalClosing: Number(totalClosing.toFixed(2)),
    pctOfPrice: Number(((totalClosing / price) * 100).toFixed(2)),
    cashNeededWithDown: Number((price - loan + totalClosing).toFixed(2))
  };
}

export function projectPropertyEquity({ currentHomeValue, currentLoanBalance, annualAppreciationPct = 4, annualPrincipalPaydown = 4800, years = 5 }) {
  const val = reqNum(currentHomeValue, 'Current home value', { min: 1, max: 1e11 });
  const loan = reqNum(currentLoanBalance, 'Remaining loan balance', { min: 0, max: 1e11 });
  const app = reqNum(annualAppreciationPct, 'Annual appreciation (%)', { min: -25, max: 50 });
  const paydown = reqNum(annualPrincipalPaydown, 'Annual principal paid', { min: 0, max: 1e10 });
  const yrs = reqNum(years, 'Projection horizon (years)', { min: 1, max: 50 });
  const futureValue = val * Math.pow(1 + app / 100, yrs);
  const futureLoan = Math.max(0, loan - paydown * yrs);
  const futureEquity = futureValue - futureLoan;
  const startingEquity = val - loan;
  return {
    startingEquity: Number(startingEquity.toFixed(2)),
    futureValue: Number(futureValue.toFixed(2)),
    futureLoan: Number(futureLoan.toFixed(2)),
    futureEquity: Number(futureEquity.toFixed(2)),
    equityGain: Number((futureEquity - startingEquity).toFixed(2))
  };
}

export function calcRefinanceBreakEven({ currentMonthlyPayment, newMonthlyPayment, refinanceClosingCosts }) {
  const curr = reqNum(currentMonthlyPayment, 'Current monthly payment', { min: 1, max: 1e8 });
  const next = reqNum(newMonthlyPayment, 'New monthly payment', { min: 0, max: 1e8 });
  const costs = reqNum(refinanceClosingCosts, 'Refinance closing costs', { min: 0, max: 1e8 });
  const monthlySavings = curr - next;
  if (monthlySavings <= 0) {
    return { monthlySavings: Number(monthlySavings.toFixed(2)), breakEvenMonths: 'No savings', threeYearNetBenefit: Number((monthlySavings * 36 - costs).toFixed(2)) };
  }
  const months = Math.ceil(costs / monthlySavings);
  return {
    monthlySavings: Number(monthlySavings.toFixed(2)),
    breakEvenMonths: `${months} months`,
    threeYearNetBenefit: Number((monthlySavings * 36 - costs).toFixed(2))
  };
}

export function calcMortgagePointsBuydown({ loanAmount, pointsCount = 1, baseRatePct = 6.75, boughtRatePct = 6.5, termYears = 30 }) {
  const p = reqNum(loanAmount, 'Loan amount', { min: 1, max: 1e11 });
  const pts = reqNum(pointsCount, 'Discount points', { min: 0.1, max: 10 });
  const rBase = reqNum(baseRatePct, 'Base rate (%)', { min: 0.1, max: 30 }) / 100 / 12;
  const rBought = reqNum(boughtRatePct, 'Bought-down rate (%)', { min: 0.01, max: 30 }) / 100 / 12;
  const n = Math.round(reqNum(termYears, 'Loan term (years)', { min: 1, max: 50 }) * 12);
  const pmt = (r) => (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const basePmt = pmt(rBase);
  const boughtPmt = pmt(rBought);
  const pointCost = p * (pts / 100);
  const monthlySavings = basePmt - boughtPmt;
  const breakEvenMonths = monthlySavings > 0 ? Math.ceil(pointCost / monthlySavings) : Infinity;
  return {
    pointCost: Number(pointCost.toFixed(2)),
    monthlySavings: Number(monthlySavings.toFixed(2)),
    breakEvenMonths: Number.isFinite(breakEvenMonths) ? `${breakEvenMonths} months` : 'N/A',
    lifetimeSavingsNet: Number((monthlySavings * n - pointCost).toFixed(2))
  };
}

export function splitHoaAssessment({ totalAssessment, unitCount = 24, ownershipSharePct = 4.5, splitMethod = 'equal' }) {
  const total = reqNum(totalAssessment, 'Total HOA assessment', { min: 1, max: 1e10 });
  const units = reqNum(unitCount, 'Total association units', { min: 1, max: 10000 });
  const share = reqNum(ownershipSharePct, 'Unit ownership share (%)', { min: 0.01, max: 100 });
  const unitResponsibility = splitMethod === 'ownership_pct' ? (total * share) / 100 : total / units;
  return {
    unitShareAmount: Number(unitResponsibility.toFixed(2)),
    monthly12MoInstallment: Number((unitResponsibility / 12).toFixed(2)),
    methodLabel: splitMethod === 'ownership_pct' ? 'Proportional Sq-Ft / % Share' : 'Equal Per-Unit Split'
  };
}

export function comparePricePerSqFt({ priceA, areaSqFtA, priceB, areaSqFtB }) {
  const pA = reqNum(priceA, 'Property A price', { min: 1, max: 1e11 });
  const aA = reqNum(areaSqFtA, 'Property A area', { min: 1, max: 1e8 });
  const pB = reqNum(priceB, 'Property B price', { min: 1, max: 1e11 });
  const aB = reqNum(areaSqFtB, 'Property B area', { min: 1, max: 1e8 });
  const rateA = pA / aA;
  const rateB = pB / aB;
  const diffPct = Math.abs(((rateA - rateB) / Math.min(rateA, rateB)) * 100);
  return {
    pricePerSqFtA: Number(rateA.toFixed(2)),
    pricePerSqFtB: Number(rateB.toFixed(2)),
    betterValue: rateA === rateB ? 'Equal price per sq ft' : rateA < rateB ? 'Property A is cheaper/sq ft' : 'Property B is cheaper/sq ft',
    spreadPct: Number(diffPct.toFixed(1))
  };
}

export function calcSecurityDepositInterest({ depositAmount, annualInterestPct = 2.5, monthsHeld = 24, deductions = 0 }) {
  const dep = reqNum(depositAmount, 'Security deposit', { min: 0, max: 1e9 });
  const rate = reqNum(annualInterestPct, 'Statutory annual interest (%)', { min: 0, max: 25 });
  const months = reqNum(monthsHeld, 'Months held', { min: 0, max: 600 });
  const ded = reqNum(deductions, 'Itemized deductions', { min: 0, max: 1e9 });
  const years = months / 12;
  const interestEarned = dep * (Math.pow(1 + rate / 100, years) - 1);
  const netRefund = Math.max(0, dep + interestEarned - ded);
  return {
    interestEarned: Number(interestEarned.toFixed(2)),
    grossBalance: Number((dep + interestEarned).toFixed(2)),
    netRefund: Number(netRefund.toFixed(2))
  };
}

export function calcProratedRent({ monthlyRent, daysInMonth = 30, occupiedDays = 18 }) {
  const rent = reqNum(monthlyRent, 'Monthly rent', { min: 0, max: 1e8 });
  const totalDays = reqNum(daysInMonth, 'Days in billing month', { min: 28, max: 31 });
  const occ = reqNum(occupiedDays, 'Occupied days', { min: 1, max: totalDays });
  const dailyRate = rent / totalDays;
  const proratedDue = dailyRate * occ;
  return {
    dailyRate: Number(dailyRate.toFixed(2)),
    proratedDue: Number(proratedDue.toFixed(2)),
    unoccupiedCredit: Number((rent - proratedDue).toFixed(2))
  };
}
