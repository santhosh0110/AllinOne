import * as lgx from '../logic/specialized/logistics-supply-chain.js';
import * as fl from '../logic/specialized/freelance-consulting.js';
import * as np from '../logic/specialized/nonprofit-community.js';
import * as hc from '../logic/specialized/hobbies-crafts.js';
import * as mc from '../logic/specialized/math-calculators.js';

export const SPECS_PART_B = {
  // Logistics & Supply Chain (10)
  'container-load-cbm-calculator': {
    actionLabel: 'Calculate Container Fill',
    fields: [
      { name: 'cartonLengthCm', label: 'Carton Length (cm)', defaultValue: 50, min: 1 },
      { name: 'cartonWidthCm', label: 'Carton Width (cm)', defaultValue: 40, min: 1 },
      { name: 'cartonHeightCm', label: 'Carton Height (cm)', defaultValue: 35, min: 1 },
      { name: 'cartonCount', label: 'Total Cartons', defaultValue: 260, min: 1 },
      { name: 'containerType', label: 'Container Size', type: 'select', defaultValue: '40gp', options: [{ value: '20gp', label: '20ft Standard (33.2 CBM)' }, { value: '40gp', label: '40ft Standard (67.7 CBM)' }, { value: '40hc', label: '40ft High Cube (76.3 CBM)' }] }
    ],
    run: (v) => {
      const r = lgx.calcContainerLoadCbm(v);
      return { stats: [{ label: 'Carton Volume', value: `${r.cartonCbm} m³` }, { label: 'Total Shipment CBM', value: `${r.totalShipmentCbm} m³` }, { label: 'Utilization', value: `${r.utilizationPct}%` }, { label: 'Containers Needed', value: r.containersNeeded }] };
    }
  },
  'pallet-tihi-stacking-calculator': {
    actionLabel: 'Optimize Pallet Ti-Hi',
    fields: [
      { name: 'palletLengthCm', label: 'Pallet Length (cm)', defaultValue: 120, min: 20 },
      { name: 'palletWidthCm', label: 'Pallet Width (cm)', defaultValue: 100, min: 20 },
      { name: 'boxLengthCm', label: 'Box Length (cm)', defaultValue: 40, min: 1 },
      { name: 'boxWidthCm', label: 'Box Width (cm)', defaultValue: 25, min: 1 },
      { name: 'boxHeightCm', label: 'Box Height (cm)', defaultValue: 25, min: 1 },
      { name: 'maxStackHeightCm', label: 'Max Cargo Stack Height (cm)', defaultValue: 150, min: 10 }
    ],
    run: (v) => {
      const r = lgx.calcPalletTiHi(v);
      return { stats: [{ label: 'Cases / Layer (Ti)', value: r.casesPerLayerTi }, { label: 'Layers High (Hi)', value: r.layersHighHi }, { label: 'Total Cases / Pallet', value: r.totalCasesPerPallet }, { label: 'Layout', value: r.footprintOrientation }] };
    }
  },
  'air-ocean-chargeable-weight-calculator': {
    actionLabel: 'Calculate Chargeable Weight',
    fields: [
      { name: 'totalVolumeCbm', label: 'Shipment Volume (CBM)', defaultValue: 2.4, min: 0.001 },
      { name: 'grossWeightKg', label: 'Actual Gross Weight (kg)', defaultValue: 310, min: 0.1 },
      { name: 'mode', label: 'Freight Mode', type: 'select', defaultValue: 'air', options: [{ value: 'air', label: 'Air Freight (167 kg/CBM)' }, { value: 'courier', label: 'Express Courier (200 kg/CBM)' }, { value: 'ocean', label: 'LCL Ocean (1000 kg/CBM)' }] }
    ],
    run: (v) => {
      const r = lgx.calcAirOceanChargeable(v);
      return { stats: [{ label: 'Volumetric Weight', value: `${r.volumetricWeightKg} kg` }, { label: 'Chargeable Weight', value: `${r.chargeableWeightKg} kg` }, { label: 'Billing Basis', value: r.billingBasis }] };
    }
  },
  'supply-chain-otif-calculator': {
    actionLabel: 'Compute OTIF Score',
    fields: [
      { name: 'totalShipments', label: 'Total Shipments', defaultValue: 450, min: 1 },
      { name: 'onTimeShipments', label: 'Delivered On Time', defaultValue: 428, min: 0 },
      { name: 'inFullShipments', label: 'Delivered In Full', defaultValue: 435, min: 0 }
    ],
    run: (v) => {
      const r = lgx.calcOtifPerformance(v);
      return { stats: [{ label: 'On-Time %', value: `${r.onTimePct}%` }, { label: 'In-Full %', value: `${r.inFullPct}%` }, { label: 'Combined OTIF KPI', value: `${r.otifScorePct}%` }] };
    }
  },
  'lead-time-safety-stock-calculator': {
    actionLabel: 'Compute Safety Stock',
    fields: [
      { name: 'avgDailyDemand', label: 'Avg Daily Demand (units)', defaultValue: 24, min: 0.1 },
      { name: 'maxDailyDemand', label: 'Peak Daily Demand (units)', defaultValue: 34, min: 0.1 },
      { name: 'avgLeadDays', label: 'Avg Lead Time (days)', defaultValue: 10, min: 0.1 },
      { name: 'maxLeadDays', label: 'Max Lead Time (days)', defaultValue: 15, min: 0.1 }
    ],
    run: (v) => {
      const r = lgx.calcLeadTimeSafetyBuffer(v);
      return { stats: [{ label: 'Safety Stock Buffer', value: `${r.safetyStockUnits} units` }, { label: 'Reorder Point', value: `${r.reorderPointUnits} units` }, { label: 'Avg Lead Demand', value: `${r.leadDemandUnits} units` }] };
    }
  },
  'sku-freight-weight-allocator': {
    actionLabel: 'Allocate SKU Freight',
    fields: [
      { name: 'totalFreightBill', label: 'Total Freight Bill', defaultValue: 1850, min: 0 },
      { name: 'skuWeightKg', label: 'SKU Group Weight (kg)', defaultValue: 180, min: 0.01 },
      { name: 'totalShipmentWeightKg', label: 'Total Shipment Weight (kg)', defaultValue: 1200, min: 0.01 },
      { name: 'skuUnits', label: 'SKU Quantity', defaultValue: 300, min: 1 }
    ],
    run: (v) => {
      const r = lgx.calcFreightAllocation(v);
      return { stats: [{ label: 'Allocated Freight', value: r.allocatedSkuFreight }, { label: 'Freight / Unit', value: r.freightPerUnit }, { label: 'Avg Rate / kg', value: r.freightPerKg }] };
    }
  },
  'fleet-route-fuel-cost-calculator': {
    actionLabel: 'Estimate Route Cost',
    fields: [
      { name: 'distanceKm', label: 'Route Distance (km)', defaultValue: 680, min: 1 },
      { name: 'fuelKmPerLiter', label: 'Fuel Economy (km/L)', defaultValue: 3.6, min: 0.2 },
      { name: 'fuelPricePerLiter', label: 'Diesel Price / L', defaultValue: 1.45, min: 0.01 },
      { name: 'driverRatePerKm', label: 'Driver & Maint / km', defaultValue: 0.42, min: 0 },
      { name: 'tollsAndFees', label: 'Tolls & Port Gate Fees', defaultValue: 48, min: 0 }
    ],
    run: (v) => {
      const r = lgx.calcFleetRouteCost(v);
      return { stats: [{ label: 'Fuel Required', value: `${r.litersNeeded} L` }, { label: 'Fuel Expense', value: r.fuelCost }, { label: 'Total Trip Cost', value: r.totalTripCost }, { label: 'Cost / km', value: r.costPerKm }] };
    }
  },
  'dock-detention-fee-calculator': {
    actionLabel: 'Compute Detention Fee',
    fields: [
      { name: 'totalDockMinutes', label: 'Total Dwell Time (min)', defaultValue: 195, min: 0 },
      { name: 'freeMinutesAllowed', label: 'Free Grace Period (min)', defaultValue: 120, min: 0 },
      { name: 'hourlyDetentionRate', label: 'Detention Rate / Hr', defaultValue: 85, min: 0 }
    ],
    run: (v) => {
      const r = lgx.calcDockDetentionFee(v);
      return { stats: [{ label: 'Billable Minutes', value: `${r.billableMinutes} min (${r.billableHours} hr)` }, { label: 'Detention Charge', value: r.detentionFeeDue }] };
    }
  },
  'service-level-zscore-stock-calculator': {
    actionLabel: 'Compute Statistical Buffer',
    fields: [
      { name: 'serviceLevelPct', label: 'Target Cycle Service Level', type: 'select', defaultValue: '95', options: [{ value: '90', label: '90% (Z = 1.282)' }, { value: '95', label: '95% (Z = 1.645)' }, { value: '98', label: '98% (Z = 2.054)' }, { value: '99', label: '99% (Z = 2.326)' }] },
      { name: 'demandStdDevDaily', label: 'Daily Demand Std Dev (σ)', defaultValue: 8, min: 0.01 },
      { name: 'leadTimeDays', label: 'Lead Time (days)', defaultValue: 9, min: 0.1 }
    ],
    run: (v) => {
      const r = lgx.calcServiceLevelSafetyStock(v);
      return { stats: [{ label: 'Z-Score', value: r.zScoreUsed }, { label: 'Recommended Safety Stock', value: `${r.recommendedSafetyStock} units` }, { label: 'Service Target', value: r.cycleServiceTarget }] };
    }
  },
  'customs-hs-landed-freight-calculator': {
    actionLabel: 'Estimate Customs & Landed',
    fields: [
      { name: 'cifValue', label: 'CIF Cargo Value', defaultValue: 12500, min: 1 },
      { name: 'hsDutyPct', label: 'HS Tariff Rate (%)', defaultValue: 6.5, min: 0, max: 100 },
      { name: 'importVatPct', label: 'Import VAT / GST (%)', defaultValue: 15, min: 0, max: 100 },
      { name: 'brokerageFee', label: 'Brokerage & Handling Fee', defaultValue: 145, min: 0 }
    ],
    run: (v) => {
      const r = lgx.calcCustomsLandedFreight(v);
      return { stats: [{ label: 'Customs Duty', value: r.customsDuty }, { label: 'Import VAT / GST', value: r.importVat }, { label: 'Total Landed Value', value: r.totalLandedCost }] };
    }
  },

  // Freelance & Consulting (10)
  'freelance-minimum-hourly-rate-calculator': {
    actionLabel: 'Compute Minimum Rate',
    fields: [
      { name: 'desiredAnnualNet', label: 'Target Net Annual Income', defaultValue: 85000, min: 100 },
      { name: 'annualOverhead', label: 'Annual Business Expenses', defaultValue: 9000, min: 0 },
      { name: 'taxReservePct', label: 'Effective Tax Rate (%)', defaultValue: 28, min: 0, max: 75 },
      { name: 'billableWeeksPerYear', label: 'Working Weeks / Year', defaultValue: 46, min: 1, max: 52 },
      { name: 'billableHoursPerWeek', label: 'Billable Hours / Week', defaultValue: 25, min: 1, max: 100 }
    ],
    run: (v) => {
      const r = fl.calcMinimumHourlyRate(v);
      return { stats: [{ label: 'Required Gross Revenue', value: r.requiredGrossAnnual }, { label: 'Annual Billable Hours', value: r.annualBillableHours }, { label: 'Minimum Hourly Rate', value: r.minimumHourlyRate }, { label: 'Suggested 8h Day Rate', value: r.suggestedDayRate8h }] };
    }
  },
  'consulting-retainer-fee-calculator': {
    actionLabel: 'Price Monthly Retainer',
    fields: [
      { name: 'monthlyHoursIncluded', label: 'Monthly Hours Cap', defaultValue: 25, min: 1 },
      { name: 'baseHourlyRate', label: 'Base Hourly Rate', defaultValue: 110, min: 1 },
      { name: 'prioritySlaPremiumPct', label: 'Priority SLA Premium (%)', defaultValue: 15, min: 0, max: 100 },
      { name: 'termCommitmentDiscountPct', label: 'Term Commitment Discount (%)', defaultValue: 10, min: 0, max: 50 }
    ],
    run: (v) => {
      const r = fl.calcConsultingRetainer(v);
      return { stats: [{ label: 'Effective Retainer Rate', value: `${r.effectiveHourlyRate}/hr` }, { label: 'Monthly Retainer Fee', value: r.monthlyRetainerFee }, { label: 'Quarterly Value', value: r.quarterlyContractValue }] };
    }
  },
  'billable-utilization-rate-calculator': {
    actionLabel: 'Compute Utilization',
    fields: [
      { name: 'availableWorkHoursMonth', label: 'Available Monthly Hours', defaultValue: 160, min: 1 },
      { name: 'clientBillableHours', label: 'Client Billable Hours', defaultValue: 112, min: 0 },
      { name: 'internalBusinessDevHours', label: 'Sales & Admin Hours', defaultValue: 28, min: 0 }
    ],
    run: (v) => {
      const r = fl.calcBillableUtilization(v);
      return { stats: [{ label: 'Billable Utilization', value: `${r.utilizationPct}%` }, { label: 'Internal Ops Share', value: `${r.unbilledOpsPct}%` }, { label: 'Unallocated Capacity', value: `${r.unallocatedCapacityPct}%` }, { label: 'Status', value: r.benchmarkStatus }] };
    }
  },
  'project-scope-rush-quote-calculator': {
    actionLabel: 'Generate Scope Quote',
    fields: [
      { name: 'baseProjectFee', label: 'Base Estimate', defaultValue: 4500, min: 1 },
      { name: 'scopeContingencyPct', label: 'Scope Buffer (%)', defaultValue: 15, min: 0, max: 100 },
      { name: 'rushTurnaroundPct', label: 'Rush Turnaround (%)', defaultValue: 25, min: 0, max: 200 },
      { name: 'depositPct', label: 'Deposit Percentage (%)', defaultValue: 40, min: 0, max: 100 }
    ],
    run: (v) => {
      const r = fl.calcScopeRushQuote(v);
      return { stats: [{ label: 'Quoted Total', value: r.totalQuote }, { label: 'Upfront Deposit', value: r.upfrontDepositDue }, { label: 'Final Delivery Balance', value: r.finalBalanceDue }] };
    }
  },
  'quarterly-estimated-tax-calculator': {
    actionLabel: 'Estimate Tax Set-Aside',
    fields: [
      { name: 'quarterlyGrossRevenue', label: 'Quarterly Gross Revenue', defaultValue: 28000, min: 0 },
      { name: 'deductibleExpenses', label: 'Deductible Expenses', defaultValue: 4200, min: 0 },
      { name: 'federalStateTaxPct', label: 'Income Tax Bracket (%)', defaultValue: 22, min: 0, max: 60 },
      { name: 'selfEmploymentPct', label: 'Self-Employment Tax (%)', defaultValue: 15.3, min: 0, max: 35 }
    ],
    run: (v) => {
      const r = fl.calcQuarterlyTaxReserve(v);
      return { stats: [{ label: 'Taxable Quarterly Net', value: r.taxableProfit }, { label: 'Estimated Tax Reserve', value: r.quarterlyTaxPayment }, { label: 'After-Tax Take-Home', value: r.afterTaxTakeHome }] };
    }
  },
  'effective-blended-day-rate-calculator': {
    actionLabel: 'Compute Realized Rate',
    fields: [
      { name: 'fixedProjectFee', label: 'Fixed Project Fee', defaultValue: 6400, min: 1 },
      { name: 'hoursLogged', label: 'Actual Hours Logged', defaultValue: 54, min: 0.5 },
      { name: 'expensePassThrough', label: 'Direct Unbilled Costs', defaultValue: 250, min: 0 }
    ],
    run: (v) => {
      const r = fl.calcBlendedDayRate(v);
      return { stats: [{ label: 'Net Fee', value: r.netProjectRevenue }, { label: 'Realized Hourly Rate', value: `${r.effectiveHourlyRate}/hr` }, { label: 'Realized 8h Day Rate', value: r.effective8HrDayRate }] };
    }
  },
  'late-invoice-penalty-calculator': {
    actionLabel: 'Compute Late Balance',
    fields: [
      { name: 'invoiceBalance', label: 'Overdue Invoice Balance', defaultValue: 3200, min: 1 },
      { name: 'daysOverdue', label: 'Days Past Due', defaultValue: 22, min: 1 },
      { name: 'monthlyLateFeePct', label: 'Monthly Interest (%)', defaultValue: 1.5, min: 0, max: 25 },
      { name: 'flatAdminFee', label: 'Flat Late Admin Fee', defaultValue: 25, min: 0 }
    ],
    run: (v) => {
      const r = fl.calcLateInvoicePenalty(v);
      return { stats: [{ label: 'Prorated Late Interest', value: r.proratedLateInterest }, { label: 'Updated Total Due', value: r.updatedTotalDue }] };
    }
  },
  'sow-milestone-payment-splitter': {
    actionLabel: 'Split Milestones',
    fields: [
      { name: 'totalContractFee', label: 'Total Contract Fee', defaultValue: 12000, min: 1 },
      { name: 'kickoffPct', label: 'Kickoff Deposit (%)', defaultValue: 30, min: 0, max: 100 },
      { name: 'midpointPct', label: 'Midpoint Deliverable (%)', defaultValue: 40, min: 0, max: 100 },
      { name: 'deliveryPct', label: 'Final Sign-Off (%)', defaultValue: 30, min: 0, max: 100 }
    ],
    run: (v) => {
      const r = fl.splitSowMilestones(v);
      return { stats: [{ label: 'Kickoff Invoice', value: r.kickoffInvoice }, { label: 'Midpoint Invoice', value: r.midpointInvoice }, { label: 'Final Invoice', value: r.deliveryInvoice }] };
    }
  },
  'nonbillable-overhead-ratio-calculator': {
    actionLabel: 'Analyze Admin Drag',
    fields: [
      { name: 'clientWorkHours', label: 'Client Delivery Hours / Mo', defaultValue: 120, min: 1 },
      { name: 'invoicingProposalHours', label: 'Unbilled Admin Hours / Mo', defaultValue: 22, min: 0 },
      { name: 'softwareToolsMonthly', label: 'SaaS & Subscriptions / Mo', defaultValue: 240, min: 0 },
      { name: 'avgHourlyRate', label: 'Target Hourly Rate', defaultValue: 95, min: 1 }
    ],
    run: (v) => {
      const r = fl.calcAdminOverheadRatio(v);
      return { stats: [{ label: 'Total Overhead Impact', value: r.monthlyOverheadTotalCost }, { label: 'Admin Time Share', value: `${r.adminTimeSharePct}%` }, { label: 'Effective Net / Total Hr', value: `${r.effectiveNetHourly}/hr` }] };
    }
  },
  'freelance-platform-fee-calculator': {
    actionLabel: 'Calculate Net Payout',
    fields: [
      { name: 'grossBilled', label: 'Client Gross Payment', defaultValue: 5000, min: 1 },
      { name: 'platformFeePct', label: 'Platform Service Fee (%)', defaultValue: 10, min: 0, max: 50 },
      { name: 'fxConversionFeePct', label: 'FX / Currency Fee (%)', defaultValue: 1.5, min: 0, max: 15 },
      { name: 'paymentTransferFee', label: 'Withdrawal Fee', defaultValue: 15, min: 0 }
    ],
    run: (v) => {
      const r = fl.calcPlatformFeeTakeHome(v);
      return { stats: [{ label: 'Total Fees Deducted', value: r.totalPlatformDeductions }, { label: 'Net Payout', value: r.netPayoutReceived }, { label: 'Take-Home %', value: `${r.takeHomePct}%` }] };
    }
  },

  // Nonprofit & Community (10)
  'fundraising-campaign-pace-calculator': {
    actionLabel: 'Track Campaign Pace',
    fields: [
      { name: 'campaignGoal', label: 'Campaign Target Goal', defaultValue: 50000, min: 1 },
      { name: 'raisedSoFar', label: 'Raised So Far', defaultValue: 31500, min: 0 },
      { name: 'daysElapsed', label: 'Days Elapsed', defaultValue: 18, min: 1 },
      { name: 'daysRemaining', label: 'Days Remaining', defaultValue: 12, min: 0 }
    ],
    run: (v) => {
      const r = np.trackCampaignRunRate(v);
      return { stats: [{ label: 'Funded', value: `${r.percentFunded}%` }, { label: 'Current Daily Pace', value: r.currentDailyPace }, { label: 'Required Daily Pace', value: r.requiredDailyPace }, { label: 'Projected Finish', value: r.projectedEndTotal }] };
    }
  },
  'matching-gift-impact-calculator': {
    actionLabel: 'Calculate Match Impact',
    fields: [
      { name: 'individualDonations', label: 'Donor Contributions', defaultValue: 8400, min: 0 },
      { name: 'matchMultiplier', label: 'Match Ratio (e.g. 1 = 1:1)', defaultValue: 1, min: 0.1, max: 10 },
      { name: 'maxMatchCap', label: 'Sponsor Match Pool Cap', defaultValue: 10000, min: 0 }
    ],
    run: (v) => {
      const r = np.calcMatchingGiftImpact(v);
      return { stats: [{ label: 'Sponsor Match Unlocked', value: r.sponsorMatchAmount }, { label: 'Combined Total Raised', value: r.combinedCampaignTotal }, { label: 'Match Pool Remaining', value: r.remainingMatchCap }] };
    }
  },
  'volunteer-hours-economic-value-calculator': {
    actionLabel: 'Compute In-Kind Value',
    fields: [
      { name: 'volunteerCount', label: 'Active Volunteers', defaultValue: 45, min: 1 },
      { name: 'hoursPerVolunteer', label: 'Avg Hours / Volunteer', defaultValue: 6, min: 0.1 },
      { name: 'hourlyBenchmarkValue', label: 'Volunteer Rate Benchmark / Hr', defaultValue: 33.49, min: 1 }
    ],
    run: (v) => {
      const r = np.calcVolunteerHoursValue(v);
      return { stats: [{ label: 'Total Contributed Hours', value: r.totalVolunteerHours }, { label: 'In-Kind Economic Value', value: r.economicInKindValue }, { label: 'FTE Staff Equivalent', value: r.equivalentFullTimeStaff }] };
    }
  },
  'grant-program-overhead-ratio-calculator': {
    actionLabel: 'Check Efficiency Ratio',
    fields: [
      { name: 'totalBudget', label: 'Total Organizational Expenses', defaultValue: 120000, min: 1 },
      { name: 'directProgramSpend', label: 'Direct Program Spend', defaultValue: 98400, min: 0 },
      { name: 'fundraisingOverhead', label: 'Fundraising Expenses', defaultValue: 9600, min: 0 },
      { name: 'adminOverhead', label: 'Admin & Management', defaultValue: 12000, min: 0 }
    ],
    run: (v) => {
      const r = np.calcGrantProgramRatio(v);
      return { stats: [{ label: 'Program Efficiency', value: `${r.programEfficiencyPct}%` }, { label: 'Combined Overhead', value: `${r.overheadCombinedPct}%` }, { label: 'Benchmark Status', value: r.ratingBadge }] };
    }
  },
  'donor-retention-rate-calculator': {
    actionLabel: 'Compute Donor Retention',
    fields: [
      { name: 'priorYearDonors', label: 'Prior-Year Donors', defaultValue: 600, min: 1 },
      { name: 'repeatDonorsThisYear', label: 'Repeat Donors Retained', defaultValue: 294, min: 0 }
    ],
    run: (v) => {
      const r = np.calcDonorRetentionRate(v);
      return { stats: [{ label: 'Donor Retention Rate', value: `${r.donorRetentionPct}%` }, { label: 'Lapsed Donors', value: r.lapsedDonors }, { label: 'Annual Churn', value: `${r.churnPct}%` }] };
    }
  },
  'charity-event-net-proceeds-calculator': {
    actionLabel: 'Project Net Proceeds',
    fields: [
      { name: 'venueAndCateringCost', label: 'Venue & Catering Cost', defaultValue: 6500, min: 0 },
      { name: 'ticketPrice', label: 'Ticket Price', defaultValue: 75, min: 0.01 },
      { name: 'expectedAttendees', label: 'Expected Attendees', defaultValue: 180, min: 1 },
      { name: 'platformFeePct', label: 'Ticketing Fee (%)', defaultValue: 3.5, min: 0, max: 25 },
      { name: 'auctionOrRaffleNet', label: 'Auction & Sponsor Net', defaultValue: 2400, min: 0 }
    ],
    run: (v) => {
      const r = np.calcEventTicketNetProceeds(v);
      return { stats: [{ label: 'Break-Even Tickets', value: r.breakEvenTickets }, { label: 'Gross Ticket Sales', value: r.grossTicketSales }, { label: 'Net Mission Proceeds', value: r.netMissionProceeds }] };
    }
  },
  'endowment-annual-draw-calculator': {
    actionLabel: 'Compute Annual Grant Pool',
    fields: [
      { name: 'fundPrincipal', label: 'Endowment Fund Principal', defaultValue: 500000, min: 1 },
      { name: 'annualSpendRulePct', label: 'Annual Draw Rule (%)', defaultValue: 4.5, min: 0.1, max: 20 },
      { name: 'scholarshipAwardSize', label: 'Award Per Scholarship', defaultValue: 2500, min: 1 }
    ],
    run: (v) => {
      const r = np.calcEndowmentAnnualDraw(v);
      return { stats: [{ label: 'Annual Disbursement Pool', value: r.annualAvailableGrantPool }, { label: 'Full Scholarships Funded', value: r.fullScholarshipsFunded }, { label: 'Remainder', value: r.unallocatedRemainder }] };
    }
  },
  'sponsorship-tier-revenue-planner': {
    actionLabel: 'Calculate Tier Revenue',
    fields: [
      { name: 'goldSponsorsCount', label: 'Gold Sponsors Count', defaultValue: 2, min: 0 },
      { name: 'goldPrice', label: 'Gold Package Price', defaultValue: 5000, min: 0 },
      { name: 'silverSponsorsCount', label: 'Silver Sponsors Count', defaultValue: 4, min: 0 },
      { name: 'silverPrice', label: 'Silver Package Price', defaultValue: 2000, min: 0 },
      { name: 'bronzeSponsorsCount', label: 'Bronze Sponsors Count', defaultValue: 8, min: 0 },
      { name: 'bronzePrice', label: 'Bronze Package Price', defaultValue: 750, min: 0 }
    ],
    run: (v) => {
      const r = np.planSponsorshipTiers(v);
      return { stats: [{ label: 'Total Sponsor Revenue', value: r.totalSponsorRevenue }, { label: 'Total Sponsors', value: r.totalSponsors }, { label: 'Avg Sponsorship', value: r.avgContribution }] };
    }
  },
  'recurring-donor-ltv-calculator': {
    actionLabel: 'Compute Sustainer LTV',
    fields: [
      { name: 'monthlyGift', label: 'Monthly Gift Amount', defaultValue: 35, min: 1 },
      { name: 'avgRetentionMonths', label: 'Avg Donor Lifespan (Mos)', defaultValue: 34, min: 1 },
      { name: 'processingFeePct', label: 'Processing Fee (%)', defaultValue: 2.5, min: 0, max: 20 }
    ],
    run: (v) => {
      const r = np.calcRecurringDonorLtv(v);
      return { stats: [{ label: 'Annualized Gift', value: r.annualizedGift }, { label: 'Gross Lifetime Value', value: r.grossLifetimeValue }, { label: 'Net Lifetime Value', value: r.netLifetimeValue }] };
    }
  },
  'community-supply-kit-allocator': {
    actionLabel: 'Allocate Supply Kits',
    fields: [
      { name: 'donorBudget', label: 'Total Donor Grant Budget', defaultValue: 3600, min: 1 },
      { name: 'kitItemCost', label: 'Direct Contents Cost / Kit', defaultValue: 14.5, min: 0.1 },
      { name: 'packagingOverheadPct', label: 'Packing & Delivery (%)', defaultValue: 8, min: 0, max: 50 }
    ],
    run: (v) => {
      const r = np.calcCommunitySupplyKits(v);
      return { stats: [{ label: 'Loaded Cost / Kit', value: r.loadedCostPerKit }, { label: 'Total Kits Funded', value: r.totalCompleteKits }, { label: 'Remaining Balance', value: r.remainingBudget }] };
    }
  },

  // Hobbies & Crafts (10)
  '3d-print-filament-cost-calculator': {
    actionLabel: 'Calculate 3D Print Cost',
    fields: [
      { name: 'modelGrams', label: 'Sliced Filament Weight (g)', defaultValue: 145, min: 0.1 },
      { name: 'spoolPrice', label: 'Filament Spool Price', defaultValue: 24, min: 0 },
      { name: 'spoolWeightGrams', label: 'Spool Net Weight (g)', defaultValue: 1000, min: 50 },
      { name: 'printHours', label: 'Print Duration (Hours)', defaultValue: 5.5, min: 0.05 },
      { name: 'printerWatts', label: 'Printer Avg Draw (Watts)', defaultValue: 120, min: 1 },
      { name: 'electricityRatePerKwh', label: 'Electricity $/kWh', defaultValue: 0.16, min: 0 },
      { name: 'failWastePct', label: 'Purge / Support Waste (%)', defaultValue: 10, min: 0, max: 100 }
    ],
    run: (v) => {
      const r = hc.calc3dPrintFilamentCost(v);
      return { stats: [{ label: 'Adjusted Filament', value: `${r.adjustedFilamentGrams} g` }, { label: 'Material Cost', value: r.materialCost }, { label: 'Electricity Cost', value: r.powerCost }, { label: 'Total Print Cost', value: r.totalPrintCost }] };
    }
  },
  'yarn-yardage-skein-calculator': {
    actionLabel: 'Estimate Skeins Needed',
    fields: [
      { name: 'projectTotalYards', label: 'Pattern Yardage Required', defaultValue: 1250, min: 1 },
      { name: 'yardsPerSkein', label: 'Yards Per Skein', defaultValue: 220, min: 1 },
      { name: 'pricePerSkein', label: 'Price Per Skein', defaultValue: 9.5, min: 0 },
      { name: 'safetyBufferPct', label: 'Swatch & Dye-Lot Buffer (%)', defaultValue: 10, min: 0, max: 50 }
    ],
    run: (v) => {
      const r = hc.calcYarnYardageSkeins(v);
      return { stats: [{ label: 'Buffered Yardage', value: `${r.bufferedYardage} yds` }, { label: 'Skeins to Buy', value: r.skeinsToBuy }, { label: 'Estimated Yarn Cost', value: r.estimatedYarnCost }] };
    }
  },
  'quilt-binding-backing-calculator': {
    actionLabel: 'Calculate Quilt Yardage',
    fields: [
      { name: 'quiltWidthIn', label: 'Quilt Top Width (in)', defaultValue: 60, min: 6 },
      { name: 'quiltLengthIn', label: 'Quilt Top Length (in)', defaultValue: 72, min: 6 },
      { name: 'backingOverhangIn', label: 'Backing Overhang / Side (in)', defaultValue: 4, min: 0 },
      { name: 'bindingStripWidthIn', label: 'Binding Cut Width (in)', defaultValue: 2.5, min: 1 },
      { name: 'fabricWidthIn', label: 'Fabric WOF Width (in)', defaultValue: 42, min: 20 }
    ],
    run: (v) => {
      const r = hc.calcQuiltBindingBacking(v);
      return { stats: [{ label: 'Binding WOF Strips', value: r.bindingStrips }, { label: 'Binding Fabric Needed', value: `${r.bindingYards} yds` }, { label: 'Backing Panels', value: r.backingPanels }, { label: 'Backing Fabric Needed', value: `${r.backingYards} yds` }] };
    }
  },
  'epoxy-resin-mixing-ratio-calculator': {
    actionLabel: 'Calculate Mix Amounts',
    fields: [
      { name: 'moldVolumeMl', label: 'Mold Volume (mL)', defaultValue: 240, min: 1 },
      { name: 'partARatio', label: 'Part A (Resin) Ratio', defaultValue: 1, min: 0.1 },
      { name: 'partBRatio', label: 'Part B (Hardener) Ratio', defaultValue: 1, min: 0.1 },
      { name: 'wasteExtraPct', label: 'Cup Waste Margin (%)', defaultValue: 8, min: 0, max: 50 }
    ],
    run: (v) => {
      const r = hc.calcResinHardenerRatio(v);
      return { stats: [{ label: 'Total Batch', value: `${r.totalBatchMl} mL` }, { label: 'Part A Resin', value: `${r.partAResinMl} mL` }, { label: 'Part B Hardener', value: `${r.partBHardenerMl} mL` }] };
    }
  },
  'aquarium-volume-heater-calculator': {
    actionLabel: 'Calculate Tank Volume',
    fields: [
      { name: 'lengthCm', label: 'Length (cm)', defaultValue: 90, min: 10 },
      { name: 'widthCm', label: 'Width (cm)', defaultValue: 40, min: 10 },
      { name: 'waterHeightCm', label: 'Water Depth (cm)', defaultValue: 42, min: 5 },
      { name: 'targetRiseCelsius', label: 'Temp Boost Above Room (°C)', defaultValue: 8, min: 1 }
    ],
    run: (v) => {
      const r = hc.calcAquariumVolumeHeater(v);
      return { stats: [{ label: 'Water Volume (L)', value: `${r.volumeLiters} L` }, { label: 'US Gallons', value: `${r.volumeUsGallons} gal` }, { label: 'Recommended Heater', value: r.recommendedHeaterWatts }] };
    }
  },
  'photography-nd-filter-exposure-calculator': {
    actionLabel: 'Solve ND Shutter Time',
    fields: [
      { name: 'baseShutterSeconds', label: 'Base Shutter Time (sec, e.g. 0.01)', defaultValue: 0.01, min: 0.0001 },
      { name: 'ndStops', label: 'ND Filter Stops', defaultValue: 6, min: 1, max: 20 }
    ],
    run: (v) => {
      const r = hc.calcPhotoNdFilterShutter(v);
      return { stats: [{ label: 'Filter Factor', value: r.lightReductionFactor }, { label: 'New Shutter (sec)', value: r.newShutterSeconds }, { label: 'Formatted Speed', value: r.exposureLabel }] };
    }
  },
  'laser-cutter-material-cost-calculator': {
    actionLabel: 'Calculate Part Cost',
    fields: [
      { name: 'sheetWidthMm', label: 'Sheet Width (mm)', defaultValue: 600, min: 10 },
      { name: 'sheetHeightMm', label: 'Sheet Height (mm)', defaultValue: 300, min: 10 },
      { name: 'sheetCost', label: 'Sheet Cost', defaultValue: 14, min: 0 },
      { name: 'partAreaSqMm', label: 'Part Bounding Area (mm²)', defaultValue: 4800, min: 1 },
      { name: 'kerfWasteFactorPct', label: 'Nesting / Kerf Waste (%)', defaultValue: 20, min: 0 },
      { name: 'laserMinutes', label: 'Cut Duration (min)', defaultValue: 12, min: 0.1 },
      { name: 'ratePerMinute', label: 'Machine Rate / Min', defaultValue: 0.35, min: 0 }
    ],
    run: (v) => {
      const r = hc.calcLaserCutMaterialCost(v);
      return { stats: [{ label: 'Material Cost', value: r.materialCost }, { label: 'Machine Time Cost', value: r.machineTimeCost }, { label: 'Total Part Cost', value: r.totalPartCost }] };
    }
  },
  'woodworking-shelf-lumber-cost-calculator': {
    actionLabel: 'Compute Board Feet & Cost',
    fields: [
      { name: 'thicknessInches', label: 'Thickness (inches)', defaultValue: 1.5, min: 0.25 },
      { name: 'widthInches', label: 'Width (inches)', defaultValue: 6, min: 0.5 },
      { name: 'lengthFeet', label: 'Length (feet)', defaultValue: 8, min: 0.5 },
      { name: 'boardCount', label: 'Number of Boards', defaultValue: 12, min: 1 },
      { name: 'pricePerBoardFoot', label: 'Price / Board Foot', defaultValue: 6.25, min: 0 }
    ],
    run: (v) => {
      const r = hc.calcLumberBoardFeet(v);
      return { stats: [{ label: 'BF Per Board', value: r.boardFeetEach }, { label: 'Total Board Feet', value: r.totalBoardFeet }, { label: 'Estimated Lumber Cost', value: r.estimatedLumberCost }] };
    }
  },
  'ceramic-kiln-firing-cost-calculator': {
    actionLabel: 'Calculate Firing Cost',
    fields: [
      { name: 'kilnVolts', label: 'Supply Voltage (V)', defaultValue: 240, min: 100 },
      { name: 'kilnAmps', label: 'Rated Current (A)', defaultValue: 45, min: 1 },
      { name: 'firingHours', label: 'Total Firing Hours', defaultValue: 9.5, min: 0.5 },
      { name: 'avgDutyCyclePct', label: 'Avg Element Duty Cycle (%)', defaultValue: 65, min: 10, max: 100 },
      { name: 'ratePerKwh', label: 'Electricity $/kWh', defaultValue: 0.15, min: 0 }
    ],
    run: (v) => {
      const r = hc.calcKilnFiringElectricity(v);
      return { stats: [{ label: 'Peak Load', value: `${r.peakLoadKw} kW` }, { label: 'Energy Used', value: `${r.energyConsumedKwh} kWh` }, { label: 'Firing Utility Cost', value: r.firingElectricityCost }] };
    }
  },
  'candle-wax-fragrance-load-calculator': {
    actionLabel: 'Calculate Wax & Oil',
    fields: [
      { name: 'totalCandleWeightGrams', label: 'Total Candle Batch Weight (g)', defaultValue: 1000, min: 10 },
      { name: 'fragranceLoadPct', label: 'Fragrance Oil Load (%)', defaultValue: 8, min: 0, max: 20 }
    ],
    run: (v) => {
      const r = hc.calcCandleWaxFragrance(v);
      return { stats: [{ label: 'Base Wax Weight', value: `${r.waxWeightGrams} g` }, { label: 'Fragrance Oil', value: `${r.fragranceOilGrams} g` }, { label: 'Ratio', value: r.actualLoadRatio }] };
    }
  },

  // Advanced Math & Statistics Calculators (8)
  'scientific-trig-log-calculator': {
    actionLabel: 'Evaluate Functions',
    fields: [
      { name: 'value', label: 'Input Value (Angle or Number)', defaultValue: 45 },
      { name: 'angleUnit', label: 'Trig Angle Unit', type: 'select', defaultValue: 'deg', options: [{ value: 'deg', label: 'Degrees (°)' }, { value: 'rad', label: 'Radians (rad)' }] }
    ],
    run: (v) => {
      const r = mc.calcScientificTrigLog(v);
      return { stats: [{ label: 'sin(x)', value: r.sin }, { label: 'cos(x)', value: r.cos }, { label: 'tan(x)', value: r.tan }, { label: 'ln(x)', value: r.ln }, { label: 'log10(x)', value: r.log10 }, { label: 'sqrt(x)', value: r.sqrt }] };
    }
  },
  'fraction-arithmetic-simplifier-calculator': {
    actionLabel: 'Compute & Simplify',
    fields: [
      { name: 'num1', label: 'Numerator 1', defaultValue: 3 },
      { name: 'den1', label: 'Denominator 1', defaultValue: 4 },
      { name: 'operator', label: 'Operation', type: 'select', defaultValue: '+', options: [{ value: '+', label: 'Add (+)' }, { value: '-', label: 'Subtract (−)' }, { value: '*', label: 'Multiply (×)' }, { value: '/', label: 'Divide (÷)' }] },
      { name: 'num2', label: 'Numerator 2', defaultValue: 2 },
      { name: 'den2', label: 'Denominator 2', defaultValue: 5 }
    ],
    run: (v) => {
      const r = mc.calcFractionOperations(v);
      return { stats: [{ label: 'Simplified Fraction', value: r.simplifiedFraction }, { label: 'Decimal Equivalent', value: r.decimalValue }] };
    }
  },
  'quadratic-equation-solver-calculator': {
    actionLabel: 'Solve ax² + bx + c = 0',
    fields: [
      { name: 'a', label: 'Coefficient a', defaultValue: 1 },
      { name: 'b', label: 'Coefficient b', defaultValue: -5 },
      { name: 'c', label: 'Constant c', defaultValue: 6 }
    ],
    run: (v) => {
      const r = mc.solveQuadraticEquation(v);
      return { stats: [{ label: 'Discriminant Δ', value: r.discriminant }, { label: 'Nature', value: r.rootType }, { label: 'Roots', value: r.rootsSummary }, { label: 'Parabola Vertex', value: r.vertex }] };
    }
  },
  'matrix-2x2-determinant-inverse-calculator': {
    actionLabel: 'Compute Determinant & Inverse',
    fields: [
      { name: 'm11', label: 'Row 1, Col 1', defaultValue: 4 },
      { name: 'm12', label: 'Row 1, Col 2', defaultValue: 7 },
      { name: 'm21', label: 'Row 2, Col 1', defaultValue: 2 },
      { name: 'm22', label: 'Row 2, Col 2', defaultValue: 6 }
    ],
    run: (v) => {
      const r = mc.solveMatrix2x2(v);
      return { stats: [{ label: 'Determinant', value: r.determinant }, { label: 'Trace', value: r.trace }, { label: 'Invertible', value: r.invertible }], summaryText: `Inverse Matrix:\n${r.inverseFormatted}` };
    }
  },
  'ratio-proportion-solver-calculator': {
    actionLabel: 'Solve Proportion',
    fields: [
      { name: 'a', label: 'Base A', defaultValue: 16, min: 0.0001 },
      { name: 'b', label: 'Base B', defaultValue: 9, min: 0.0001 },
      { name: 'targetA', label: 'New A Value', defaultValue: 1920 }
    ],
    run: (v) => {
      const r = mc.solveRatioProportion(v);
      return { stats: [{ label: 'Solved B Value', value: r.solvedB }, { label: 'Simplified Ratio', value: r.simplifiedRatio }, { label: 'Scale Factor', value: `${r.scaleFactor}x` }] };
    }
  },
  'gcd-lcm-prime-factors-calculator': {
    actionLabel: 'Compute GCD, LCM & Primes',
    fields: [
      { name: 'firstInt', label: 'First Positive Integer', defaultValue: 84, min: 1 },
      { name: 'secondInt', label: 'Second Positive Integer', defaultValue: 120, min: 1 }
    ],
    run: (v) => {
      const r = mc.calcGcdLcmPrimes(v);
      return { stats: [{ label: 'GCD / HCF', value: r.gcd }, { label: 'LCM', value: r.lcm }, { label: 'Prime Factors (First)', value: r.firstIntFactors }] };
    }
  },
  'statistics-mean-stddev-calculator': {
    actionLabel: 'Calculate Statistics',
    fields: [{ name: 'dataset', label: 'Numeric Values (comma or space separated)', type: 'textarea', defaultValue: '12, 15, 18, 22, 22, 25, 30', mono: true, fullWidth: true }],
    run: (v) => {
      const r = mc.calcStatisticsSpread(v);
      return { stats: [{ label: 'Count (N)', value: r.count }, { label: 'Mean', value: r.mean }, { label: 'Median', value: r.median }, { label: 'Sample Std Dev (s)', value: r.sampleStdDev }, { label: 'Pop Std Dev (σ)', value: r.populationStdDev }, { label: 'Range', value: r.range }] };
    }
  },
  'permutations-combinations-calculator': {
    actionLabel: 'Compute nPr & nCr',
    fields: [
      { name: 'n', label: 'Total Set Size (n)', defaultValue: 10, min: 0, max: 170 },
      { name: 'r', label: 'Chosen Subset (r)', defaultValue: 3, min: 0, max: 170 }
    ],
    run: (v) => {
      const r = mc.calcPermutationsCombinations(v);
      return { stats: [{ label: 'Permutations (nPr)', value: r.permutationsNpr.toLocaleString() }, { label: 'Combinations (nCr)', value: r.combinationsNcr.toLocaleString() }] };
    }
  }
};
