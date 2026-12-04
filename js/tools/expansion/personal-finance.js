import * as logic from '../../logic/expansion/personal-finance.js';
import { mountExpansionTool } from '../expansion-runner.js';

const FIN_DISCLAIMER = 'Illustrative financial planning estimate only — not official financial, investment, or tax advice.';

const SPECS = {
  'emergency-fund-calculator': {
    actionLabel: 'Calculate Reserve',
    disclaimer: FIN_DISCLAIMER,
    fields: [
      { name: 'monthlyExpenses', label: 'Monthly Essential Expenses', defaultValue: 2500, min: 1 },
      { name: 'monthsCovered', label: 'Target Runway (Months)', defaultValue: 6, min: 1, max: 36 },
      { name: 'currentSavings', label: 'Current Emergency Fund', defaultValue: 4000, min: 0 },
      { name: 'monthlyContribution', label: 'Monthly Contribution', defaultValue: 500, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcEmergencyFund(v);
      return {
        stats: [
          { label: 'Target Fund', value: r.targetFund.toLocaleString() },
          { label: 'Remaining Gap', value: r.gap.toLocaleString() },
          { label: 'Months to Goal', value: r.monthsToGoal }
        ]
      };
    }
  },
  'debt-snowball-calculator': {
    actionLabel: 'Calculate Payoff',
    disclaimer: FIN_DISCLAIMER,
    fields: [
      { name: 'balance', label: 'Total Debt Balance', defaultValue: 10000, min: 1 },
      { name: 'aprPercent', label: 'Annual Interest Rate (APR %)', defaultValue: 14, min: 0, max: 100 },
      { name: 'monthlyPayment', label: 'Monthly Payment', defaultValue: 400, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcDebtPayoff(v);
      return {
        stats: [
          { label: 'Months to Debt-Free', value: `${r.months} mo (${r.years} yrs)` },
          { label: 'Total Interest Paid', value: r.totalInterest.toLocaleString() },
          { label: 'Total Paid', value: r.totalPaid.toLocaleString() }
        ]
      };
    }
  },
  'net-worth-calculator': {
    actionLabel: 'Calculate Net Worth',
    disclaimer: FIN_DISCLAIMER,
    fields: [
      { name: 'cashAndSavings', label: 'Cash & Bank Savings', defaultValue: 15000, min: 0 },
      { name: 'investments', label: 'Investments / Retirement', defaultValue: 45000, min: 0 },
      { name: 'property', label: 'Property / Other Assets', defaultValue: 150000, min: 0 },
      { name: 'mortgagesAndLoans', label: 'Mortgages & Loans', defaultValue: 95000, min: 0 },
      { name: 'creditCardDebt', label: 'Credit Cards & Short Debt', defaultValue: 2000, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcNetWorth(v);
      return {
        stats: [
          { label: 'Total Assets', value: r.totalAssets.toLocaleString() },
          { label: 'Total Liabilities', value: r.totalLiabilities.toLocaleString() },
          { label: 'Net Worth', value: r.netWorth.toLocaleString() },
          { label: 'Debt-to-Asset Ratio', value: `${r.debtToAssetPct}%` }
        ]
      };
    }
  },
  'inflation-impact-calculator': {
    actionLabel: 'Calculate Impact',
    disclaimer: FIN_DISCLAIMER,
    fields: [
      { name: 'currentAmount', label: 'Amount Today', defaultValue: 10000, min: 0 },
      { name: 'annualInflationPct', label: 'Annual Inflation (%)', defaultValue: 4, min: 0, max: 100 },
      { name: 'years', label: 'Years Ahead', defaultValue: 10, min: 0, max: 100 }
    ],
    run: (v) => {
      const r = logic.calcInflationImpact(v);
      return {
        stats: [
          { label: 'Future Equivalent Cost', value: r.futureEquivalentCost.toLocaleString() },
          { label: 'Purchasing Power Today', value: r.purchasingPowerToday.toLocaleString() }
        ]
      };
    }
  },
  'fire-number-calculator': {
    actionLabel: 'Calculate FIRE Target',
    disclaimer: FIN_DISCLAIMER,
    fields: [
      { name: 'annualExpenses', label: 'Expected Annual Expenses', defaultValue: 40000, min: 1 },
      { name: 'safeWithdrawalPct', label: 'Safe Withdrawal Rate (%)', defaultValue: 4, min: 0.5, max: 15 },
      { name: 'currentPortfolio', label: 'Current Invested Portfolio', defaultValue: 250000, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcFireNumber(v);
      return {
        stats: [
          { label: 'FIRE Target', value: r.fireTarget.toLocaleString() },
          { label: 'Remaining Needed', value: r.remaining.toLocaleString() },
          { label: 'Progress', value: `${r.progressPct}%` }
        ]
      };
    }
  },
  'rule-of-72-calculator': {
    actionLabel: 'Calculate Growth',
    disclaimer: FIN_DISCLAIMER,
    fields: [
      { name: 'annualReturnPct', label: 'Expected Annual Return (%)', defaultValue: 9, min: 0.1 },
      { name: 'startAmount', label: 'CAGR Start Value', defaultValue: 10000, min: 0.01 },
      { name: 'endAmount', label: 'CAGR End Value', defaultValue: 25000, min: 0.01 },
      { name: 'years', label: 'CAGR Duration (Years)', defaultValue: 10, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcRuleOf72(v);
      return {
        stats: [
          { label: 'Rule of 72 Doubling', value: `${r.yearsToDouble72} yrs` },
          { label: 'Exact Doubling Time', value: `${r.exactDoublingYears} yrs` },
          { label: 'CAGR', value: `${r.cagrPct}%` }
        ]
      };
    }
  },
  'budget-50-30-20-calculator': {
    actionLabel: 'Allocate Budget',
    disclaimer: FIN_DISCLAIMER,
    fields: [
      { name: 'monthlyNetIncome', label: 'Monthly After-Tax Income', defaultValue: 5000, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcBudget503020(v);
      return {
        stats: [
          { label: 'Needs (50%)', value: r.needs50.toLocaleString() },
          { label: 'Wants (30%)', value: r.wants30.toLocaleString() },
          { label: 'Savings & Debt (20%)', value: r.savings20.toLocaleString() }
        ]
      };
    }
  },
  'credit-card-payoff-calculator': {
    actionLabel: 'Calculate Card Payoff',
    disclaimer: FIN_DISCLAIMER,
    fields: [
      { name: 'balance', label: 'Card Balance', defaultValue: 3500, min: 1 },
      { name: 'aprPercent', label: 'Card APR (%)', defaultValue: 21, min: 0, max: 100 },
      { name: 'monthlyPayment', label: 'Monthly Payment', defaultValue: 200, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcCreditCardPayoff(v);
      return {
        stats: [
          { label: 'Payoff Time', value: `${r.months} months` },
          { label: 'Total Interest', value: r.totalInterest.toLocaleString() },
          { label: 'Total Repayment', value: r.totalPaid.toLocaleString() }
        ]
      };
    }
  },
  'sip-step-up-calculator': {
    actionLabel: 'Project Step-Up SIP',
    disclaimer: FIN_DISCLAIMER,
    fields: [
      { name: 'initialMonthlySip', label: 'Initial Monthly Investment', defaultValue: 500, min: 1 },
      { name: 'stepUpPctPerYear', label: 'Annual Step-Up (%)', defaultValue: 10, min: 0, max: 100 },
      { name: 'annualReturnPct', label: 'Expected Annual Return (%)', defaultValue: 12, min: 0, max: 50 },
      { name: 'years', label: 'Investment Years', defaultValue: 15, min: 1, max: 60 }
    ],
    run: (v) => {
      const r = logic.calcStepUpSip(v);
      return {
        stats: [
          { label: 'Projected Value', value: r.projectedCorpus.toLocaleString() },
          { label: 'Total Invested', value: r.totalInvested.toLocaleString() },
          { label: 'Estimated Gains', value: r.estimatedGains.toLocaleString() }
        ]
      };
    }
  },
  'hourly-rate-value-calculator': {
    actionLabel: 'Calculate True Wage',
    disclaimer: FIN_DISCLAIMER,
    fields: [
      { name: 'weeklyTakeHomePay', label: 'Weekly Take-Home Pay', defaultValue: 1200, min: 0 },
      { name: 'weeklyWorkHours', label: 'Weekly Paid Work Hours', defaultValue: 40, min: 1 },
      { name: 'weeklyCommuteHours', label: 'Weekly Commute & Prep Hours', defaultValue: 6, min: 0 },
      { name: 'weeklyWorkExpenses', label: 'Weekly Commute/Lunch Expenses', defaultValue: 60, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcTrueHourlyWage(v);
      return {
        stats: [
          { label: 'Nominal Hourly Rate', value: `${r.nominalHourly}/hr` },
          { label: 'True Hourly Rate', value: `${r.trueHourly}/hr` },
          { label: 'Total Weekly Hours', value: `${r.totalHours} hrs` }
        ]
      };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
