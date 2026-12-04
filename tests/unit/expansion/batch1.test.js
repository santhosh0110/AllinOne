import test from 'node:test';
import assert from 'node:assert/strict';
import * as pdl from '../../../js/logic/expansion/personal-daily-life.js';
import * as hm from '../../../js/logic/expansion/home-management.js';
import * as kf from '../../../js/logic/expansion/kitchen-food.js';
import * as sh from '../../../js/logic/expansion/shopping.js';
import * as pf from '../../../js/logic/expansion/personal-finance.js';

test('Batch 1: Personal Daily Life (10 tools)', () => {
  assert.equal(pdl.calcHabitStreak({ completedDays: 24, totalDays: 30, targetStreak: 66 }).rate, 80);
  assert.equal(pdl.calcSleepCycles({ mode: 'wake', time: '07:00', fallAsleepMinutes: 15 }).cycles.length, 3);
  assert.equal(pdl.planMorningRoutine({ departTime: '08:30', prepMinutes: 30, breakfastMinutes: 20, commuteMinutes: 25, bufferMinutes: 10 }).wakeUpTime, '07:05');
  assert.ok(pdl.calcWaterIntake({ weightKg: 70, exerciseMinutes: 30 }).liters > 2.5);
  assert.equal(pdl.calcCommuteTime({ oneWayMinutes: 30, daysPerWeek: 5, weeksPerYear: 48 }).yearlyHours, 240);
  assert.equal(pdl.estimateScreenTime({ dailyHours: 4, years: 10 }).hoursPerYear, 1460);
  assert.equal(pdl.generateChoreRotation({ membersText: 'A, B', choresText: 'C1, C2', weeks: 2 }).schedule.length, 2);
  assert.ok(pdl.generatePackingList({ days: 3, climate: 'cold', businessTrip: true }).items.length >= 8);
  assert.equal(pdl.calcReadingTime({ totalPages: 200, wordsPerPage: 250, readingWpm: 250, minutesPerDay: 50 }).daysToFinish, 4);
  assert.equal(pdl.scoreDecisionMatrix({ optionAName: 'A', optionBName: 'B' }).winner, 'B');
  assert.equal(pdl.scoreDecisionMatrix({ optionAName: 'A', optionBName: 'B', aCost: 10, aQuality: 10 }).winner, 'A');
});

test('Batch 1: Home Management (10 tools)', () => {
  assert.equal(hm.calcElectricityCost({ watts: 1000, hoursPerDay: 2, ratePerKwh: 0.2 }).monthlyKwh, 60);
  assert.equal(hm.calcRoomArea({ length: 10, width: 12, height: 10, deductionsArea: 40 }).netWallArea, 400);
  assert.equal(hm.calcPaintCoverage({ wallAreaSqFt: 440, coats: 2, coveragePerLiter: 110 }).litersRounded, 8);
  assert.ok(hm.calcAcTonnage({ roomAreaSqFt: 240 }).recommendedBtu >= 6000);
  assert.ok(hm.calcWaterTankVolume({ shape: 'cylinder', diameterOrLength: 1, height: 1 }).liters > 780);
  assert.ok(hm.calcSolarSizing({ monthlyKwh: 450, sunHoursPerDay: 5, panelWatts: 400 }).panelCount >= 8);
  assert.ok(hm.calcLaundryCost({ loadsPerWeek: 4 }).monthlyWaterLiters > 800);
  assert.equal(hm.planFridgeStorage({ item: 'cooked_meat', storageZone: 'fridge', startDate: '2026-12-01' }).useByDate, '2026-12-05');
  assert.ok(hm.estimateMovingBoxes({ bedrooms: 2, householdSize: 2 }).totalBoxes > 30);
  assert.equal(hm.calcRentToIncome({ monthlyNetIncome: 4000, monthlyRent: 1200 }).rentPercent, 30);
});

test('Batch 1: Kitchen & Food (10 tools)', () => {
  assert.equal(kf.scaleRecipe({ originalServings: 4, targetServings: 8, quantity: 150 }).scaledQuantity, 300);
  assert.equal(kf.convertBakingUnit({ amount: 1, fromUnit: 'cup', ingredient: 'all_purpose_flour' }).grams, 120);
  assert.equal(kf.convertOvenTemp({ temp: 200, scale: 'C' }).fahrenheit, 392);
  assert.equal(kf.calcCoffeeRatio({ coffeeGrams: 20, ratio: 15, mode: 'coffeeToWater' }).waterMl, 300);
  assert.equal(kf.calcDoughHydration({ flourGrams: 500, waterGrams: 350, saltGrams: 10, yeastGrams: 5 }).hydrationPercent, 70);
  assert.equal(kf.splitCalorieMacros({ calories: 2000, proteinPct: 30, carbPct: 40, fatPct: 30 }).proteinGrams, 150);
  assert.ok(kf.calcProteinIntake({ weightKg: 70, goal: 'fitness' }).minGrams >= 90);
  assert.equal(kf.calcRoastTime({ weightKg: 2, meatType: 'chicken' }).totalMinutes, 110);
  assert.match(kf.compareGroceryUnitPrice({ priceA: 5, sizeA: 500, priceB: 8, sizeB: 1000 }).winner, /Item B/);
  assert.equal(kf.calcPartyFoodQuantity({ guests: 10, hours: 2 }).mainCourseKg, 2.5);
});

test('Batch 1: Shopping (10 tools)', () => {
  assert.equal(sh.calcBuyVsRent({ buyPrice: 500, rentalPerUse: 50, plannedUses: 12, resaleValue: 100 }).breakEvenUses, 8);
  assert.equal(sh.calcBulkSavings({ singlePrice: 5, singleQty: 1, bulkPrice: 40, bulkQty: 10 }).savingsPct, 20);
  assert.equal(sh.splitReverseSalesTax({ grossTotal: 118, taxRatePercent: 18 }).preTax, 100);
  assert.equal(sh.compareInstallmentVsCash({ cashPrice: 1000, downPayment: 100, monthlyPayment: 100, months: 10, processingFee: 50 }).extraCost, 150);
  assert.equal(sh.calcCostPerWear({ itemPrice: 120, wearsPerMonth: 5, monthsUsed: 12 }).costPerWear, 2);
  assert.equal(sh.calcPricePerArea({ totalPrice: 200, width: 5, length: 8 }).pricePerUnit, 5);
  assert.equal(sh.calcLoyaltyPointsValue({ pointsBalance: 20000, cashValueAmount: 100, pointsRequired: 10000 }).totalBalanceValue, 200);
  assert.equal(sh.estimateCustomsDuty({ itemValue: 100, shippingCost: 0, dutyPercent: 10, vatPercent: 10 }).landedTotal, 121);
  assert.equal(sh.calcStackedCoupons({ originalPrice: 100, firstDiscountPct: 20, secondDiscountPct: 10, fixedVoucher: 0, cashbackPct: 0 }).checkoutPrice, 72);
  assert.equal(sh.auditSubscriptions({ monthly1: 10, monthly2: 10, monthly3: 0, yearlySubs: 120 }).annualTotal, 360);
});

test('Batch 1: Personal Finance (10 tools)', () => {
  assert.equal(pf.calcEmergencyFund({ monthlyExpenses: 2000, monthsCovered: 6, currentSavings: 6000, monthlyContribution: 1000 }).monthsToGoal, 6);
  assert.ok(pf.calcDebtPayoff({ balance: 1000, aprPercent: 0, monthlyPayment: 200 }).months === 5);
  assert.equal(pf.calcNetWorth({ cashAndSavings: 10000, investments: 20000, property: 0, mortgagesAndLoans: 5000, creditCardDebt: 0 }).netWorth, 25000);
  assert.equal(pf.calcInflationImpact({ currentAmount: 100, annualInflationPct: 10, years: 1 }).futureEquivalentCost, 110);
  assert.equal(pf.calcFireNumber({ annualExpenses: 40000, safeWithdrawalPct: 4, currentPortfolio: 500000 }).fireTarget, 1000000);
  assert.equal(pf.calcRuleOf72({ annualReturnPct: 8 }).yearsToDouble72, 9);
  assert.equal(pf.calcBudget503020({ monthlyNetIncome: 1000 }).needs50, 500);
  assert.equal(pf.calcCreditCardPayoff({ balance: 500, aprPercent: 0, monthlyPayment: 100 }).months, 5);
  assert.ok(pf.calcStepUpSip({ initialMonthlySip: 100, stepUpPctPerYear: 10, annualReturnPct: 10, years: 5 }).projectedCorpus > 7000);
  assert.equal(pf.calcTrueHourlyWage({ weeklyTakeHomePay: 1000, weeklyWorkHours: 40, weeklyCommuteHours: 10, weeklyWorkExpenses: 0 }).trueHourly, 20);
});
