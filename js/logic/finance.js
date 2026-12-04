/**
 * Pure logic for Category 2: Finance & Money (Zero DOM dependencies).
 * All calculations are illustrative estimates, not official financial or tax advice.
 */

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function calculateLoanEmi({ principal, annualRate, tenureMonths }) {
  const p = Number(principal);
  const rAnnual = Number(annualRate);
  const n = Math.round(Number(tenureMonths));

  if (!Number.isFinite(p) || p <= 0) throw new Error('Loan amount must be greater than 0.');
  if (!Number.isFinite(rAnnual) || rAnnual < 0 || rAnnual > 100) {
    throw new Error('Annual interest rate must be between 0% and 100%.');
  }
  if (!Number.isFinite(n) || n <= 0 || n > 600) {
    throw new Error('Loan tenure must be between 1 and 600 months.');
  }

  const monthlyRate = rAnnual / 12 / 100;
  let emi;
  if (monthlyRate === 0) {
    emi = p / n;
  } else {
    const factor = Math.pow(1 + monthlyRate, n);
    emi = (p * monthlyRate * factor) / (factor - 1);
  }

  let balance = p;
  const schedule = [];
  let totalInterest = 0;

  for (let month = 1; month <= n; month++) {
    const interest = balance * monthlyRate;
    let principalPaid = emi - interest;
    if (month === n) {
      principalPaid = balance;
    }
    const payment = principalPaid + interest;
    balance = Math.max(0, balance - principalPaid);
    totalInterest += interest;

    schedule.push({
      month,
      payment: round2(payment),
      principal: round2(principalPaid),
      interest: round2(interest),
      balance: round2(balance)
    });
  }

  const totalPayment = p + totalInterest;

  return {
    emi: round2(emi),
    totalInterest: round2(totalInterest),
    totalPayment: round2(totalPayment),
    principal: round2(p),
    tenureMonths: n,
    schedule
  };
}

export function calculateGst({ amount, ratePercent, mode = 'add' }) {
  const val = Number(amount);
  const rate = Number(ratePercent);

  if (!Number.isFinite(val) || val < 0) throw new Error('Amount must be 0 or greater.');
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
    throw new Error('GST rate must be between 0% and 100%.');
  }

  if (mode === 'add') {
    const taxAmount = round2((val * rate) / 100);
    const totalAmount = round2(val + taxAmount);
    return { baseAmount: round2(val), taxAmount, totalAmount, rate, mode };
  }

  if (mode === 'remove') {
    const baseAmount = round2(val / (1 + rate / 100));
    const taxAmount = round2(val - baseAmount);
    return { baseAmount, taxAmount, totalAmount: round2(val), rate, mode };
  }

  throw new Error('Invalid GST mode. Choose add or remove.');
}

export function calculateSalary({ grossAmount, period = 'annual', deductionPercent = 0, fixedAnnualDeduction = 0 }) {
  const gross = Number(grossAmount);
  const dedPct = Number(deductionPercent);
  const fixedDed = Number(fixedAnnualDeduction);

  if (!Number.isFinite(gross) || gross < 0) throw new Error('Gross salary must be 0 or greater.');
  if (!Number.isFinite(dedPct) || dedPct < 0 || dedPct > 100) {
    throw new Error('Deduction percentage must be between 0% and 100%.');
  }
  if (!Number.isFinite(fixedDed) || fixedDed < 0) {
    throw new Error('Fixed annual deduction must be 0 or greater.');
  }

  const annualGross = period === 'monthly' ? gross * 12 : gross;
  const monthlyGross = annualGross / 12;

  const pctDeductionAnnual = (annualGross * dedPct) / 100;
  const totalAnnualDeduction = Math.min(annualGross, pctDeductionAnnual + fixedDed);
  const annualTakeHome = Math.max(0, annualGross - totalAnnualDeduction);
  const monthlyTakeHome = annualTakeHome / 12;

  return {
    annualGross: round2(annualGross),
    monthlyGross: round2(monthlyGross),
    annualDeduction: round2(totalAnnualDeduction),
    monthlyDeduction: round2(totalAnnualDeduction / 12),
    annualTakeHome: round2(annualTakeHome),
    monthlyTakeHome: round2(monthlyTakeHome)
  };
}

export function calculateSavings({ initialAmount = 0, monthlyContribution = 0, years, annualRate = 0 }) {
  const initial = Number(initialAmount);
  const monthly = Number(monthlyContribution);
  const yrs = Number(years);
  const rate = Number(annualRate);

  if (!Number.isFinite(initial) || initial < 0) throw new Error('Initial savings cannot be negative.');
  if (!Number.isFinite(monthly) || monthly < 0) throw new Error('Monthly contribution cannot be negative.');
  if (!Number.isFinite(yrs) || yrs <= 0 || yrs > 100) throw new Error('Duration must be between 1 and 100 years.');
  if (!Number.isFinite(rate) || rate < 0 || rate > 50) throw new Error('Annual interest rate must be between 0% and 50%.');

  const months = Math.round(yrs * 12);
  const monthlyRate = rate / 12 / 100;
  let balance = initial;
  let totalContributions = initial;

  for (let m = 1; m <= months; m++) {
    balance = (balance + monthly) * (1 + monthlyRate);
    totalContributions += monthly;
  }

  const interestEarned = Math.max(0, balance - totalContributions);

  return {
    projectedBalance: round2(balance),
    totalContributions: round2(totalContributions),
    interestEarned: round2(interestEarned),
    months
  };
}

export function calculateTip({ billAmount, tipPercent = 0, people = 1 }) {
  const bill = Number(billAmount);
  const tip = Number(tipPercent);
  const count = Math.round(Number(people));

  if (!Number.isFinite(bill) || bill < 0) throw new Error('Bill amount must be 0 or greater.');
  if (!Number.isFinite(tip) || tip < 0 || tip > 200) throw new Error('Tip percentage must be between 0% and 200%.');
  if (!Number.isFinite(count) || count < 1 || count > 500) {
    throw new Error('Number of people must be at least 1.');
  }

  const tipAmount = round2((bill * tip) / 100);
  const totalAmount = round2(bill + tipAmount);
  const perPersonAmount = round2(totalAmount / count);
  const perPersonTip = round2(tipAmount / count);

  return {
    billAmount: round2(bill),
    tipAmount,
    totalAmount,
    perPersonAmount,
    perPersonTip,
    people: count
  };
}
