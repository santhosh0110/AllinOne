/**
 * Pure logic for Subcategory 5: Personal Finance (10 tools).
 * All figures are illustrative planning estimates, not official financial advice.
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcEmergencyFund({ monthlyExpenses, monthsCovered = 6, currentSavings = 0, monthlyContribution = 500 }) {
  const exp = reqNum(monthlyExpenses, 'Monthly essential expenses', { min: 1, max: 1e8 });
  const mos = reqNum(monthsCovered, 'Target months runway', { min: 1, max: 36 });
  const cur = reqNum(currentSavings, 'Current emergency savings', { min: 0, max: 1e9 });
  const add = reqNum(monthlyContribution, 'Monthly contribution', { min: 0, max: 1e8 });

  const targetFund = Number((exp * mos).toFixed(2));
  const gap = Number(Math.max(0, targetFund - cur).toFixed(2));
  const monthsToGoal = gap === 0 ? 0 : (add > 0 ? Math.ceil(gap / add) : Infinity);
  return { targetFund, gap, monthsToGoal: Number.isFinite(monthsToGoal) ? monthsToGoal : 'N/A (0/mo)' };
}

export function calcDebtPayoff({ balance, aprPercent, monthlyPayment }) {
  const bal = reqNum(balance, 'Debt balance', { min: 1, max: 1e9 });
  const apr = reqNum(aprPercent, 'APR (%)', { min: 0, max: 100 });
  const pay = reqNum(monthlyPayment, 'Monthly payment', { min: 1, max: 1e9 });
  const r = apr / 12 / 100;
  if (r > 0 && pay <= bal * r) {
    throw new Error('Monthly payment must exceed first-month interest to reduce principal.');
  }
  let cur = bal;
  let months = 0;
  let totalInterest = 0;
  while (cur > 0.005 && months < 1200) {
    const interest = cur * r;
    const principal = Math.min(cur, pay - interest);
    cur -= principal;
    totalInterest += interest;
    months++;
  }
  return {
    months,
    years: Number((months / 12).toFixed(1)),
    totalInterest: Number(totalInterest.toFixed(2)),
    totalPaid: Number((bal + totalInterest).toFixed(2))
  };
}

export function calcNetWorth({ cashAndSavings = 0, investments = 0, property = 0, mortgagesAndLoans = 0, creditCardDebt = 0 }) {
  const totalAssets =
    reqNum(cashAndSavings, 'Cash & savings', { min: 0, max: 1e11 }) +
    reqNum(investments, 'Investments', { min: 0, max: 1e11 }) +
    reqNum(property, 'Property/assets', { min: 0, max: 1e11 });
  const totalLiabilities =
    reqNum(mortgagesAndLoans, 'Loans/mortgages', { min: 0, max: 1e11 }) +
    reqNum(creditCardDebt, 'Credit cards/other debt', { min: 0, max: 1e11 });
  const netWorth = Number((totalAssets - totalLiabilities).toFixed(2));
  const debtToAssetPct = totalAssets > 0 ? Number(((totalLiabilities / totalAssets) * 100).toFixed(1)) : 0;
  return { totalAssets: Number(totalAssets.toFixed(2)), totalLiabilities: Number(totalLiabilities.toFixed(2)), netWorth, debtToAssetPct };
}

export function calcInflationImpact({ currentAmount, annualInflationPct = 4, years = 10 }) {
  const amt = reqNum(currentAmount, 'Current amount', { min: 0, max: 1e11 });
  const inf = reqNum(annualInflationPct, 'Annual inflation (%)', { min: 0, max: 100 });
  const yrs = reqNum(years, 'Years', { min: 0, max: 100 });
  const factor = Math.pow(1 + inf / 100, yrs);
  return {
    futureEquivalentCost: Number((amt * factor).toFixed(2)),
    purchasingPowerToday: Number((amt / factor).toFixed(2))
  };
}

export function calcFireNumber({ annualExpenses, safeWithdrawalPct = 4, currentPortfolio = 0 }) {
  const exp = reqNum(annualExpenses, 'Annual retirement expenses', { min: 1, max: 1e9 });
  const swr = reqNum(safeWithdrawalPct, 'Safe withdrawal rate (%)', { min: 0.5, max: 15 });
  const cur = reqNum(currentPortfolio, 'Current portfolio', { min: 0, max: 1e11 });
  const fireTarget = Number((exp / (swr / 100)).toFixed(2));
  const remaining = Number(Math.max(0, fireTarget - cur).toFixed(2));
  const progressPct = Number(Math.min(100, (cur / fireTarget) * 100).toFixed(1));
  return { fireTarget, remaining, progressPct };
}

export function calcRuleOf72({ annualReturnPct, years = 10, startAmount = 10000, endAmount = 20000 }) {
  const rate = reqNum(annualReturnPct, 'Annual return (%)', { min: 0.1, max: 200 });
  const yrs = reqNum(years, 'Years (for CAGR)', { min: 1, max: 100 });
  const s = reqNum(startAmount, 'Starting value', { min: 0.01, max: 1e11 });
  const e = reqNum(endAmount, 'Ending value', { min: 0.01, max: 1e11 });
  const yearsToDouble72 = Number((72 / rate).toFixed(2));
  const exactDoublingYears = Number((Math.log(2) / Math.log(1 + rate / 100)).toFixed(2));
  const cagrPct = Number(((Math.pow(e / s, 1 / yrs) - 1) * 100).toFixed(2));
  return { yearsToDouble72, exactDoublingYears, cagrPct };
}

export function calcBudget503020({ monthlyNetIncome }) {
  const inc = reqNum(monthlyNetIncome, 'Monthly take-home income', { min: 0, max: 1e9 });
  return {
    needs50: Number((inc * 0.5).toFixed(2)),
    wants30: Number((inc * 0.3).toFixed(2)),
    savings20: Number((inc * 0.2).toFixed(2))
  };
}

export function calcCreditCardPayoff({ balance, aprPercent, monthlyPayment }) {
  return calcDebtPayoff({ balance, aprPercent, monthlyPayment });
}

export function calcStepUpSip({ initialMonthlySip, stepUpPctPerYear = 10, annualReturnPct = 12, years = 15 }) {
  let sip = reqNum(initialMonthlySip, 'Initial monthly SIP', { min: 1, max: 1e8 });
  const step = reqNum(stepUpPctPerYear, 'Annual step-up (%)', { min: 0, max: 100 });
  const rate = reqNum(annualReturnPct, 'Expected annual return (%)', { min: 0, max: 50 });
  const yrs = Math.round(reqNum(years, 'Duration (years)', { min: 1, max: 60 }));
  const rMonth = rate / 12 / 100;

  let corpus = 0;
  let totalInvested = 0;
  for (let y = 0; y < yrs; y++) {
    for (let m = 0; m < 12; m++) {
      corpus = (corpus + sip) * (1 + rMonth);
      totalInvested += sip;
    }
    sip *= 1 + step / 100;
  }
  return {
    projectedCorpus: Number(corpus.toFixed(2)),
    totalInvested: Number(totalInvested.toFixed(2)),
    estimatedGains: Number((corpus - totalInvested).toFixed(2))
  };
}

export function calcTrueHourlyWage({ weeklyTakeHomePay, weeklyWorkHours = 40, weeklyCommuteHours = 5, weeklyWorkExpenses = 40 }) {
  const pay = reqNum(weeklyTakeHomePay, 'Weekly take-home pay', { min: 0, max: 1e7 });
  const workHrs = reqNum(weeklyWorkHours, 'Weekly work hours', { min: 1, max: 120 });
  const commHrs = reqNum(weeklyCommuteHours, 'Weekly commute/prep hours', { min: 0, max: 80 });
  const exp = reqNum(weeklyWorkExpenses, 'Weekly work-related expenses', { min: 0, max: 1e7 });
  const netWeekly = Math.max(0, pay - exp);
  const totalHours = workHrs + commHrs;
  const nominalHourly = Number((pay / workHrs).toFixed(2));
  const trueHourly = Number((netWeekly / totalHours).toFixed(2));
  return { nominalHourly, trueHourly, totalHours };
}
