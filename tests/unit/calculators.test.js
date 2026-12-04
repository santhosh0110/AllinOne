import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateExpression,
  calculatePercentage,
  calculateAge,
  calculateDateDifference,
  calculateDiscount
} from '../../js/logic/calculators.js';

test('Basic Calculator: arithmetic precedence, decimals, unary minus, division by zero', () => {
  assert.equal(evaluateExpression('2 + 3 * 4'), 14);
  assert.equal(evaluateExpression('(2 + 3) * 4'), 20);
  assert.equal(evaluateExpression('0.1 + 0.2'), 0.3);
  assert.equal(evaluateExpression('-5 + 12.5'), 7.5);
  assert.throws(() => evaluateExpression('10 / 0'), /divide by zero/i);
  assert.throws(() => evaluateExpression(''), /expression/i);
  assert.throws(() => evaluateExpression('2 + alert(1)'), /Unsupported character/i);
});

test('Percentage Calculator: all 4 modes and validation', () => {
  assert.equal(calculatePercentage({ mode: 'percentOf', a: 20, b: 450 }).result, 90);
  assert.equal(calculatePercentage({ mode: 'increase', a: 200, b: 15 }).result, 230);
  assert.equal(calculatePercentage({ mode: 'decrease', a: 200, b: 25 }).result, 150);
  assert.equal(calculatePercentage({ mode: 'difference', a: 100, b: 150 }).result, 40);
  assert.equal(calculatePercentage({ mode: 'difference', a: 50, b: 50 }).result, 0);
  assert.throws(() => calculatePercentage({ mode: 'percentOf', a: 'abc', b: 10 }), /valid numbers/i);
});

test('Age Calculator: leap year and future date rejection', () => {
  const leapRef = new Date(2024, 2, 1); // 2024-03-01 (2024 has Feb 29)
  const leapAge = calculateAge('2000-02-29', leapRef);
  assert.equal(leapAge.years, 24);
  assert.equal(leapAge.months, 0);
  assert.equal(leapAge.days, 1);

  const nonLeapRef = new Date(2026, 2, 1); // 2026-03-01 (non-leap year anniversary)
  const nonLeapAge = calculateAge('2000-02-29', nonLeapRef);
  assert.equal(nonLeapAge.years, 26);
  assert.equal(nonLeapAge.months, 0);
  assert.equal(nonLeapAge.days, 0);

  assert.throws(() => calculateAge('2099-01-01', nonLeapRef), /future/i);
  assert.throws(() => calculateAge('2025-02-30', nonLeapRef), /valid date/i);
});

test('Date Difference Calculator: inclusive vs exclusive and leap year', () => {
  const exc = calculateDateDifference('2024-02-28', '2024-03-01', false);
  assert.equal(exc.totalDays, 2); // 2024 is a leap year!
  const inc = calculateDateDifference('2024-02-28', '2024-03-01', true);
  assert.equal(inc.totalDays, 3);
  const rev = calculateDateDifference('2026-01-10', '2026-01-01', false);
  assert.equal(rev.totalDays, 9);
  assert.equal(rev.reversed, true);
});

test('Discount Calculator: valid prices and boundary bounds', () => {
  const res = calculateDiscount(1200, 25);
  assert.equal(res.discountAmount, 300);
  assert.equal(res.finalPrice, 900);
  assert.equal(calculateDiscount(0, 50).finalPrice, 0);
  assert.throws(() => calculateDiscount(-10, 20), /0 or greater/i);
  assert.throws(() => calculateDiscount(100, 120), /between 0 and 100/i);
});
