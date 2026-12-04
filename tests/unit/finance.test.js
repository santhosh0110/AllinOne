import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLoanEmi,
  calculateGst,
  calculateSalary,
  calculateSavings,
  calculateTip
} from '../../js/logic/finance.js';

test('Loan EMI Calculator: standard and 0% interest loans', () => {
  const res = calculateLoanEmi({ principal: 500000, annualRate: 8.5, tenureMonths: 60 });
  assert.equal(res.emi, 10258.27);
  assert.equal(res.schedule.length, 60);
  assert.equal(res.schedule[59].balance, 0);

  const zeroRate = calculateLoanEmi({ principal: 12000, annualRate: 0, tenureMonths: 12 });
  assert.equal(zeroRate.emi, 1000);
  assert.equal(zeroRate.totalInterest, 0);
  assert.throws(() => calculateLoanEmi({ principal: 0, annualRate: 8, tenureMonths: 12 }), /greater than 0/i);
});

test('GST Calculator: add and remove GST', () => {
  const added = calculateGst({ amount: 1000, ratePercent: 18, mode: 'add' });
  assert.equal(added.taxAmount, 180);
  assert.equal(added.totalAmount, 1180);

  const removed = calculateGst({ amount: 1180, ratePercent: 18, mode: 'remove' });
  assert.equal(removed.baseAmount, 1000);
  assert.equal(removed.taxAmount, 180);
});

test('Salary Calculator: monthly/annual conversion and deductions', () => {
  const res = calculateSalary({ grossAmount: 600000, period: 'annual', deductionPercent: 10, fixedAnnualDeduction: 12000 });
  assert.equal(res.monthlyGross, 50000);
  assert.equal(res.annualDeduction, 72000);
  assert.equal(res.monthlyTakeHome, 44000);
});

test('Savings Calculator: zero and positive interest projections', () => {
  const noInt = calculateSavings({ initialAmount: 1000, monthlyContribution: 100, years: 1, annualRate: 0 });
  assert.equal(noInt.projectedBalance, 2200);
  assert.equal(noInt.interestEarned, 0);

  const withInt = calculateSavings({ initialAmount: 10000, monthlyContribution: 2000, years: 5, annualRate: 6 });
  assert.ok(withInt.projectedBalance > withInt.totalContributions);
});

test('Tip Calculator: split calculation and validation', () => {
  const res = calculateTip({ billAmount: 1500, tipPercent: 10, people: 3 });
  assert.equal(res.tipAmount, 150);
  assert.equal(res.totalAmount, 1650);
  assert.equal(res.perPersonAmount, 550);
  assert.throws(() => calculateTip({ billAmount: 100, tipPercent: 10, people: 0 }), /at least 1/i);
});
