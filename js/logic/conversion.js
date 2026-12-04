/**
 * Pure logic for Category 6: Travel & Conversion (Zero DOM dependencies).
 */

function cleanFloat(n, precision = 8) {
  if (!Number.isFinite(n)) return n;
  return Number(n.toPrecision(precision));
}

export function calculateFuelCost({ distance, mileage, fuelPrice, roundTrip = false }) {
  const dist = Number(distance);
  const eff = Number(mileage);
  const price = Number(fuelPrice);

  if (!Number.isFinite(dist) || dist < 0) throw new Error('Distance must be 0 or greater.');
  if (!Number.isFinite(eff) || eff <= 0) throw new Error('Vehicle mileage must be greater than 0.');
  if (!Number.isFinite(price) || price < 0) throw new Error('Fuel price must be 0 or greater.');

  const totalDistance = roundTrip ? dist * 2 : dist;
  const fuelRequired = totalDistance / eff;
  const totalCost = fuelRequired * price;

  return {
    totalDistance: Number(totalDistance.toFixed(2)),
    fuelRequired: Number(fuelRequired.toFixed(3)),
    totalCost: Number(totalCost.toFixed(2))
  };
}

const DISTANCE_FACTORS_IN_METERS = {
  km: 1000,
  mi: 1609.344,
  m: 1,
  ft: 0.3048,
  yd: 0.9144
};

export function convertDistance(value, fromUnit) {
  const num = Number(value);
  if (!Number.isFinite(num)) throw new Error('Enter a valid distance value.');
  const factor = DISTANCE_FACTORS_IN_METERS[fromUnit];
  if (!factor) throw new Error('Unsupported distance unit.');
  const meters = num * factor;

  const out = {};
  for (const [unit, uFactor] of Object.entries(DISTANCE_FACTORS_IN_METERS)) {
    out[unit] = cleanFloat(meters / uFactor, 8);
  }
  return out;
}

const WEIGHT_FACTORS_IN_GRAMS = {
  kg: 1000,
  g: 1,
  lb: 453.59237,
  oz: 28.349523125
};

export function convertWeight(value, fromUnit) {
  const num = Number(value);
  if (!Number.isFinite(num)) throw new Error('Enter a valid weight value.');
  const factor = WEIGHT_FACTORS_IN_GRAMS[fromUnit];
  if (!factor) throw new Error('Unsupported weight unit.');
  const grams = num * factor;

  const out = {};
  for (const [unit, uFactor] of Object.entries(WEIGHT_FACTORS_IN_GRAMS)) {
    out[unit] = cleanFloat(grams / uFactor, 8);
  }
  return out;
}

export function convertTemperature(value, fromUnit) {
  const num = Number(value);
  if (!Number.isFinite(num)) throw new Error('Enter a valid temperature.');

  let celsius;
  if (fromUnit === 'C') celsius = num;
  else if (fromUnit === 'F') celsius = (num - 32) * (5 / 9);
  else if (fromUnit === 'K') celsius = num - 273.15;
  else throw new Error('Unsupported temperature unit.');

  if (celsius < -273.15 - 1e-9) {
    throw new Error('Temperature cannot be below absolute zero (-273.15 °C / 0 K).');
  }

  return {
    C: Number(celsius.toFixed(4)),
    F: Number((celsius * (9 / 5) + 32).toFixed(4)),
    K: Number((celsius + 273.15).toFixed(4))
  };
}

const LENGTH_FACTORS_IN_METERS = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  km: 1000,
  in: 0.0254,
  ft: 0.3048,
  yd: 0.9144,
  mi: 1609.344
};

export function convertLength(value, fromUnit) {
  const num = Number(value);
  if (!Number.isFinite(num)) throw new Error('Enter a valid length value.');
  const factor = LENGTH_FACTORS_IN_METERS[fromUnit];
  if (!factor) throw new Error('Unsupported length unit.');
  const meters = num * factor;

  const out = {};
  for (const [unit, uFactor] of Object.entries(LENGTH_FACTORS_IN_METERS)) {
    out[unit] = cleanFloat(meters / uFactor, 8);
  }
  return out;
}
