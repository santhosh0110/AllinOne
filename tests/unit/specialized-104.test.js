import test from 'node:test';
import assert from 'node:assert/strict';
import * as re from '../../js/logic/specialized/real-estate-property.js';
import * as lg from '../../js/logic/specialized/legal-compliance.js';
import * as ec from '../../js/logic/specialized/ecommerce-operations.js';
import * as sc from '../../js/logic/specialized/science-engineering.js';
import * as hr from '../../js/logic/specialized/hr-recruiting.js';
import * as lgx from '../../js/logic/specialized/logistics-supply-chain.js';
import * as fl from '../../js/logic/specialized/freelance-consulting.js';
import * as np from '../../js/logic/specialized/nonprofit-community.js';
import * as hc from '../../js/logic/specialized/hobbies-crafts.js';
import * as mc from '../../js/logic/specialized/math-calculators.js';
import { SPECIALIZED_104_TOOLS } from '../../config/specialized-104-catalog.js';
import { SPECIALIZED_TOOL_SPECS } from '../../js/tools/specialized-runner.js';

test('Specialized Batch 5 Catalog & Specs: 104 unique tools mapped 1:1 to interactive specs', () => {
  assert.equal(SPECIALIZED_104_TOOLS.length, 104);
  for (const t of SPECIALIZED_104_TOOLS) {
    assert.ok(SPECIALIZED_TOOL_SPECS[t.id], `Missing UI spec for ${t.id}`);
  }
});

test('Specialized Batch 5: Real Estate & Property (12 tools)', () => {
  assert.equal(re.calcCapRateNoi({ propertyPrice: 500000, annualGrossRent: 50000, vacancyPct: 0, annualOperatingExpenses: 10000 }).capRatePct, 8);
  assert.equal(re.calcStampDutyRegistration({ propertyValue: 1000000, stampDutyPct: 5, registrationPct: 1, legalFees: 2000 }).totalTransferCost, 62000);
  assert.equal(re.calcCashOnCashYield({ downPayment: 80000, closingCosts: 15000, rehabBudget: 5000, annualPreTaxCashFlow: 9000 }).cashOnCashPct, 9);
  assert.equal(re.calcDscrRatio({ annualNoi: 30000, annualDebtService: 24000 }).dscr, 1.25);
  assert.equal(re.calcClosingCosts({ homePrice: 200000, loanAmount: 160000, originationPct: 1, titleAppraisalFees: 2000, prepaidEscrowMonths: 2, monthlyTaxIns: 400 }).totalClosing, 4400);
  assert.ok(re.projectPropertyEquity({ currentHomeValue: 300000, currentLoanBalance: 200000, annualAppreciationPct: 5, annualPrincipalPaydown: 4000, years: 2 }).futureEquity > 130000);
  assert.equal(re.calcRefinanceBreakEven({ currentMonthlyPayment: 2000, newMonthlyPayment: 1800, refinanceClosingCosts: 3600 }).breakEvenMonths, '18 months');
  assert.ok(re.calcMortgagePointsBuydown({ loanAmount: 300000, pointsCount: 1, baseRatePct: 7, boughtRatePct: 6.5, termYears: 30 }).monthlySavings > 90);
  assert.equal(re.splitHoaAssessment({ totalAssessment: 24000, unitCount: 12, splitMethod: 'equal' }).unitShareAmount, 2000);
  assert.match(re.comparePricePerSqFt({ priceA: 300000, areaSqFtA: 1500, priceB: 400000, areaSqFtB: 1600 }).betterValue, /Property A/);
  assert.ok(re.calcSecurityDepositInterest({ depositAmount: 2000, annualInterestPct: 5, monthsHeld: 12, deductions: 0 }).netRefund === 2100);
  assert.equal(re.calcProratedRent({ monthlyRent: 3000, daysInMonth: 30, occupiedDays: 10 }).proratedDue, 1000);
});

test('Specialized Batch 5: Legal & Compliance (10 tools)', () => {
  assert.equal(lg.calcStatutoryNoticeDeadline({ serviceDate: '2026-12-01', noticeDays: 10, dayType: 'calendar' }).deadlineDate, '2026-12-11');
  assert.equal(lg.calcStatutoryNoticeDeadline({ serviceDate: '2026-12-04', noticeDays: 2, dayType: 'business' }).deadlineDate, '2026-12-08');
  assert.equal(lg.calcContractRenewalOptOut({ contractEndDate: '2027-03-31', requiredNoticeDays: 30, bufferDays: 5 }).lastOptOutDate, '2027-03-01');
  assert.equal(lg.calcNdaRetentionExpiry({ effectiveDate: '2026-01-01', termYears: 2, survivalYears: 3 }).obligationExpiryDate, '2031-01-01');
  assert.equal(lg.calcStatuteLimitationsDate({ incidentDate: '2026-02-10', limitationYears: 4, tollingDays: 0 }).adjustedFilingCutoff, '2030-02-10');
  assert.equal(lg.calcStatutoryLateInterest({ principalOverdue: 10000, annualInterestPct: 10, daysPastDue: 365, compounding: 'simple' }).accruedInterest, 1000);
  assert.equal(lg.calcGdprBreachDeadline({ discoveryIso: '2026-12-07T09:00', targetHours: 72 }).supervisoryDeadlineUtc, '2026-12-10 09:00 UTC');
  assert.equal(lg.calcIpTermEstimator({ filingOrCreationYear: 2026, ipType: 'patent_utility' }).renewalOrExpiryYear, 2046);
  assert.equal(lg.calcLiquidatedDamages({ contractValue: 100000, dailyDelayRatePct: 1, delayDays: 20, liabilityCapPct: 10 }).enforceableDamages, 10000);
  assert.equal(lg.calcSeverancePackage({ weeklySalary: 1000, yearsOfService: 3, weeksPerYear: 2, unusedPtoDays: 5, medicalMonths: 1, monthlyCobra: 500 }).totalPackageValue, 7500);
  assert.equal(lg.calcArbitrationFeeShare({ claimAmount: 100000, tierRatePct: 2, adminFee: 500, splitParties: 2 }).perPartyShare, 1250);
});

test('Specialized Batch 5: E-Commerce Operations (12 tools)', () => {
  assert.equal(ec.calcMarketplacePayout({ sellingPrice: 100, referralFeePct: 15, paymentProcessingPct: 3, fixedFee: 0, unitCogs: 30, shippingPaid: 5 }).netProfit, 47);
  assert.equal(ec.calcFbaUnitMargin({ itemPrice: 100, referralPct: 15, fbaPickPackFee: 5, monthlyStoragePerUnit: 0, landedCost: 30 }).netProfit, 50);
  assert.equal(ec.calcBundlePricing({ singlePriceTotal: 100, singleCogsTotal: 40, bundleDiscountPct: 10, savedShippingCost: 5 }).netBundleProfit, 55);
  assert.ok(ec.calcReturnRateImpact({ grossOrders: 100, aov: 100, grossMarginPct: 50, returnRatePct: 10, restockingRecoveryPct: 100, reverseShippingPerReturn: 10 }).totalReturnDrag === 600);
  assert.ok(ec.calcFreeShippingThreshold({ currentAov: 40, grossMarginPct: 50, avgShippingCost: 6, targetSubsidyCapPct: 10 }).recommendedThreshold >= 60);
  assert.equal(ec.calcCartRecoveryRoi({ abandonedCartsMonth: 100, avgCartValue: 100, recoveryRatePct: 10, discountOfferedPct: 10, softwareMonthlyCost: 90 }).netRecoveredRevenue, 900);
  assert.equal(ec.calcBreakEvenRoas({ grossMarginPct: 53, paymentFeePct: 3 }).breakEvenRoas, 2);
  assert.equal(ec.calcEoqOrderQuantity({ annualDemandUnits: 1000, orderingCost: 50, annualHoldingCostPerUnit: 4 }).eoqUnits, 159);
  assert.equal(ec.simulateAovLift({ monthlySessions: 10000, conversionPct: 2, currentAov: 50, newAov: 60, grossMarginPct: 50 }).addedMonthlyRevenue, 2000);
  assert.equal(ec.calcLandedUnitCogs({ factoryUnitCost: 10, orderUnits: 100, totalFreight: 200, dutyPct: 10, packagingPerUnit: 0.5 }).landedUnitCost, 13.5);
  assert.equal(ec.calcPromoDiscountFloor({ unitPrice: 100, landedCost: 40, feePct: 20, minProfitPerUnit: 20 }).floorSellingPrice, 75);
  assert.equal(ec.calcInventoryTurnover({ annualCogs: 100000, avgInventoryValue: 25000 }).turnoverRatio, 4);
});

test('Specialized Batch 5: Science & Engineering (12 tools)', () => {
  assert.equal(sc.solveOhmsLaw({ voltage: 12, resistanceOhms: 4 }).currentAmps, 3);
  assert.equal(sc.calcResistorNetwork({ r1: 100, r2: 100, r3: 0 }).parallelOhms, 50);
  assert.equal(sc.calcMolarityDilution({ c1: 4, v1Ml: 25, c2: 1 }).solventToAddMl, 75);
  assert.ok(Math.abs(sc.solveIdealGasLaw({ moles: 1, tempKelvin: 273.15, volumeLiters: 22.414 }).pressureAtm - 1) < 0.01);
  assert.equal(sc.calcKinematicsMotion({ initialVelocity: 5, acceleration: 2, timeSeconds: 4 }).displacementMeters, 36);
  assert.ok(sc.calcProjectileTrajectory({ launchSpeedMs: 20, angleDeg: 45, gravity: 10 }).rangeMeters === 40);
  assert.equal(sc.calcDensityMassVolume({ massGrams: 50, volumeCm3: 100 }).waterBuoyancy, 'Floats in water');
  assert.equal(sc.calcMechanicalEnergy({ massKg: 2, velocityMs: 3, heightMeters: 0, gravity: 9.8 }).kineticJoules, 9);
  assert.ok(sc.calcWavelengthPhoton({ wavelengthNm: 500 }).spectrumBand === 'Visible Spectrum');
  assert.equal(sc.calcPhHydronium({ ph: 3 }).nature, 'Acidic');
  assert.match(sc.calcReynoldsNumber({ densityKgM3: 1000, velocityMs: 0.01, diameterMeters: 0.01, viscosityPas: 0.001 }).flowRegime, /Laminar/);
  assert.equal(sc.calcDecibelGainRatio({ ratio: 100, quantityType: 'power' }).decibelsDb, 20);
});

test('Specialized Batch 5: HR, Logistics, Freelance, Nonprofit, Hobbies & Math (58 tools)', () => {
  assert.match(hr.compareJobOffers({ baseA: 120000, bonusPctA: 0, equityYearA: 0, benefitsA: 0, baseB: 100000, bonusPctB: 0, equityYearB: 0, benefitsB: 0 }).winner, /Offer A/);
  assert.equal(hr.calcEmployeeAttrition({ startingHeadcount: 100, endingHeadcount: 100, annualSeparations: 15 }).attritionRatePct, 15);
  assert.equal(hr.calcCostPerHire({ jobBoardSpend: 1000, recruiterFees: 3000, interviewingHoursCost: 1000, hiresMade: 5 }).costPerHire, 1000);
  assert.equal(hr.calcPtoAccrualBalance({ annualEntitlementDays: 24, currentBalanceDays: 2, monthsRemaining: 3, plannedLeaveDays: 4 }).projectedYearEndBalance, 4);
  assert.equal(hr.calcRecruitingFunnelYield({ applicants: 100, phoneScreens: 20, onsiteInterviews: 10, offersExtended: 5, hiresAccepted: 4 }).offerAcceptancePct, 80);
  assert.equal(hr.calcNoticeLastWorkingDay({ resignationDate: '2026-12-01', noticePeriodDays: 14 }).lastWorkingDate, '2026-12-15');
  assert.equal(hr.calcShiftOvertimePay({ baseHourlyRate: 20, regularHours: 40, overtimeHours: 10, overtimeMultiplier: 1.5, nightDifferential: 0 }).grossWeeklyPay, 1100);
  assert.equal(hr.calcTrainingRoi({ programCost: 10000, participants: 10, annualBenefitPerEmployee: 1500 }).roiPct, 50);
  assert.equal(hr.calcHeadcountBurnRate({ newHiresCount: 2, avgBaseSalary: 60000, employerBurdenPct: 20 }).addedAnnualRunRate, 144000);
  assert.equal(hr.scoreCandidateRubric({ technicalScore: 5, technicalWeight: 50, problemSolvingScore: 4, problemSolvingWeight: 25, communicationScore: 4, communicationWeight: 25 }).weightedScoreOutOf5, 4.5);

  assert.equal(lgx.calcContainerLoadCbm({ cartonLengthCm: 100, cartonWidthCm: 100, cartonHeightCm: 100, cartonCount: 30, containerType: '20gp' }).containersNeeded, 1);
  assert.equal(lgx.calcPalletTiHi({ palletLengthCm: 120, palletWidthCm: 100, boxLengthCm: 40, boxWidthCm: 25, boxHeightCm: 30, maxStackHeightCm: 120 }).totalCasesPerPallet, 48);
  assert.equal(lgx.calcAirOceanChargeable({ totalVolumeCbm: 1, grossWeightKg: 120, mode: 'air' }).chargeableWeightKg, 167);
  assert.equal(lgx.calcOtifPerformance({ totalShipments: 100, onTimeShipments: 90, inFullShipments: 90 }).otifScorePct, 81);
  assert.equal(lgx.calcLeadTimeSafetyBuffer({ avgDailyDemand: 10, maxDailyDemand: 15, avgLeadDays: 4, maxLeadDays: 6 }).safetyStockUnits, 50);
  assert.equal(lgx.calcFreightAllocation({ totalFreightBill: 1000, skuWeightKg: 250, totalShipmentWeightKg: 1000, skuUnits: 50 }).freightPerUnit, 5);
  assert.equal(lgx.calcFleetRouteCost({ distanceKm: 100, fuelKmPerLiter: 5, fuelPricePerLiter: 2, driverRatePerKm: 1, tollsAndFees: 10 }).totalTripCost, 150);
  assert.equal(lgx.calcDockDetentionFee({ totalDockMinutes: 180, freeMinutesAllowed: 120, hourlyDetentionRate: 100 }).detentionFeeDue, 100);
  assert.equal(lgx.calcServiceLevelSafetyStock({ serviceLevelPct: 95, demandStdDevDaily: 10, leadTimeDays: 4 }).recommendedSafetyStock, 33);
  assert.equal(lgx.calcCustomsLandedFreight({ cifValue: 1000, hsDutyPct: 10, importVatPct: 10, brokerageFee: 50 }).totalLandedCost, 1260);

  assert.ok(fl.calcMinimumHourlyRate({ desiredAnnualNet: 72000, annualOverhead: 0, taxReservePct: 28, billableWeeksPerYear: 50, billableHoursPerWeek: 20 }).minimumHourlyRate === 100);
  assert.equal(fl.calcConsultingRetainer({ monthlyHoursIncluded: 20, baseHourlyRate: 100, prioritySlaPremiumPct: 0, termCommitmentDiscountPct: 10 }).monthlyRetainerFee, 1800);
  assert.equal(fl.calcBillableUtilization({ availableWorkHoursMonth: 100, clientBillableHours: 75, internalBusinessDevHours: 15 }).utilizationPct, 75);
  assert.equal(fl.calcScopeRushQuote({ baseProjectFee: 1000, scopeContingencyPct: 10, rushTurnaroundPct: 0, depositPct: 50 }).upfrontDepositDue, 550);
  assert.ok(fl.calcQuarterlyTaxReserve({ quarterlyGrossRevenue: 20000, deductibleExpenses: 2000, federalStateTaxPct: 20, selfEmploymentPct: 15 }).quarterlyTaxPayment > 4000);
  assert.equal(fl.calcBlendedDayRate({ fixedProjectFee: 2200, hoursLogged: 20, expensePassThrough: 200 }).effectiveHourlyRate, 100);
  assert.equal(fl.calcLateInvoicePenalty({ invoiceBalance: 1000, daysOverdue: 30, monthlyLateFeePct: 2, flatAdminFee: 30 }).updatedTotalDue, 1050);
  assert.equal(fl.splitSowMilestones({ totalContractFee: 10000, kickoffPct: 25, midpointPct: 50, deliveryPct: 25 }).midpointInvoice, 5000);
  assert.equal(fl.calcAdminOverheadRatio({ clientWorkHours: 80, invoicingProposalHours: 20, softwareToolsMonthly: 200, avgHourlyRate: 100 }).adminTimeSharePct, 20);
  assert.equal(fl.calcPlatformFeeTakeHome({ grossBilled: 1000, platformFeePct: 10, fxConversionFeePct: 0, paymentTransferFee: 10 }).netPayoutReceived, 890);

  assert.equal(np.trackCampaignRunRate({ campaignGoal: 10000, raisedSoFar: 5000, daysElapsed: 10, daysRemaining: 10 }).projectedEndTotal, 10000);
  assert.equal(np.calcMatchingGiftImpact({ individualDonations: 3000, matchMultiplier: 2, maxMatchCap: 5000 }).combinedCampaignTotal, 8000);
  assert.equal(np.calcVolunteerHoursValue({ volunteerCount: 10, hoursPerVolunteer: 5, hourlyBenchmarkValue: 30 }).economicInKindValue, 1500);
  assert.equal(np.calcGrantProgramRatio({ totalBudget: 100000, directProgramSpend: 80000, fundraisingOverhead: 10000, adminOverhead: 10000 }).programEfficiencyPct, 80);
  assert.equal(np.calcDonorRetentionRate({ priorYearDonors: 200, repeatDonorsThisYear: 110 }).donorRetentionPct, 55);
  assert.equal(np.calcEventTicketNetProceeds({ venueAndCateringCost: 1000, ticketPrice: 100, expectedAttendees: 20, platformFeePct: 0, auctionOrRaffleNet: 500 }).netMissionProceeds, 1500);
  assert.equal(np.calcEndowmentAnnualDraw({ fundPrincipal: 100000, annualSpendRulePct: 5, scholarshipAwardSize: 2000 }).fullScholarshipsFunded, 2);
  assert.equal(np.planSponsorshipTiers({ goldSponsorsCount: 1, goldPrice: 5000, silverSponsorsCount: 2, silverPrice: 1000, bronzeSponsorsCount: 0, bronzePrice: 0 }).totalSponsorRevenue, 7000);
  assert.equal(np.calcRecurringDonorLtv({ monthlyGift: 50, avgRetentionMonths: 20, processingFeePct: 0 }).grossLifetimeValue, 1000);
  assert.equal(np.calcCommunitySupplyKits({ donorBudget: 550, kitItemCost: 10, packagingOverheadPct: 10 }).totalCompleteKits, 50);

  assert.equal(hc.calc3dPrintFilamentCost({ modelGrams: 100, spoolPrice: 20, spoolWeightGrams: 1000, printHours: 2, printerWatts: 100, electricityRatePerKwh: 0.5, failWastePct: 0 }).totalPrintCost, 2.1);
  assert.equal(hc.calcYarnYardageSkeins({ projectTotalYards: 400, yardsPerSkein: 200, pricePerSkein: 10, safetyBufferPct: 0 }).skeinsToBuy, 2);
  assert.ok(hc.calcQuiltBindingBacking({ quiltWidthIn: 40, quiltLengthIn: 40, backingOverhangIn: 2, bindingStripWidthIn: 2.5, fabricWidthIn: 42 }).bindingStrips > 0);
  assert.equal(hc.calcResinHardenerRatio({ moldVolumeMl: 100, partARatio: 2, partBRatio: 1, wasteExtraPct: 0 }).partAResinMl, 66.7);
  assert.equal(hc.calcAquariumVolumeHeater({ lengthCm: 100, widthCm: 40, waterHeightCm: 50, targetRiseCelsius: 8 }).volumeLiters, 200);
  assert.equal(hc.calcPhotoNdFilterShutter({ baseShutterSeconds: 0.25, ndStops: 4 }).newShutterSeconds, 4);
  assert.equal(hc.calcLaserCutMaterialCost({ sheetWidthMm: 100, sheetHeightMm: 100, sheetCost: 20, partAreaSqMm: 2500, kerfWasteFactorPct: 0, laserMinutes: 10, ratePerMinute: 0.5 }).totalPartCost, 10);
  assert.equal(hc.calcLumberBoardFeet({ thicknessInches: 2, widthInches: 6, lengthFeet: 10, boardCount: 3, pricePerBoardFoot: 5 }).estimatedLumberCost, 150);
  assert.equal(hc.calcKilnFiringElectricity({ kilnVolts: 200, kilnAmps: 25, firingHours: 4, avgDutyCyclePct: 50, ratePerKwh: 0.2 }).firingElectricityCost, 2);
  assert.equal(hc.calcCandleWaxFragrance({ totalCandleWeightGrams: 1100, fragranceLoadPct: 10 }).waxWeightGrams, 1000);

  assert.equal(mc.calcScientificTrigLog({ value: 30, angleUnit: 'deg' }).sin, 0.5);
  assert.equal(mc.calcFractionOperations({ num1: 1, den1: 4, operator: '+', num2: 1, den2: 4 }).simplifiedFraction, '1/2');
  assert.match(mc.solveQuadraticEquation({ a: 1, b: -5, c: 6 }).rootsSummary, /3\.0000.*2\.0000/);
  assert.equal(mc.solveMatrix2x2({ m11: 4, m12: 7, m21: 2, m22: 6 }).determinant, 10);
  assert.equal(mc.solveRatioProportion({ a: 16, b: 9, targetA: 1920 }).solvedB, 1080);
  assert.deepEqual(mc.calcGcdLcmPrimes({ firstInt: 12, secondInt: 18 }), { gcd: 6, lcm: 36, firstIntFactors: '2 × 2 × 3' });
  assert.equal(mc.calcStatisticsSpread({ dataset: '10, 20, 30' }).mean, 20);
  assert.deepEqual(mc.calcPermutationsCombinations({ n: 5, r: 2 }), { permutationsNpr: 20, combinationsNcr: 10 });

  // Edge guards
  assert.throws(() => re.calcDscrRatio({ annualNoi: 1000, annualDebtService: 0 }));
  assert.throws(() => mc.calcFractionOperations({ num1: 1, den1: 0, operator: '+', num2: 1, den2: 2 }));
  assert.throws(() => lg.calcStatutoryNoticeDeadline({ serviceDate: 'invalid', noticeDays: 10 }));
});
