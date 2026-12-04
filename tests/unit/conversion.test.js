import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateFuelCost,
  convertDistance,
  convertWeight,
  convertTemperature,
  convertLength
} from '../../js/logic/conversion.js';

test('Fuel Cost Calculator: one-way and round-trip', () => {
  const oneWay = calculateFuelCost({ distance: 240, mileage: 16, fuelPrice: 100, roundTrip: false });
  assert.equal(oneWay.fuelRequired, 15);
  assert.equal(oneWay.totalCost, 1500);

  const roundTrip = calculateFuelCost({ distance: 240, mileage: 16, fuelPrice: 100, roundTrip: true });
  assert.equal(roundTrip.totalDistance, 480);
  assert.equal(roundTrip.totalCost, 3000);
  assert.throws(() => calculateFuelCost({ distance: 100, mileage: 0, fuelPrice: 100 }), /greater than 0/i);
});

test('Distance, Weight, and Length Converters: unit accuracy', () => {
  const dist = convertDistance(1, 'km');
  assert.equal(dist.m, 1000);
  assert.ok(Math.abs(dist.mi - 0.62137119) < 1e-6);

  const wt = convertWeight(1, 'kg');
  assert.equal(wt.g, 1000);
  assert.ok(Math.abs(wt.lb - 2.2046226) < 1e-5);

  const len = convertLength(1, 'ft');
  assert.ok(Math.abs(len.in - 12) < 1e-6);
  assert.ok(Math.abs(len.cm - 30.48) < 1e-6);
});

test('Temperature Converter: C/F/K and absolute zero guard', () => {
  const boil = convertTemperature(100, 'C');
  assert.equal(boil.F, 212);
  assert.equal(boil.K, 373.15);

  const freeze = convertTemperature(32, 'F');
  assert.equal(freeze.C, 0);

  assert.throws(() => convertTemperature(-300, 'C'), /absolute zero/i);
  assert.throws(() => convertTemperature(-1, 'K'), /absolute zero/i);
});
