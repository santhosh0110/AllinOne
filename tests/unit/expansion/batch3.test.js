import test from 'node:test';
import assert from 'node:assert/strict';
import * as fs from '../../../js/logic/expansion/fitness-sports.js';
import * as fc from '../../../js/logic/expansion/family-children.js';
import * as ec from '../../../js/logic/expansion/events-celebrations.js';
import * as cw from '../../../js/logic/expansion/communication-writing.js';
import * as dt from '../../../js/logic/expansion/digital-technology.js';

test('Batch 3: Fitness & Sports (10 tools)', () => {
  assert.equal(fs.calcRunningPace({ distanceKm: 10, minutes: 50 }).pacePerKm, '5:00');
  assert.equal(fs.calcOneRepMax({ weightLifted: 100, reps: 1 }).epley1Rm, 100);
  assert.ok(fs.calcHeartRateZones({ age: 30, restingHr: 60 }).maxHr === 187);
  assert.equal(fs.calcCyclingWattsKg({ ftpWatts: 280, weightKg: 70 }).wattsPerKg, 4);
  assert.ok(fs.calcCaloriesBurnedMet({ met: 8, weightKg: 70, durationMinutes: 30 }).calories > 250);
  assert.ok(fs.estimateVo2MaxCooper({ distanceMeters: 2400 }).vo2Max > 40);
  assert.ok(fs.calcDotsStrengthScore({ bodyWeightKg: 80, totalLiftedKg: 500, sex: 'male' }).dotsScore > 300);
  assert.equal(fs.calcSwimCssPace({ time400mSeconds: 400, time200mSeconds: 180 }).cssSeconds, 110);
  assert.ok(fs.calcStepsDistance({ steps: 10000, heightCm: 175 }).distanceKm > 7);
  assert.ok(fs.calcRaceHydration({ preWeightKg: 70, postWeightKg: 69, fluidDrunkMl: 500, durationHours: 1 }).sweatRateLPerHr === 1.5);
});

test('Batch 3: Family & Children (10 tools)', () => {
  assert.equal(fc.calcBabyFeeding({ babyWeightKg: 6, feedingsPerDay: 6 }).perFeedMl, 150);
  assert.equal(fc.calcDiaperBudget({ diapersPerDay: 10, pricePerDiaper: 0.2 }).monthlyCount, 300);
  assert.equal(fc.predictChildHeight({ fatherCm: 180, motherCm: 160, childSex: 'boy' }).predictedCm, 176.5);
  assert.equal(fc.calcKidsAllowance({ pointsEarned: 20, ratePerPoint: 1, savePercent: 25 }).savingsAmount, 5);
  assert.ok(fc.pickScreenFreeActivity({ ageGroup: 'young', setting: 'indoor' }, () => 0).activity.length > 5);
  assert.ok(fc.estimateCollegeSavings({ childAge: 8, targetAge: 18, goalAmount: 24000, currentSaved: 0, annualReturnPct: 0 }).monthlyNeeded === 200);
  assert.ok(fc.balanceFamilyChores({ totalWeeklyMinutes: 200, adults: 2, teens: 0, kids: 0 }).adultMinutes === 100);
  assert.equal(fc.calcBabysitterPay({ hours: 4, baseHourlyRate: 20, extraChildren: 1, extraChildHourly: 5 }).totalPay, 100);
  assert.ok(fc.calcChildGrowthSummary({ ageMonths: 48, weightKg: 16, heightCm: 100 }).bmi === 16);
  assert.equal(fc.planSchoolSupplyBudget({ students: 3, backpackCost: 20, stationeryCost: 30, uniformCost: 50 }).totalBudget, 300);
});

test('Batch 3: Events & Celebrations (10 tools)', () => {
  assert.equal(ec.allocateEventBudget({ totalBudget: 1000 }).venueAndCatering45, 450);
  assert.equal(ec.planWeddingSeating({ totalGuests: 85, seatsPerTable: 10 }).tablesNeeded, 9);
  assert.equal(ec.estimateRsvpHeadcount({ localInvited: 100, outOfTownInvited: 0, bufferPct: 0 }).expectedAttendees, 85);
  assert.equal(ec.calcCakeServings({ tier1Inches: 6, tier2Inches: 8, tier3Inches: 0, shape: 'round' }).totalServings, 36);
  assert.equal(ec.calcPartyDrinksIce({ guests: 10, hours: 2 }).drinks, 30);
  const santa = ec.generateSecretSanta({ namesText: 'A, B, C, D' });
  assert.equal(santa.length, 4);
  assert.ok(santa.every((p) => p.giver !== p.receiver));
  assert.equal(ec.planEventMilestones({ eventDate: '2026-12-25' }).length, 4);
  assert.equal(ec.calcVenueCapacity({ floorAreaSqFt: 800, layout: 'theater' }).maxGuests, 100);
  assert.equal(ec.calcCateringPerHead({ menuPerGuest: 100, guests: 10, serviceFeePct: 10, taxPct: 10 }).grandTotal, 1210);
  assert.ok(ec.findBirthdayMilestones({ dobIso: '2000-01-01' }).day10000.startsWith('2027-'));
});

test('Batch 3: Communication & Writing (10 tools)', () => {
  assert.equal(cw.generateSeoSlug({ title: 'Hello, EverydayKit 2.0!' }).slug, 'hello-everydaykit-2-0');
  assert.equal(cw.calcSpeechDuration({ textOrWords: '270', wpm: 135 }).totalMinutes, 2);
  assert.equal(cw.analyzeEmailSubject({ subject: 'FREE!!! Urgent offer' }).triggersFound.length >= 2, true);
  assert.equal(cw.capitalizeHeadline({ headline: 'the guide to the galaxy' }).formatted, 'The Guide to the Galaxy');
  assert.equal(cw.checkPalindromeAnagram({ textA: 'Race car', textB: 'car race' }).isPalindrome, true);
  assert.equal(cw.checkPalindromeAnagram({ textA: 'listen', textB: 'silent' }).isAnagram, true);
  assert.equal(cw.analyzeKeywordDensity({ text: 'code clean code fast', ignoreStopWords: true }).top[0].word, 'code');
  assert.equal(cw.translateMorse({ input: 'SOS', mode: 'encode' }).output, '... --- ...');
  assert.equal(cw.translateMorse({ input: '... --- ...', mode: 'decode' }).output, 'SOS');
  assert.match(cw.convertToNatoPhonetic({ text: 'AB' }).output, /Alfa · Bravo/);
  assert.equal(cw.generateLoremIpsum({ paragraphs: 2, sentencesPerParagraph: 2 }).output.split('\n\n').length, 2);
  assert.equal(cw.batchFindReplace({ text: 'hi world', findText: 'world', replaceText: 'kit' }).output, 'hi kit');
});

test('Batch 3: Digital & Technology (10 tools)', () => {
  assert.equal(dt.calcDownloadTime({ fileSizeValue: 1, fileSizeUnit: 'GB', speedMbps: 100 }).seconds, 80);
  assert.equal(dt.convertDataStorage({ value: 1, unit: 'KB' }).bytes, 1000);
  assert.equal(dt.solveAspectRatio({ width: 1920, height: 1080, targetWidth: 1280 }).scaledHeight, 720);
  assert.ok(dt.calcDisplayPpi({ widthPx: 2560, heightPx: 1440, diagonalInches: 27 }).ppi > 108);
  assert.equal(dt.convertColorAndContrast({ hex: '#000000', compareHex: '#FFFFFF' }).contrastRatio, 21);
  assert.equal(dt.calcIpv4Subnet({ ip: '192.168.1.50', cidr: 24 }).network, '192.168.1.0');
  assert.equal(dt.calcChmodPermissions({}).octal, '755');
  assert.match(dt.explainCronExpression({ expression: '0 9 * * 1-5' }).summary, /minute "0"/);
  assert.equal(dt.stripMarkdownToPlain({ markdown: '# Title\n\n**Bold** [link](https://a.com)' }).links.length, 1);
  assert.equal(dt.convertCsvToJson({ csv: 'a,b\n1,2' }).count, 1);
});
