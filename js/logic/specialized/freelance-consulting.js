/**
 * Pure domain logic for Freelance & Consulting (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcMinimumHourlyRate({ desiredAnnualNet = 85000, annualOverhead = 9000, taxReservePct = 28, billableWeeksPerYear = 46, billableHoursPerWeek = 25 }) {
  const net = reqNum(desiredAnnualNet, 'Target net income', { min: 100, max: 1e9 });
  const ovh = reqNum(annualOverhead, 'Annual software/overhead', { min: 0, max: 1e8 });
  const tax = reqNum(taxReservePct, 'Effective tax reserve (%)', { min: 0, max: 75 });
  const wks = reqNum(billableWeeksPerYear, 'Working weeks / year', { min: 1, max: 52 });
  const hrs = reqNum(billableHoursPerWeek, 'Billable hours / week', { min: 1, max: 100 });
  const grossTarget = net / (1 - tax / 100) + ovh;
  const totalBillableHours = wks * hrs;
  const minHourly = grossTarget / totalBillableHours;
  return {
    requiredGrossAnnual: Number(grossTarget.toFixed(2)),
    annualBillableHours: totalBillableHours,
    minimumHourlyRate: Number(minHourly.toFixed(2)),
    suggestedDayRate8h: Number((minHourly * 8).toFixed(2))
  };
}

export function calcConsultingRetainer({ monthlyHoursIncluded = 25, baseHourlyRate = 110, prioritySlaPremiumPct = 15, termCommitmentDiscountPct = 10 }) {
  const hrs = reqNum(monthlyHoursIncluded, 'Monthly retainer hours', { min: 1, max: 400 });
  const rate = reqNum(baseHourlyRate, 'Standard hourly rate', { min: 1, max: 10000 });
  const prem = reqNum(prioritySlaPremiumPct, 'Priority access premium (%)', { min: 0, max: 100 });
  const disc = reqNum(termCommitmentDiscountPct, 'Multi-month discount (%)', { min: 0, max: 50 });
  const effectiveHourly = rate * (1 + prem / 100) * (1 - disc / 100);
  const monthlyRetainer = effectiveHourly * hrs;
  return {
    effectiveHourlyRate: Number(effectiveHourly.toFixed(2)),
    monthlyRetainerFee: Number(monthlyRetainer.toFixed(2)),
    quarterlyContractValue: Number((monthlyRetainer * 3).toFixed(2))
  };
}

export function calcBillableUtilization({ availableWorkHoursMonth = 160, clientBillableHours = 112, internalBusinessDevHours = 28 }) {
  const avail = reqNum(availableWorkHoursMonth, 'Total capacity hours', { min: 1, max: 744 });
  const bill = reqNum(clientBillableHours, 'Billable client hours', { min: 0, max: avail });
  const nonBill = reqNum(internalBusinessDevHours, 'Admin / sales hours', { min: 0, max: avail });
  const utilPct = (bill / avail) * 100;
  const idlePct = Math.max(0, ((avail - bill - nonBill) / avail) * 100);
  return {
    utilizationPct: Number(utilPct.toFixed(1)),
    unbilledOpsPct: Number(((nonBill / avail) * 100).toFixed(1)),
    unallocatedCapacityPct: Number(idlePct.toFixed(1)),
    benchmarkStatus: utilPct >= 70 ? 'Healthy (≥70% target)' : 'Below 70% target'
  };
}

export function calcScopeRushQuote({ baseProjectFee = 4500, scopeContingencyPct = 15, rushTurnaroundPct = 25, depositPct = 40 }) {
  const base = reqNum(baseProjectFee, 'Core scope estimate', { min: 1, max: 1e9 });
  const cont = reqNum(scopeContingencyPct, 'Uncertainty buffer (%)', { min: 0, max: 100 });
  const rush = reqNum(rushTurnaroundPct, 'Rush premium (%)', { min: 0, max: 200 });
  const dep = reqNum(depositPct, 'Upfront deposit (%)', { min: 0, max: 100 });
  const totalQuote = base * (1 + cont / 100) * (1 + rush / 100);
  return {
    contingencyAmount: Number((base * (cont / 100)).toFixed(2)),
    totalQuote: Number(totalQuote.toFixed(2)),
    upfrontDepositDue: Number((totalQuote * (dep / 100)).toFixed(2)),
    finalBalanceDue: Number((totalQuote * (1 - dep / 100)).toFixed(2))
  };
}

export function calcQuarterlyTaxReserve({ quarterlyGrossRevenue = 28000, deductibleExpenses = 4200, federalStateTaxPct = 22, selfEmploymentPct = 15.3 }) {
  const rev = reqNum(quarterlyGrossRevenue, 'Quarterly gross revenue', { min: 0, max: 1e9 });
  const exp = reqNum(deductibleExpenses, 'Deductible business expenses', { min: 0, max: rev });
  const fed = reqNum(federalStateTaxPct, 'Income tax bracket (%)', { min: 0, max: 60 });
  const se = reqNum(selfEmploymentPct, 'Self-employment / social tax (%)', { min: 0, max: 35 });
  const taxableNet = rev - exp;
  const seTax = taxableNet * 0.9235 * (se / 100);
  const incomeTax = Math.max(0, taxableNet - seTax * 0.5) * (fed / 100);
  const totalReserve = seTax + incomeTax;
  return {
    taxableProfit: Number(taxableNet.toFixed(2)),
    quarterlyTaxPayment: Number(totalReserve.toFixed(2)),
    afterTaxTakeHome: Number((taxableNet - totalReserve).toFixed(2))
  };
}

export function calcBlendedDayRate({ fixedProjectFee = 6400, hoursLogged = 54, expensePassThrough = 250 }) {
  const fee = reqNum(fixedProjectFee, 'Fixed project fee', { min: 1, max: 1e9 });
  const hrs = reqNum(hoursLogged, 'Actual hours invested', { min: 0.5, max: 10000 });
  const exp = reqNum(expensePassThrough, 'Unreimbursed project costs', { min: 0, max: fee });
  const netFee = fee - exp;
  const realHourly = netFee / hrs;
  return {
    netProjectRevenue: Number(netFee.toFixed(2)),
    effectiveHourlyRate: Number(realHourly.toFixed(2)),
    effective8HrDayRate: Number((realHourly * 8).toFixed(2))
  };
}

export function calcLateInvoicePenalty({ invoiceBalance = 3200, daysOverdue = 22, monthlyLateFeePct = 1.5, flatAdminFee = 25 }) {
  const bal = reqNum(invoiceBalance, 'Unpaid invoice balance', { min: 1, max: 1e9 });
  const days = reqNum(daysOverdue, 'Days overdue', { min: 1, max: 3650 });
  const rate = reqNum(monthlyLateFeePct, 'Monthly late fee (%)', { min: 0, max: 25 });
  const flat = reqNum(flatAdminFee, 'Flat admin charge', { min: 0, max: 10000 });
  const interestCharge = bal * (rate / 100) * (days / 30);
  return {
    proratedLateInterest: Number(interestCharge.toFixed(2)),
    updatedTotalDue: Number((bal + interestCharge + flat).toFixed(2))
  };
}

export function splitSowMilestones({ totalContractFee = 12000, kickoffPct = 30, midpointPct = 40, deliveryPct = 30 }) {
  const tot = reqNum(totalContractFee, 'Contract fee', { min: 1, max: 1e10 });
  const k = reqNum(kickoffPct, 'Kickoff %', { min: 0, max: 100 });
  const m = reqNum(midpointPct, 'Midpoint %', { min: 0, max: 100 });
  const d = reqNum(deliveryPct, 'Final delivery %', { min: 0, max: 100 });
  if (Math.abs(k + m + d - 100) > 0.01) throw new Error('Milestone percentages must total exactly 100%.');
  return {
    kickoffInvoice: Number(((tot * k) / 100).toFixed(2)),
    midpointInvoice: Number(((tot * m) / 100).toFixed(2)),
    deliveryInvoice: Number(((tot * d) / 100).toFixed(2))
  };
}

export function calcAdminOverheadRatio({ clientWorkHours = 120, invoicingProposalHours = 22, softwareToolsMonthly = 240, avgHourlyRate = 95 }) {
  const cw = reqNum(clientWorkHours, 'Client delivery hours', { min: 1, max: 744 });
  const adm = reqNum(invoicingProposalHours, 'Admin & proposal hours', { min: 0, max: 744 });
  const tools = reqNum(softwareToolsMonthly, 'Monthly SaaS subscriptions', { min: 0, max: 1e6 });
  const rate = reqNum(avgHourlyRate, 'Hourly billing rate', { min: 1, max: 10000 });
  const oppCost = adm * rate + tools;
  return {
    monthlyOverheadTotalCost: Number(oppCost.toFixed(2)),
    adminTimeSharePct: Number(((adm / (cw + adm)) * 100).toFixed(1)),
    effectiveNetHourly: Number(((cw * rate - tools) / (cw + adm)).toFixed(2))
  };
}

export function calcPlatformFeeTakeHome({ grossBilled = 5000, platformFeePct = 10, fxConversionFeePct = 1.5, paymentTransferFee = 15 }) {
  const gross = reqNum(grossBilled, 'Gross client billing', { min: 1, max: 1e9 });
  const pFee = reqNum(platformFeePct, 'Marketplace commission (%)', { min: 0, max: 50 });
  const fx = reqNum(fxConversionFeePct, 'Currency / FX fee (%)', { min: 0, max: 15 });
  const wire = reqNum(paymentTransferFee, 'Withdrawal / wire fee', { min: 0, max: 500 });
  const totalDeductions = (gross * (pFee + fx)) / 100 + wire;
  return {
    totalPlatformDeductions: Number(totalDeductions.toFixed(2)),
    netPayoutReceived: Number((gross - totalDeductions).toFixed(2)),
    takeHomePct: Number((((gross - totalDeductions) / gross) * 100).toFixed(2))
  };
}
