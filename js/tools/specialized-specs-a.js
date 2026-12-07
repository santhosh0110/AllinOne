import * as re from '../logic/specialized/real-estate-property.js';
import * as lg from '../logic/specialized/legal-compliance.js';
import * as ec from '../logic/specialized/ecommerce-operations.js';
import * as sc from '../logic/specialized/science-engineering.js';
import * as hr from '../logic/specialized/hr-recruiting.js';

export const SPECS_PART_A = {
  // Real Estate & Property (12)
  'cap-rate-noi-calculator': {
    actionLabel: 'Calculate Cap Rate',
    fields: [
      { name: 'propertyPrice', label: 'Property Price', defaultValue: 450000, min: 1 },
      { name: 'annualGrossRent', label: 'Annual Gross Rent', defaultValue: 42000, min: 0 },
      { name: 'vacancyPct', label: 'Vacancy Rate (%)', defaultValue: 5, min: 0, max: 100 },
      { name: 'annualOperatingExpenses', label: 'Annual Operating Expenses', defaultValue: 9600, min: 0 }
    ],
    run: (v) => {
      const r = re.calcCapRateNoi(v);
      return { stats: [{ label: 'Effective Gross Income', value: r.effectiveGrossIncome }, { label: 'Net Operating Income', value: r.noi }, { label: 'Cap Rate', value: `${r.capRatePct}%` }, { label: 'Gross Rent Multiplier', value: `${r.grm}x` }] };
    }
  },
  'property-stamp-duty-calculator': {
    actionLabel: 'Calculate Registration Costs',
    fields: [
      { name: 'propertyValue', label: 'Property Valuation', defaultValue: 5000000, min: 1 },
      { name: 'stampDutyPct', label: 'Stamp Duty (%)', defaultValue: 6, min: 0, max: 35 },
      { name: 'registrationPct', label: 'Registration Fee (%)', defaultValue: 1, min: 0, max: 15 },
      { name: 'legalFees', label: 'Legal & Documentation Fee', defaultValue: 15000, min: 0 }
    ],
    run: (v) => {
      const r = re.calcStampDutyRegistration(v);
      return { stats: [{ label: 'Stamp Duty', value: r.stampDuty }, { label: 'Registration Fee', value: r.registrationFee }, { label: 'Total Transfer Cost', value: r.totalTransferCost }, { label: 'Total Purchase Outlay', value: r.totalPurchaseOutlay }] };
    }
  },
  'cash-on-cash-yield-calculator': {
    actionLabel: 'Calculate Cash-on-Cash Return',
    fields: [
      { name: 'downPayment', label: 'Down Payment', defaultValue: 80000, min: 0 },
      { name: 'closingCosts', label: 'Closing Costs', defaultValue: 6500, min: 0 },
      { name: 'rehabBudget', label: 'Initial Rehab Budget', defaultValue: 5000, min: 0 },
      { name: 'annualPreTaxCashFlow', label: 'Annual Pre-Tax Cash Flow', defaultValue: 7400 }
    ],
    run: (v) => {
      const r = re.calcCashOnCashYield(v);
      return { stats: [{ label: 'Total Cash Invested', value: r.totalCashInvested }, { label: 'Cash-on-Cash Return', value: `${r.cashOnCashPct}%` }, { label: 'Simple Cash Payback', value: r.paybackYears }] };
    }
  },
  'dscr-lending-ratio-calculator': {
    actionLabel: 'Compute DSCR',
    fields: [
      { name: 'annualNoi', label: 'Annual Net Operating Income (NOI)', defaultValue: 36000 },
      { name: 'annualDebtService', label: 'Annual Debt Service (P&I)', defaultValue: 26400, min: 0.01 }
    ],
    run: (v) => {
      const r = re.calcDscrRatio(v);
      return { stats: [{ label: 'DSCR Ratio', value: `${r.dscr}x` }, { label: 'Monthly Cash Cushion', value: r.monthlyCushion }, { label: 'Lender Status', value: r.underwritingStatus }] };
    }
  },
  'mortgage-closing-costs-estimator': {
    actionLabel: 'Estimate Closing Costs',
    fields: [
      { name: 'homePrice', label: 'Purchase Price', defaultValue: 400000, min: 1 },
      { name: 'loanAmount', label: 'Loan Amount', defaultValue: 320000, min: 0 },
      { name: 'originationPct', label: 'Lender Origination (%)', defaultValue: 1, min: 0, max: 10 },
      { name: 'titleAppraisalFees', label: 'Title, Appraisal & Recording', defaultValue: 2400, min: 0 },
      { name: 'prepaidEscrowMonths', label: 'Prepaid Escrow (Months)', defaultValue: 3, min: 0, max: 24 },
      { name: 'monthlyTaxIns', label: 'Monthly Property Tax & Ins.', defaultValue: 480, min: 0 }
    ],
    run: (v) => {
      const r = re.calcClosingCosts(v);
      return { stats: [{ label: 'Lender Fee', value: r.lenderFee }, { label: 'Escrow Prepaid', value: r.escrowPrepaid }, { label: 'Total Closing Costs', value: `${r.totalClosing} (${r.pctOfPrice}%)` }, { label: 'Total Cash to Close', value: r.cashNeededWithDown }] };
    }
  },
  'home-equity-appreciation-projector': {
    actionLabel: 'Project Equity',
    fields: [
      { name: 'currentHomeValue', label: 'Current Home Value', defaultValue: 420000, min: 1 },
      { name: 'currentLoanBalance', label: 'Current Loan Balance', defaultValue: 310000, min: 0 },
      { name: 'annualAppreciationPct', label: 'Annual Appreciation (%)', defaultValue: 4, min: -25, max: 50 },
      { name: 'annualPrincipalPaydown', label: 'Annual Principal Paydown', defaultValue: 5400, min: 0 },
      { name: 'years', label: 'Years Forward', defaultValue: 5, min: 1, max: 50 }
    ],
    run: (v) => {
      const r = re.projectPropertyEquity(v);
      return { stats: [{ label: 'Starting Equity', value: r.startingEquity }, { label: 'Projected Value', value: r.futureValue }, { label: 'Future Net Equity', value: r.futureEquity }, { label: 'Total Equity Gain', value: r.equityGain }] };
    }
  },
  'refinance-break-even-calculator': {
    actionLabel: 'Calculate Break-Even',
    fields: [
      { name: 'currentMonthlyPayment', label: 'Current Monthly Payment', defaultValue: 2450, min: 1 },
      { name: 'newMonthlyPayment', label: 'New Monthly Payment', defaultValue: 2140, min: 0 },
      { name: 'refinanceClosingCosts', label: 'Refinance Closing Costs', defaultValue: 4200, min: 0 }
    ],
    run: (v) => {
      const r = re.calcRefinanceBreakEven(v);
      return { stats: [{ label: 'Monthly Savings', value: r.monthlySavings }, { label: 'Break-Even Horizon', value: r.breakEvenMonths }, { label: '3-Year Net Benefit', value: r.threeYearNetBenefit }] };
    }
  },
  'mortgage-points-buydown-calculator': {
    actionLabel: 'Evaluate Points',
    fields: [
      { name: 'loanAmount', label: 'Loan Amount', defaultValue: 350000, min: 1 },
      { name: 'pointsCount', label: 'Points Purchased', defaultValue: 1, min: 0.1, max: 10 },
      { name: 'baseRatePct', label: 'Par Interest Rate (%)', defaultValue: 6.75, min: 0.1, max: 30 },
      { name: 'boughtRatePct', label: 'Bought-Down Rate (%)', defaultValue: 6.5, min: 0.01, max: 30 },
      { name: 'termYears', label: 'Term (Years)', defaultValue: 30, min: 1, max: 50 }
    ],
    run: (v) => {
      const r = re.calcMortgagePointsBuydown(v);
      return { stats: [{ label: 'Upfront Point Cost', value: r.pointCost }, { label: 'Monthly Payment Saved', value: r.monthlySavings }, { label: 'Break-Even Time', value: r.breakEvenMonths }, { label: 'Full-Term Net Gain', value: r.lifetimeSavingsNet }] };
    }
  },
  'hoa-special-assessment-splitter': {
    actionLabel: 'Split Assessment',
    fields: [
      { name: 'totalAssessment', label: 'Total HOA Assessment', defaultValue: 120000, min: 1 },
      { name: 'unitCount', label: 'Total Condo Units', defaultValue: 24, min: 1 },
      { name: 'ownershipSharePct', label: 'Unit Ownership Share (%)', defaultValue: 4.5, min: 0.01, max: 100 },
      { name: 'splitMethod', label: 'Allocation Basis', type: 'select', defaultValue: 'equal', options: [{ value: 'equal', label: 'Equal Per Unit' }, { value: 'ownership_pct', label: 'By Ownership % Share' }] }
    ],
    run: (v) => {
      const r = re.splitHoaAssessment(v);
      return { stats: [{ label: 'Unit Total Assessment', value: r.unitShareAmount }, { label: '12-Mo Payment Plan', value: r.monthly12MoInstallment }, { label: 'Method', value: r.methodLabel }] };
    }
  },
  'price-per-sqft-comparator': {
    actionLabel: 'Compare Listings',
    fields: [
      { name: 'priceA', label: 'Property A Price', defaultValue: 485000, min: 1 },
      { name: 'areaSqFtA', label: 'Property A Sq Ft', defaultValue: 1850, min: 1 },
      { name: 'priceB', label: 'Property B Price', defaultValue: 530000, min: 1 },
      { name: 'areaSqFtB', label: 'Property B Sq Ft', defaultValue: 2150, min: 1 }
    ],
    run: (v) => {
      const r = re.comparePricePerSqFt(v);
      return { stats: [{ label: 'Property A / Sq Ft', value: r.pricePerSqFtA }, { label: 'Property B / Sq Ft', value: r.pricePerSqFtB }, { label: 'Better Value', value: `${r.betterValue} (${r.spreadPct}% diff)` }] };
    }
  },
  'security-deposit-interest-calculator': {
    actionLabel: 'Calculate Deposit Refund',
    fields: [
      { name: 'depositAmount', label: 'Security Deposit Held', defaultValue: 2400, min: 0 },
      { name: 'annualInterestPct', label: 'Statutory Interest Rate (%)', defaultValue: 2.5, min: 0, max: 25 },
      { name: 'monthsHeld', label: 'Months Held', defaultValue: 24, min: 0 },
      { name: 'deductions', label: 'Verified Deductions', defaultValue: 0, min: 0 }
    ],
    run: (v) => {
      const r = re.calcSecurityDepositInterest(v);
      return { stats: [{ label: 'Accrued Interest', value: r.interestEarned }, { label: 'Gross Balance', value: r.grossBalance }, { label: 'Net Refund Due', value: r.netRefund }] };
    }
  },
  'prorated-rent-calculator': {
    actionLabel: 'Compute Prorated Rent',
    fields: [
      { name: 'monthlyRent', label: 'Monthly Base Rent', defaultValue: 2100, min: 0 },
      { name: 'daysInMonth', label: 'Days in Billing Month', defaultValue: 30, min: 28, max: 31 },
      { name: 'occupiedDays', label: 'Occupied Days', defaultValue: 18, min: 1, max: 31 }
    ],
    run: (v) => {
      const r = re.calcProratedRent(v);
      return { stats: [{ label: 'Daily Rent Rate', value: r.dailyRate }, { label: 'Prorated Rent Due', value: r.proratedDue }, { label: 'Unoccupied Difference', value: r.unoccupiedCredit }] };
    }
  },

  // Legal & Compliance (10)
  'statutory-notice-deadline-calculator': {
    actionLabel: 'Compute Notice Deadline',
    fields: [
      { name: 'serviceDate', label: 'Notice Service Date (YYYY-MM-DD)', type: 'text', defaultValue: '2026-12-01' },
      { name: 'noticeDays', label: 'Notice Period (Days)', defaultValue: 30, min: 1 },
      { name: 'dayType', label: 'Counting Rule', type: 'select', defaultValue: 'calendar', options: [{ value: 'calendar', label: 'Calendar Days' }, { value: 'business', label: 'Business Days (Mon–Fri)' }] }
    ],
    run: (v) => {
      const r = lg.calcStatutoryNoticeDeadline(v);
      return { stats: [{ label: 'Expiration Date', value: r.deadlineDate }, { label: 'Day of Week', value: r.weekday }, { label: 'Basis', value: r.countingBasis }] };
    }
  },
  'contract-renewal-opt-out-planner': {
    actionLabel: 'Find Opt-Out Cutoff',
    fields: [
      { name: 'contractEndDate', label: 'Contract End Date (YYYY-MM-DD)', type: 'text', defaultValue: '2027-06-30' },
      { name: 'requiredNoticeDays', label: 'Required Opt-Out Notice (Days)', defaultValue: 60, min: 1 },
      { name: 'bufferDays', label: 'Internal Alert Buffer (Days)', defaultValue: 7, min: 0 }
    ],
    run: (v) => {
      const r = lg.calcContractRenewalOptOut(v);
      return { stats: [{ label: 'Final Opt-Out Cutoff', value: r.lastOptOutDate }, { label: 'Internal Alert Date', value: r.internalAlertDate }, { label: 'Term Expiration', value: r.contractEndDate }] };
    }
  },
  'nda-retention-expiry-calculator': {
    actionLabel: 'Compute NDA Expiry',
    fields: [
      { name: 'effectiveDate', label: 'Effective Date (YYYY-MM-DD)', type: 'text', defaultValue: '2026-12-01' },
      { name: 'termYears', label: 'Agreement Term (Years)', defaultValue: 3, min: 0 },
      { name: 'survivalYears', label: 'Post-Term Confidentiality (Years)', defaultValue: 5, min: 0 }
    ],
    run: (v) => {
      const r = lg.calcNdaRetentionExpiry(v);
      return { stats: [{ label: 'Agreement End Date', value: r.agreementEndDate }, { label: 'Confidentiality Expiry', value: r.obligationExpiryDate }, { label: 'Total Protected Span', value: `${r.totalYearsProtected} yrs` }] };
    }
  },
  'statute-limitations-date-calculator': {
    actionLabel: 'Estimate Filing Cutoff',
    fields: [
      { name: 'incidentDate', label: 'Incident / Breach Date (YYYY-MM-DD)', type: 'text', defaultValue: '2026-01-15' },
      { name: 'limitationYears', label: 'Statutory Limit (Years)', defaultValue: 4, min: 1 },
      { name: 'tollingDays', label: 'Tolling Adjustment (Days)', defaultValue: 0, min: 0 }
    ],
    run: (v) => {
      const r = lg.calcStatuteLimitationsDate(v);
      return { stats: [{ label: 'Base Cutoff Date', value: r.baseExpirationDate }, { label: 'Adjusted Cutoff', value: r.adjustedFilingCutoff }, { label: 'Tolling Added', value: `${r.tollingAddedDays} days` }] };
    }
  },
  'statutory-late-interest-calculator': {
    actionLabel: 'Calculate Statutory Interest',
    fields: [
      { name: 'principalOverdue', label: 'Overdue Principal', defaultValue: 15000, min: 0.01 },
      { name: 'annualInterestPct', label: 'Annual Rate (%)', defaultValue: 12, min: 0, max: 100 },
      { name: 'daysPastDue', label: 'Days Past Due', defaultValue: 45, min: 0 },
      { name: 'compounding', label: 'Method', type: 'select', defaultValue: 'simple', options: [{ value: 'simple', label: 'Simple Daily' }, { value: 'daily_compound', label: 'Daily Compounded' }] }
    ],
    run: (v) => {
      const r = lg.calcStatutoryLateInterest(v);
      return { stats: [{ label: 'Accrued Interest', value: r.accruedInterest }, { label: 'Total Settlement Due', value: r.totalSettlementDue }, { label: 'Daily Accrual Rate', value: r.dailyAccrual }] };
    }
  },
  'gdpr-breach-72h-timer': {
    actionLabel: 'Calculate Breach Deadlines',
    fields: [
      { name: 'discoveryIso', label: 'Discovery Time UTC (YYYY-MM-DDTHH:MM)', type: 'text', defaultValue: '2026-12-07T09:00', mono: true },
      { name: 'targetHours', label: 'Reporting Window (Hours)', defaultValue: 72, min: 1 }
    ],
    run: (v) => {
      const r = lg.calcGdprBreachDeadline(v);
      return { stats: [{ label: 'Supervisory Filing Cutoff', value: r.supervisoryDeadlineUtc }, { label: 'Internal DPO Triage', value: r.internalDpoEscalationUtc }] };
    }
  },
  'ip-term-duration-estimator': {
    actionLabel: 'Estimate Protection Term',
    fields: [
      { name: 'filingOrCreationYear', label: 'Filing / Publication Year', defaultValue: 2026, min: 1900, max: 2100 },
      { name: 'ipType', label: 'IP Category', type: 'select', defaultValue: 'trademark', options: [{ value: 'trademark', label: 'Registered Trademark' }, { value: 'patent_utility', label: 'Utility Patent' }, { value: 'copyright_corporate', label: 'Work-for-Hire Copyright' }] }
    ],
    run: (v) => {
      const r = lg.calcIpTermEstimator(v);
      return { stats: [{ label: 'Next Renewal / Expiry Year', value: r.renewalOrExpiryYear }, { label: 'Category', value: r.category }, { label: 'Rule Summary', value: r.durationLabel }] };
    }
  },
  'liquidated-damages-cap-calculator': {
    actionLabel: 'Calculate Damages & Cap',
    fields: [
      { name: 'contractValue', label: 'Total Contract Value', defaultValue: 100000, min: 1 },
      { name: 'dailyDelayRatePct', label: 'Daily Penalty (%)', defaultValue: 0.5, min: 0, max: 10 },
      { name: 'delayDays', label: 'Days Delayed', defaultValue: 14, min: 0 },
      { name: 'liabilityCapPct', label: 'Maximum Penalty Cap (%)', defaultValue: 10, min: 0, max: 100 }
    ],
    run: (v) => {
      const r = lg.calcLiquidatedDamages(v);
      return { stats: [{ label: 'Uncapped Total', value: r.uncappedDamages }, { label: 'Contractual Cap', value: r.contractCapAmount }, { label: 'Enforceable Damages', value: r.enforceableDamages }, { label: 'Cap Hit', value: r.capTriggered }] };
    }
  },
  'severance-notice-pay-calculator': {
    actionLabel: 'Calculate Severance Package',
    fields: [
      { name: 'weeklySalary', label: 'Gross Weekly Pay', defaultValue: 1800, min: 1 },
      { name: 'yearsOfService', label: 'Completed Years', defaultValue: 4, min: 0 },
      { name: 'weeksPerYear', label: 'Severance Weeks / Year', defaultValue: 2, min: 0 },
      { name: 'unusedPtoDays', label: 'Unused PTO Days', defaultValue: 6, min: 0 },
      { name: 'medicalMonths', label: 'Benefits Continuation (Mos)', defaultValue: 2, min: 0 },
      { name: 'monthlyCobra', label: 'Monthly Benefits Value', defaultValue: 450, min: 0 }
    ],
    run: (v) => {
      const r = lg.calcSeverancePackage(v);
      return { stats: [{ label: 'Base Severance', value: r.baseSeverance }, { label: 'PTO Payout', value: r.ptoPayout }, { label: 'Benefits Value', value: r.benefitsValue }, { label: 'Total Package', value: r.totalPackageValue }] };
    }
  },
  'arbitration-filing-fee-estimator': {
    actionLabel: 'Estimate Arbitration Fee',
    fields: [
      { name: 'claimAmount', label: 'Claim Dispute Amount', defaultValue: 250000, min: 1 },
      { name: 'tierRatePct', label: 'Scale Fee (%)', defaultValue: 1.5, min: 0.05 },
      { name: 'adminFee', label: 'Administrative Fee', defaultValue: 950, min: 0 },
      { name: 'splitParties', label: 'Parties Splitting Costs', defaultValue: 2, min: 1, max: 20 }
    ],
    run: (v) => {
      const r = lg.calcArbitrationFeeShare(v);
      return { stats: [{ label: 'Total Arbitration Fee', value: r.totalArbitrationFee }, { label: 'Per-Party Allocation', value: r.perPartyShare }, { label: '% of Claim', value: `${r.feePctOfClaim}%` }] };
    }
  },

  // E-Commerce Operations (12)
  'marketplace-net-payout-calculator': {
    actionLabel: 'Compute Net Payout',
    fields: [
      { name: 'sellingPrice', label: 'Item Selling Price', defaultValue: 49.99, min: 0.01 },
      { name: 'referralFeePct', label: 'Marketplace Referral (%)', defaultValue: 15, min: 0, max: 60 },
      { name: 'paymentProcessingPct', label: 'Payment Processing (%)', defaultValue: 2.9, min: 0, max: 20 },
      { name: 'fixedFee', label: 'Fixed Fee', defaultValue: 0.3, min: 0 },
      { name: 'unitCogs', label: 'Unit COGS', defaultValue: 14, min: 0 },
      { name: 'shippingPaid', label: 'Seller Shipping Cost', defaultValue: 4.5, min: 0 }
    ],
    run: (v) => {
      const r = ec.calcMarketplacePayout(v);
      return { stats: [{ label: 'Marketplace Fees', value: r.marketplaceFees }, { label: 'Net Payout', value: r.netPayout }, { label: 'Net Profit / Unit', value: r.netProfit }, { label: 'Net Margin', value: `${r.netMarginPct}%` }] };
    }
  },
  'fba-fulfillment-margin-calculator': {
    actionLabel: 'Calculate FBA Margin',
    fields: [
      { name: 'itemPrice', label: 'Listing Price', defaultValue: 34.99, min: 0.01 },
      { name: 'referralPct', label: 'Referral Fee (%)', defaultValue: 15, min: 0, max: 50 },
      { name: 'fbaPickPackFee', label: 'FBA Pick & Pack Fee', defaultValue: 3.22, min: 0 },
      { name: 'monthlyStoragePerUnit', label: 'Monthly Storage / Unit', defaultValue: 0.45, min: 0 },
      { name: 'landedCost', label: 'Landed Product COGS', defaultValue: 9.5, min: 0 }
    ],
    run: (v) => {
      const r = ec.calcFbaUnitMargin(v);
      return { stats: [{ label: 'Total FBA Fees', value: r.totalAmazonFees }, { label: 'Net Profit / Unit', value: r.netProfit }, { label: 'ROI on COGS', value: `${r.roiPct}%` }, { label: 'Net Margin', value: `${r.marginPct}%` }] };
    }
  },
  'product-bundle-pricing-optimizer': {
    actionLabel: 'Optimize Bundle Price',
    fields: [
      { name: 'singlePriceTotal', label: 'Combined Single Price', defaultValue: 120, min: 0.01 },
      { name: 'singleCogsTotal', label: 'Combined COGS', defaultValue: 42, min: 0 },
      { name: 'bundleDiscountPct', label: 'Bundle Discount (%)', defaultValue: 15, min: 0, max: 90 },
      { name: 'savedShippingCost', label: 'Saved Shipping / Box', defaultValue: 3.5, min: 0 }
    ],
    run: (v) => {
      const r = ec.calcBundlePricing(v);
      return { stats: [{ label: 'Bundle Price', value: r.bundlePrice }, { label: 'Buyer Savings', value: r.customerSavings }, { label: 'Net Bundle Profit', value: r.netBundleProfit }, { label: 'Bundle Margin', value: `${r.bundleMarginPct}%` }] };
    }
  },
  'ecommerce-return-rate-impact-calculator': {
    actionLabel: 'Analyze Return Impact',
    fields: [
      { name: 'grossOrders', label: 'Monthly Orders', defaultValue: 1000, min: 1 },
      { name: 'aov', label: 'Average Order Value', defaultValue: 65, min: 0.01 },
      { name: 'grossMarginPct', label: 'Pre-Return Margin (%)', defaultValue: 45, min: 0, max: 100 },
      { name: 'returnRatePct', label: 'Return Rate (%)', defaultValue: 12, min: 0, max: 100 },
      { name: 'restockingRecoveryPct', label: 'Resale Recovery (%)', defaultValue: 60, min: 0, max: 100 },
      { name: 'reverseShippingPerReturn', label: 'Reverse Freight / Return', defaultValue: 8, min: 0 }
    ],
    run: (v) => {
      const r = ec.calcReturnRateImpact(v);
      return { stats: [{ label: 'Returned Orders', value: r.returnedOrders }, { label: 'Total Return Drag', value: r.totalReturnDrag }, { label: 'Adjusted Gross Profit', value: r.netAdjustedProfit }, { label: 'Effective Margin', value: `${r.effectiveMarginPct}%` }] };
    }
  },
  'free-shipping-threshold-calculator': {
    actionLabel: 'Optimize Cart Threshold',
    fields: [
      { name: 'currentAov', label: 'Current Store AOV', defaultValue: 42, min: 1 },
      { name: 'grossMarginPct', label: 'Gross Margin (%)', defaultValue: 50, min: 1, max: 100 },
      { name: 'avgShippingCost', label: 'Avg Parcel Shipping Cost', defaultValue: 7.5, min: 0 },
      { name: 'targetSubsidyCapPct', label: 'Max Shipping % of Order', defaultValue: 12, min: 1, max: 100 }
    ],
    run: (v) => {
      const r = ec.calcFreeShippingThreshold(v);
      return { stats: [{ label: 'Recommended Threshold', value: r.recommendedThreshold }, { label: 'Required Basket Lift', value: `+${r.requiredBasketLift}` }, { label: 'Margin After Free Ship', value: `${r.netMarginAfterFreeShippingPct}%` }] };
    }
  },
  'abandoned-cart-recovery-roi-calculator': {
    actionLabel: 'Calculate Recovery ROI',
    fields: [
      { name: 'abandonedCartsMonth', label: 'Abandoned Carts / Month', defaultValue: 800, min: 1 },
      { name: 'avgCartValue', label: 'Average Cart Value', defaultValue: 70, min: 1 },
      { name: 'recoveryRatePct', label: 'Recovery Rate (%)', defaultValue: 8, min: 0, max: 100 },
      { name: 'discountOfferedPct', label: 'Win-Back Discount (%)', defaultValue: 10, min: 0, max: 90 },
      { name: 'softwareMonthlyCost', label: 'Email/SMS App Monthly Cost', defaultValue: 79, min: 0 }
    ],
    run: (v) => {
      const r = ec.calcCartRecoveryRoi(v);
      return { stats: [{ label: 'Recovered Orders', value: r.recoveredOrders }, { label: 'Net Recovered Revenue', value: r.netRecoveredRevenue }, { label: 'Monthly ROI Multiple', value: r.roiMultiple }] };
    }
  },
  'break-even-roas-calculator': {
    actionLabel: 'Calculate Break-Even ROAS',
    fields: [
      { name: 'grossMarginPct', label: 'Gross Product Margin (%)', defaultValue: 45, min: 1, max: 100 },
      { name: 'paymentFeePct', label: 'Payment / Platform Fee (%)', defaultValue: 3, min: 0, max: 30 }
    ],
    run: (v) => {
      const r = ec.calcBreakEvenRoas(v);
      return { stats: [{ label: 'Contribution Margin', value: `${r.netMarginBeforeAdsPct}%` }, { label: 'Break-Even ROAS', value: `${r.breakEvenRoas}x` }, { label: 'Max Ad Spend % Revenue', value: `${r.maxCpaPctOfPrice}%` }] };
    }
  },
  'eoq-economic-order-calculator': {
    actionLabel: 'Solve EOQ',
    fields: [
      { name: 'annualDemandUnits', label: 'Annual Unit Demand', defaultValue: 6000, min: 1 },
      { name: 'orderingCost', label: 'Cost Per Purchase Order', defaultValue: 75, min: 0.01 },
      { name: 'annualHoldingCostPerUnit', label: 'Annual Storage Cost / Unit', defaultValue: 3.5, min: 0.01 }
    ],
    run: (v) => {
      const r = ec.calcEoqOrderQuantity(v);
      return { stats: [{ label: 'Optimal Order Size (EOQ)', value: `${r.eoqUnits} units` }, { label: 'PO Cadence / Year', value: r.ordersPerYear }, { label: 'Days Between POs', value: `${r.daysBetweenOrders} days` }] };
    }
  },
  'aov-lift-revenue-simulator': {
    actionLabel: 'Simulate AOV Impact',
    fields: [
      { name: 'monthlySessions', label: 'Monthly Store Sessions', defaultValue: 40000, min: 1 },
      { name: 'conversionPct', label: 'Conversion Rate (%)', defaultValue: 2.4, min: 0.01, max: 100 },
      { name: 'currentAov', label: 'Current AOV', defaultValue: 58, min: 0.01 },
      { name: 'newAov', label: 'Target AOV', defaultValue: 68, min: 0.01 },
      { name: 'grossMarginPct', label: 'Gross Margin (%)', defaultValue: 48, min: 0, max: 100 }
    ],
    run: (v) => {
      const r = ec.simulateAovLift(v);
      return { stats: [{ label: 'Monthly Orders', value: r.monthlyOrders }, { label: 'Added Monthly Revenue', value: r.addedMonthlyRevenue }, { label: 'Added Annual Gross Profit', value: r.addedAnnualGrossProfit }] };
    }
  },
  'landed-unit-cogs-calculator': {
    actionLabel: 'Compute Landed COGS',
    fields: [
      { name: 'factoryUnitCost', label: 'Factory Unit Price', defaultValue: 6.5, min: 0.01 },
      { name: 'orderUnits', label: 'Order Quantity', defaultValue: 500, min: 1 },
      { name: 'totalFreight', label: 'Total Freight Bill', defaultValue: 950, min: 0 },
      { name: 'dutyPct', label: 'Customs Duty (%)', defaultValue: 8, min: 0, max: 100 },
      { name: 'packagingPerUnit', label: 'Prep & Packaging / Unit', defaultValue: 0.45, min: 0 }
    ],
    run: (v) => {
      const r = ec.calcLandedUnitCogs(v);
      return { stats: [{ label: 'Freight / Unit', value: r.freightPerUnit }, { label: 'Duty / Unit', value: r.dutyPerUnit }, { label: 'Landed COGS / Unit', value: r.landedUnitCost }, { label: 'Total PO Investment', value: r.totalPoInvestment }] };
    }
  },
  'promotional-discount-floor-calculator': {
    actionLabel: 'Find Safe Discount Limit',
    fields: [
      { name: 'unitPrice', label: 'Regular Retail Price', defaultValue: 80, min: 0.01 },
      { name: 'landedCost', label: 'Landed Unit COGS', defaultValue: 32, min: 0 },
      { name: 'feePct', label: 'Selling & Payment Fees (%)', defaultValue: 10, min: 0, max: 80 },
      { name: 'minProfitPerUnit', label: 'Minimum Profit / Unit', defaultValue: 12, min: 0 }
    ],
    run: (v) => {
      const r = ec.calcPromoDiscountFloor(v);
      return { stats: [{ label: 'Minimum Safe Price', value: r.floorSellingPrice }, { label: 'Max Discount %', value: `${r.maxSafeDiscountPct}%` }, { label: 'Status', value: r.status }] };
    }
  },
  'inventory-turnover-dio-calculator': {
    actionLabel: 'Calculate Turnover',
    fields: [
      { name: 'annualCogs', label: 'Annual Cost of Goods Sold', defaultValue: 240000, min: 0 },
      { name: 'avgInventoryValue', label: 'Average Inventory Value', defaultValue: 40000, min: 0.01 }
    ],
    run: (v) => {
      const r = ec.calcInventoryTurnover(v);
      return { stats: [{ label: 'Annual Turns', value: `${r.turnoverRatio}x` }, { label: 'Days Inventory Outstanding', value: r.daysInventoryOutstanding }] };
    }
  },

  // Science & Engineering (12)
  'ohms-law-power-calculator': {
    actionLabel: 'Solve V / I / R / W',
    fields: [
      { name: 'voltage', label: 'Voltage (Volts)', defaultValue: 12, min: 0 },
      { name: 'resistanceOhms', label: 'Resistance (Ohms Ω)', defaultValue: 240, min: 0.0001 }
    ],
    run: (v) => {
      const r = sc.solveOhmsLaw(v);
      return { stats: [{ label: 'Current (A)', value: `${r.currentAmps} A` }, { label: 'Current (mA)', value: `${r.currentMilliAmps} mA` }, { label: 'Power (Watts)', value: `${r.powerWatts} W` }] };
    }
  },
  'resistor-series-parallel-calculator': {
    actionLabel: 'Compute Equivalent Ω',
    fields: [
      { name: 'r1', label: 'Resistor R1 (Ω)', defaultValue: 100, min: 0.001 },
      { name: 'r2', label: 'Resistor R2 (Ω)', defaultValue: 220, min: 0.001 },
      { name: 'r3', label: 'Resistor R3 (Ω, 0 to omit)', defaultValue: 330, min: 0 }
    ],
    run: (v) => {
      const r = sc.calcResistorNetwork(v);
      return { stats: [{ label: 'Series Total (Ω)', value: `${r.seriesOhms} Ω` }, { label: 'Parallel Equivalent (Ω)', value: `${r.parallelOhms} Ω` }, { label: 'Ratio', value: `${r.ratioSeriesToParallel}x` }] };
    }
  },
  'molarity-dilution-calculator': {
    actionLabel: 'Solve C1V1 = C2V2',
    fields: [
      { name: 'c1', label: 'Stock Molarity C1 (M)', defaultValue: 2, min: 0.0001 },
      { name: 'v1Ml', label: 'Stock Volume V1 (mL)', defaultValue: 25, min: 0.0001 },
      { name: 'c2', label: 'Target Molarity C2 (M)', defaultValue: 0.5, min: 0.0001 }
    ],
    run: (v) => {
      const r = sc.calcMolarityDilution(v);
      return { stats: [{ label: 'Final Volume V2', value: `${r.finalVolumeMl} mL` }, { label: 'Solvent to Add', value: `${r.solventToAddMl} mL` }, { label: 'Dilution Factor', value: `${r.dilutionFactor}x` }] };
    }
  },
  'ideal-gas-law-calculator': {
    actionLabel: 'Solve Pressure (PV = nRT)',
    fields: [
      { name: 'moles', label: 'Gas Moles (n)', defaultValue: 1, min: 0.0001 },
      { name: 'tempKelvin', label: 'Temperature (Kelvin)', defaultValue: 298.15, min: 0.01 },
      { name: 'volumeLiters', label: 'Volume (Liters)', defaultValue: 24.465, min: 0.0001 }
    ],
    run: (v) => {
      const r = sc.solveIdealGasLaw(v);
      return { stats: [{ label: 'Pressure (atm)', value: `${r.pressureAtm} atm` }, { label: 'Pressure (kPa)', value: `${r.pressureKpa} kPa` }, { label: 'Temperature', value: `${r.tempCelsius} °C` }] };
    }
  },
  'kinematics-motion-calculator': {
    actionLabel: 'Solve Kinematics',
    fields: [
      { name: 'initialVelocity', label: 'Initial Velocity u (m/s)', defaultValue: 0 },
      { name: 'acceleration', label: 'Acceleration a (m/s²)', defaultValue: 9.81 },
      { name: 'timeSeconds', label: 'Elapsed Time t (sec)', defaultValue: 3, min: 0 }
    ],
    run: (v) => {
      const r = sc.calcKinematicsMotion(v);
      return { stats: [{ label: 'Final Velocity v', value: `${r.finalVelocityMs} m/s` }, { label: 'Displacement s', value: `${r.displacementMeters} m` }, { label: 'Avg Velocity', value: `${r.avgVelocityMs} m/s` }] };
    }
  },
  'projectile-trajectory-calculator': {
    actionLabel: 'Compute Trajectory',
    fields: [
      { name: 'launchSpeedMs', label: 'Launch Speed (m/s)', defaultValue: 25, min: 0.01 },
      { name: 'angleDeg', label: 'Launch Angle (°)', defaultValue: 45, min: 0.1, max: 89.9 },
      { name: 'gravity', label: 'Gravity (m/s²)', defaultValue: 9.80665, min: 0.1 }
    ],
    run: (v) => {
      const r = sc.calcProjectileTrajectory(v);
      return { stats: [{ label: 'Horizontal Range', value: `${r.rangeMeters} m` }, { label: 'Max Apex Height', value: `${r.maxHeightMeters} m` }, { label: 'Total Flight Time', value: `${r.flightTimeSeconds} s` }] };
    }
  },
  'density-mass-volume-calculator': {
    actionLabel: 'Compute Density',
    fields: [
      { name: 'massGrams', label: 'Mass (grams)', defaultValue: 500, min: 0.0001 },
      { name: 'volumeCm3', label: 'Volume (cm³)', defaultValue: 64, min: 0.0001 }
    ],
    run: (v) => {
      const r = sc.calcDensityMassVolume(v);
      return { stats: [{ label: 'Density (g/cm³)', value: r.densityGCm3 }, { label: 'Density (kg/m³)', value: r.densityKgM3 }, { label: 'Buoyancy Check', value: r.waterBuoyancy }] };
    }
  },
  'kinetic-potential-energy-calculator': {
    actionLabel: 'Compute Joules',
    fields: [
      { name: 'massKg', label: 'Mass (kg)', defaultValue: 10, min: 0 },
      { name: 'velocityMs', label: 'Velocity (m/s)', defaultValue: 8, min: 0 },
      { name: 'heightMeters', label: 'Elevation Height (m)', defaultValue: 5, min: 0 },
      { name: 'gravity', label: 'Gravity (m/s²)', defaultValue: 9.80665, min: 0 }
    ],
    run: (v) => {
      const r = sc.calcMechanicalEnergy(v);
      return { stats: [{ label: 'Kinetic Energy', value: `${r.kineticJoules} J` }, { label: 'Potential Energy', value: `${r.potentialJoules} J` }, { label: 'Total Mechanical', value: `${r.totalMechanicalJoules} J` }] };
    }
  },
  'wavelength-photon-energy-calculator': {
    actionLabel: 'Convert Wavelength',
    fields: [{ name: 'wavelengthNm', label: 'Wavelength (nm)', defaultValue: 550, min: 0.001 }],
    run: (v) => {
      const r = sc.calcWavelengthPhoton(v);
      return { stats: [{ label: 'Frequency', value: `${r.frequencyThz} THz` }, { label: 'Photon Energy', value: `${r.photonEnergyEv} eV` }, { label: 'Band', value: r.spectrumBand }] };
    }
  },
  'ph-hydronium-ion-calculator': {
    actionLabel: 'Convert pH',
    fields: [{ name: 'ph', label: 'Solution pH (0–14)', defaultValue: 7.4, min: 0, max: 14 }],
    run: (v) => {
      const r = sc.calcPhHydronium(v);
      return { stats: [{ label: 'pOH', value: r.poh }, { label: '[H+] Molar', value: r.hPlusMolar }, { label: '[OH-] Molar', value: r.ohMinusMolar }, { label: 'Classification', value: r.nature }] };
    }
  },
  'pipe-reynolds-number-calculator': {
    actionLabel: 'Compute Reynolds Number',
    fields: [
      { name: 'densityKgM3', label: 'Fluid Density (kg/m³)', defaultValue: 998, min: 0.01 },
      { name: 'velocityMs', label: 'Flow Speed (m/s)', defaultValue: 1.8, min: 0 },
      { name: 'diameterMeters', label: 'Pipe Inner Diameter (m)', defaultValue: 0.05, min: 0.0001 },
      { name: 'viscosityPas', label: 'Dynamic Viscosity (Pa·s)', defaultValue: 0.001, min: 0.0000001 }
    ],
    run: (v) => {
      const r = sc.calcReynoldsNumber(v);
      return { stats: [{ label: 'Reynolds Number (Re)', value: r.reynoldsNumber.toLocaleString() }, { label: 'Flow Regime', value: r.flowRegime }] };
    }
  },
  'decibel-gain-ratio-calculator': {
    actionLabel: 'Convert Ratio to dB',
    fields: [
      { name: 'ratio', label: 'Linear Output/Input Ratio', defaultValue: 10, min: 0.000000001 },
      { name: 'quantityType', label: 'Quantity Type', type: 'select', defaultValue: 'power', options: [{ value: 'power', label: 'Power Ratio (10·log10)' }, { value: 'amplitude', label: 'Voltage / Field Ratio (20·log10)' }] }
    ],
    run: (v) => {
      const r = sc.calcDecibelGainRatio(v);
      return { stats: [{ label: 'Gain / Attenuation', value: `${r.decibelsDb} dB` }, { label: 'Formula', value: r.basis }] };
    }
  },

  // HR & Recruiting (10)
  'job-offer-total-comp-comparator': {
    actionLabel: 'Compare Offers',
    fields: [
      { name: 'baseA', label: 'Offer A Base Salary', defaultValue: 95000, min: 0 },
      { name: 'bonusPctA', label: 'Offer A Target Bonus (%)', defaultValue: 10, min: 0 },
      { name: 'equityYearA', label: 'Offer A Equity / Yr', defaultValue: 8000, min: 0 },
      { name: 'benefitsA', label: 'Offer A Benefits / Yr', defaultValue: 6000, min: 0 },
      { name: 'baseB', label: 'Offer B Base Salary', defaultValue: 102000, min: 0 },
      { name: 'bonusPctB', label: 'Offer B Target Bonus (%)', defaultValue: 5, min: 0 },
      { name: 'equityYearB', label: 'Offer B Equity / Yr', defaultValue: 4000, min: 0 },
      { name: 'benefitsB', label: 'Offer B Benefits / Yr', defaultValue: 5000, min: 0 }
    ],
    run: (v) => {
      const r = hr.compareJobOffers(v);
      return { stats: [{ label: 'Offer A Total Comp', value: r.totalCompA }, { label: 'Offer B Total Comp', value: r.totalCompB }, { label: 'Comparison', value: r.winner }] };
    }
  },
  'employee-attrition-rate-calculator': {
    actionLabel: 'Compute Attrition Rate',
    fields: [
      { name: 'startingHeadcount', label: 'Starting Headcount', defaultValue: 120, min: 1 },
      { name: 'endingHeadcount', label: 'Ending Headcount', defaultValue: 126, min: 0 },
      { name: 'annualSeparations', label: 'Total Separations', defaultValue: 18, min: 0 }
    ],
    run: (v) => {
      const r = hr.calcEmployeeAttrition(v);
      return { stats: [{ label: 'Average Headcount', value: r.avgHeadcount }, { label: 'Attrition Rate', value: `${r.attritionRatePct}%` }, { label: 'Retention Rate', value: `${r.retentionRatePct}%` }] };
    }
  },
  'cost-per-hire-calculator': {
    actionLabel: 'Calculate Cost Per Hire',
    fields: [
      { name: 'jobBoardSpend', label: 'Job Ads & Sourcing', defaultValue: 1800, min: 0 },
      { name: 'recruiterFees', label: 'Recruiter / Agency Fees', defaultValue: 4500, min: 0 },
      { name: 'interviewingHoursCost', label: 'Internal Interview Time Cost', defaultValue: 1200, min: 0 },
      { name: 'hiresMade', label: 'Completed Hires', defaultValue: 4, min: 1 }
    ],
    run: (v) => {
      const r = hr.calcCostPerHire(v);
      return { stats: [{ label: 'Total Recruiting Spend', value: r.totalRecruitingSpend }, { label: 'Cost Per Hire', value: r.costPerHire }] };
    }
  },
  'pto-leave-accrual-calculator': {
    actionLabel: 'Project PTO Balance',
    fields: [
      { name: 'annualEntitlementDays', label: 'Annual PTO Days', defaultValue: 20, min: 0 },
      { name: 'currentBalanceDays', label: 'Current Balance (Days)', defaultValue: 4.5, min: -30 },
      { name: 'monthsRemaining', label: 'Months Remaining', defaultValue: 6, min: 0 },
      { name: 'plannedLeaveDays', label: 'Scheduled Days Off', defaultValue: 3, min: 0 }
    ],
    run: (v) => {
      const r = hr.calcPtoAccrualBalance(v);
      return { stats: [{ label: 'Monthly Accrual', value: `${r.monthlyAccrualDays} days/mo` }, { label: 'Projected Balance', value: `${r.projectedYearEndBalance} days` }] };
    }
  },
  'recruiting-funnel-yield-calculator': {
    actionLabel: 'Analyze Funnel Yield',
    fields: [
      { name: 'applicants', label: 'Applicants', defaultValue: 250, min: 1 },
      { name: 'phoneScreens', label: 'Phone Screens', defaultValue: 40, min: 0 },
      { name: 'onsiteInterviews', label: 'Final Interviews', defaultValue: 12, min: 0 },
      { name: 'offersExtended', label: 'Offers Extended', defaultValue: 3, min: 0 },
      { name: 'hiresAccepted', label: 'Hires Accepted', defaultValue: 2, min: 0 }
    ],
    run: (v) => {
      const r = hr.calcRecruitingFunnelYield(v);
      return { stats: [{ label: 'Screen Pass Rate', value: `${r.screenRatePct}%` }, { label: 'Offer Acceptance', value: `${r.offerAcceptancePct}%` }, { label: 'Overall Conversion', value: `${r.overallHireConversionPct}%` }, { label: 'Applicants / Hire', value: r.applicantsPerHire }] };
    }
  },
  'notice-period-last-working-day-calculator': {
    actionLabel: 'Find Last Working Day',
    fields: [
      { name: 'resignationDate', label: 'Resignation Date (YYYY-MM-DD)', type: 'text', defaultValue: '2026-12-07' },
      { name: 'noticePeriodDays', label: 'Notice Period (Days)', defaultValue: 30, min: 1 }
    ],
    run: (v) => {
      const r = hr.calcNoticeLastWorkingDay(v);
      return { stats: [{ label: 'Last Working Day', value: r.lastWorkingDate }, { label: 'Day of Week', value: r.weekday }] };
    }
  },
  'overtime-shift-differential-calculator': {
    actionLabel: 'Compute Weekly Gross Pay',
    fields: [
      { name: 'baseHourlyRate', label: 'Base Hourly Rate', defaultValue: 28, min: 0.01 },
      { name: 'regularHours', label: 'Regular Hours', defaultValue: 40, min: 0 },
      { name: 'overtimeHours', label: 'Overtime Hours', defaultValue: 8, min: 0 },
      { name: 'overtimeMultiplier', label: 'OT Multiplier', defaultValue: 1.5, min: 1 },
      { name: 'nightDifferential', label: 'Shift Differential / Hr', defaultValue: 2.5, min: 0 }
    ],
    run: (v) => {
      const r = hr.calcShiftOvertimePay(v);
      return { stats: [{ label: 'Regular Pay', value: r.regularPay }, { label: 'Overtime Pay', value: r.overtimePay }, { label: 'Gross Weekly Pay', value: r.grossWeeklyPay }] };
    }
  },
  'employee-training-roi-calculator': {
    actionLabel: 'Calculate L&D ROI',
    fields: [
      { name: 'programCost', label: 'Total Program Budget', defaultValue: 15000, min: 1 },
      { name: 'participants', label: 'Employees Trained', defaultValue: 20, min: 1 },
      { name: 'annualBenefitPerEmployee', label: 'Annual Productivity Gain / Person', defaultValue: 1400, min: 0 }
    ],
    run: (v) => {
      const r = hr.calcTrainingRoi(v);
      return { stats: [{ label: 'Cost / Participant', value: r.costPerParticipant }, { label: 'Annual Value Gain', value: r.totalAnnualBenefit }, { label: 'Training ROI', value: `${r.roiPct}%` }] };
    }
  },
  'headcount-burn-rate-calculator': {
    actionLabel: 'Model Headcount Burn',
    fields: [
      { name: 'newHiresCount', label: 'Planned Hires', defaultValue: 3, min: 1 },
      { name: 'avgBaseSalary', label: 'Avg Annual Salary', defaultValue: 85000, min: 1 },
      { name: 'employerBurdenPct', label: 'Benefits & Payroll Taxes (%)', defaultValue: 22, min: 0, max: 100 }
    ],
    run: (v) => {
      const r = hr.calcHeadcountBurnRate(v);
      return { stats: [{ label: 'Fully Loaded / Hire', value: r.fullyLoadedPerHire }, { label: 'Added Monthly Burn', value: r.addedMonthlyBurn }, { label: 'Added Annual Run Rate', value: r.addedAnnualRunRate }] };
    }
  },
  'candidate-interview-scorecard-calculator': {
    actionLabel: 'Compute Candidate Score',
    fields: [
      { name: 'technicalScore', label: 'Technical Score (1–5)', defaultValue: 4, min: 1, max: 5 },
      { name: 'technicalWeight', label: 'Technical Weight (%)', defaultValue: 45, min: 0, max: 100 },
      { name: 'problemSolvingScore', label: 'Problem Solving (1–5)', defaultValue: 5, min: 1, max: 5 },
      { name: 'problemSolvingWeight', label: 'Problem Solving Weight (%)', defaultValue: 30, min: 0, max: 100 },
      { name: 'communicationScore', label: 'Communication (1–5)', defaultValue: 4, min: 1, max: 5 },
      { name: 'communicationWeight', label: 'Communication Weight (%)', defaultValue: 25, min: 0, max: 100 }
    ],
    run: (v) => {
      const r = hr.scoreCandidateRubric(v);
      return { stats: [{ label: 'Weighted Score', value: `${r.weightedScoreOutOf5} / 5.0` }, { label: 'Percentage', value: `${r.scorePercent}%` }, { label: 'Panel Guidance', value: r.recommendation }] };
    }
  }
};
