import test from 'node:test';
import assert from 'node:assert/strict';
import * as op from '../../../js/logic/expansion/office-productivity.js';
import * as ed from '../../../js/logic/expansion/education.js';
import * as tr from '../../../js/logic/expansion/travel-tourism.js';
import * as vt from '../../../js/logic/expansion/vehicle-transport.js';
import * as hw from '../../../js/logic/expansion/health-wellness.js';

test('Batch 2: Office & Productivity (10 tools)', () => {
  assert.equal(op.calcMeetingCost({ attendees: 4, avgHourlyRate: 50, durationMinutes: 60, meetingsPerMonth: 2 }).monthlyCost, 400);
  assert.equal(op.calcTimesheetHours({ mon: 8, tue: 8, wed: 8, thu: 8, fri: 10, hourlyRate: 20, regularCap: 40, overtimeMult: 1.5 }).grossPay, 860);
  assert.match(op.sortEisenhowerTask({ urgent: false, important: true }).quadrant, /Schedule/);
  assert.ok(op.calcSlaDowntime({ uptimePercent: 99.9 }).monthlyDowntime.includes('m'));
  assert.equal(op.calcPertEstimate({ optimistic: 2, mostLikely: 4, pessimistic: 12 }).expected, 5);
  assert.equal(op.calcTeamCapacity({ members: 4, sprintWorkdays: 10, hoursPerDay: 6, ptoDaysTotal: 0 }).netHours, 240);
  assert.equal(op.calcAutomationRoi({ manualMinutesPerRun: 30, runsPerWeek: 4, setupHours: 4 }).breakEvenWeeks, 2);
  assert.ok(op.findTimezoneOverlap({ offsetA: 0, offsetB: 1, startHour: 9, endHour: 17 }).overlapHours === 7);
  assert.equal(op.calcWorkdayDeadline({ startDate: '2026-12-04', businessDays: 1 }).deadlineDate, '2026-12-07'); // skips Sat/Sun
  assert.equal(op.calcFocusRatio({ totalWorkHours: 40, meetingHours: 10, meetingCount: 5 }).deepPct, 75);
});

test('Batch 2: Education (10 tools)', () => {
  assert.equal(ed.calcGpaCgpa({ prevCgpa: 3.5, prevCredits: 10, c1Grade: 4, c1Credits: 5, c2Grade: 4, c2Credits: 5, c3Grade: 0, c3Credits: 0 }).cumulativeCgpa, 3.75);
  assert.equal(ed.calcGradeNeeded({ currentGrade: 80, targetGrade: 85, finalWeightPct: 50 }).neededScore, 90);
  assert.equal(ed.calcWeightedGrade({ score1: 100, weight1: 50, score2: 80, weight2: 50, score3: 0, weight3: 0 }).weightedPercentage, 90);
  assert.equal(ed.calcAttendanceStatus({ attendedClasses: 30, totalClasses: 40, requiredPct: 75 }).currentPct, 75);
  assert.equal(ed.planStudySchedule({ totalHoursAvailable: 12, daysUntilExam: 4, hardSubjects: 1, easySubjects: 1 }).perHardSubject, 8);
  assert.match(ed.formatApaMlaCitation({ author: 'Turing, A.', year: '1950', title: 'Test' }).apa, /Turing/);
  assert.equal(ed.calcSpacedInterval({ repetition: 3, previousIntervalDays: 6, qualityScore: 2 }).nextIntervalDays, 1);
  assert.ok(ed.analyzeEssayReadability({ text: 'The cat sat on the mat. It was a sunny day.' }).fleschEase > 70);
  assert.equal(ed.planStudyBlocks({ totalStudyMinutes: 50, focusMinutes: 25, breakMinutes: 5 }).blocks, 2);
  assert.equal(ed.calcTuitionNetCost({ annualTuition: 20000, annualFees: 1000, annualScholarship: 6000, years: 4 }).netTotal, 60000);
});

test('Batch 2: Travel & Tourism (10 tools)', () => {
  assert.equal(tr.splitTripBudget({ lodging: 400, transport: 200, food: 200, activities: 0, travelers: 4 }).perPersonShare, 200);
  assert.equal(tr.calcFlightArrival({ departureLocal: '2026-12-04T10:00', flightMinutes: 120, originUtcOffset: 0, destUtcOffset: 2 }).arrivalLocal, '2026-12-04 14:00');
  assert.equal(tr.checkBaggageAllowance({ bag1Kg: 20, bag2Kg: 5, allowanceKg: 23, feePerExtraKg: 10 }).estimatedFee, 20);
  assert.ok(tr.calcFxMarkup({ amountHome: 1000, midMarketRate: 1.0, offeredRate: 0.95, flatFee: 0 }).hiddenCostPct === 5);
  assert.equal(tr.calcHotelStayTotal({ nightlyRate: 100, nights: 2, occupancyTaxPct: 10, resortFeePerNight: 10 }).grandTotal, 240);
  assert.equal(tr.calcRoadTripEta({ distanceKm: 160, avgSpeedKmh: 80, restStopMinutes: 30 }).totalMinutes, 150);
  assert.equal(tr.calcVisaStayDays({ trip1Days: 30, trip2Days: 20, trip3Days: 0, maxAllowedDays: 90 }).remainingDays, 40);
  assert.equal(tr.calcLuggageVolume({ lengthCm: 50, widthCm: 30, depthCm: 20 }).volumeLiters, 30);
  assert.equal(tr.calcAltitudeEffects({ elevationMeters: 3000, seaLevelTempC: 20 }).boilingPointC, 90);
  assert.equal(tr.buildItineraryBuffer({ totalDayHours: 8, activityMinutes: 300, transitMinutes: 60 }).freeBufferMins, 120);
});

test('Batch 2: Vehicle & Transport (10 tools)', () => {
  assert.ok(vt.calcEvCharging({ batteryKwh: 50, currentPct: 20, targetPct: 80, chargerKw: 11, ratePerKwh: 0.2 }).kwhDelivered > 30);
  assert.ok(vt.compareEvVsPetrol({ annualKm: 10000 }).savings > 0);
  assert.ok(vt.calcTireSpeedoError({ oldWidth: 205, oldAspect: 55, oldRim: 16, newWidth: 205, newAspect: 55, newRim: 16, speedShown: 100 }).actualSpeed === 100);
  assert.equal(vt.calcVehicleDepreciation({ purchasePrice: 20000, annualDepreciationPct: 10, years: 1 }).resaleValue, 18000);
  assert.match(vt.compareAutoLeaseVsBuy({ leaseMonthly: 400, leaseDown: 2000, months: 36, loanMonthly: 500, loanDown: 2000, estResaleAfterTerm: 12000 }).verdict, /Buying/);
  assert.equal(vt.solveSpeedPace({ distanceKm: 100, hours: 2 }).kmh, 50);
  assert.ok(Math.abs(vt.convertFuelEconomy({ value: 10, unit: 'l100km' }).kml - 10) < 0.01);
  assert.equal(vt.calcParkingPassBreakEven({ dailyRate: 10, monthlyPassCost: 150, commuteDaysPerMonth: 20 }).breakEvenDays, 15);
  assert.match(vt.checkCargoPayload({ maxPayloadKg: 400, passengersKg: 200, trunkCargoKg: 100, roofLoadKg: 50, roofLimitKg: 75 }).status, /Within/);
  assert.equal(vt.predictServiceDate({ currentKm: 10000, nextServiceKm: 11000, weeklyKm: 500, todayDate: '2026-12-01' }).daysLeft, 14);
});

test('Batch 2: Health & Wellness (10 tools)', () => {
  assert.equal(hw.calcBmi({ weightKg: 70, heightCm: 175 }).category, 'Healthy Weight');
  assert.ok(hw.calcBmrTdee({ sex: 'male', age: 30, weightKg: 70, heightCm: 175, activityMultiplier: 1.55 }).tdee > 2300);
  assert.ok(hw.calcIdealBodyWeight({ sex: 'male', heightCm: 175 }).devineKg > 65);
  assert.ok(hw.calcNavyBodyFat({ sex: 'male', heightCm: 175, neckCm: 38, waistCm: 84 }).bodyFatPercent > 10);
  assert.match(hw.calcWaistToHeight({ waistCm: 80, heightCm: 175 }).status, /Healthy/);
  assert.equal(hw.recommendSleepTarget({ ageYears: 28 }).recommendedRange, '7–9 hours');
  assert.equal(hw.calcCaffeineClearance({ caffeineMg: 200, hoursElapsed: 5, bedtimeTargetMg: 50 }).remainingMg, 100);
  assert.ok(hw.estimateWidmarkBac({ alcoholGrams: 28, weightKg: 70, sex: 'male', hoursSinceFirstDrink: 0 }).bac > 0.05);
  assert.equal(hw.calcDueDate({ lmpDate: '2026-01-01', cycleDays: 28 }).gestationTotalDays, 280);
  assert.equal(hw.calcBreathingCadence({ pattern: 'box', cycles: 5 }).totalSeconds, 80);
});
