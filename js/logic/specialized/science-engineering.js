/**
 * Pure domain logic for Science & Engineering (12 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function solveOhmsLaw({ voltage = 12, resistanceOhms = 240 }) {
  const v = reqNum(voltage, 'Voltage (V)', { min: 0, max: 1e9 });
  const r = reqNum(resistanceOhms, 'Resistance (Ω)', { min: 0.0001, max: 1e12 });
  const currentAmps = v / r;
  const powerWatts = v * currentAmps;
  return {
    currentAmps: Number(currentAmps.toFixed(6)),
    currentMilliAmps: Number((currentAmps * 1000).toFixed(3)),
    powerWatts: Number(powerWatts.toFixed(6))
  };
}

export function calcResistorNetwork({ r1 = 100, r2 = 220, r3 = 330 }) {
  const a = reqNum(r1, 'Resistor R1 (Ω)', { min: 0.001, max: 1e12 });
  const b = reqNum(r2, 'Resistor R2 (Ω)', { min: 0.001, max: 1e12 });
  const c = reqNum(r3, 'Resistor R3 (Ω)', { min: 0, max: 1e12 });
  const seriesOhms = a + b + c;
  const invSum = 1 / a + 1 / b + (c > 0 ? 1 / c : 0);
  const parallelOhms = 1 / invSum;
  return {
    seriesOhms: Number(seriesOhms.toFixed(3)),
    parallelOhms: Number(parallelOhms.toFixed(3)),
    ratioSeriesToParallel: Number((seriesOhms / parallelOhms).toFixed(2))
  };
}

export function calcMolarityDilution({ c1 = 2.0, v1Ml = 25, c2 = 0.5 }) {
  const initC = reqNum(c1, 'Stock concentration C1 (M)', { min: 0.0001, max: 100 });
  const initV = reqNum(v1Ml, 'Stock volume V1 (mL)', { min: 0.0001, max: 1e8 });
  const targetC = reqNum(c2, 'Target concentration C2 (M)', { min: 0.0001, max: initC });
  const finalVolumeMl = (initC * initV) / targetC;
  const solventToAddMl = finalVolumeMl - initV;
  return {
    finalVolumeMl: Number(finalVolumeMl.toFixed(3)),
    solventToAddMl: Number(solventToAddMl.toFixed(3)),
    dilutionFactor: Number((initC / targetC).toFixed(2))
  };
}

export function solveIdealGasLaw({ moles = 1, tempKelvin = 298.15, volumeLiters = 24.465 }) {
  const R = 0.082057366;
  const n = reqNum(moles, 'Amount (mol)', { min: 0.0001, max: 1e8 });
  const t = reqNum(tempKelvin, 'Temperature (K)', { min: 0.01, max: 1e6 });
  const v = reqNum(volumeLiters, 'Volume (L)', { min: 0.0001, max: 1e9 });
  const pressureAtm = (n * R * t) / v;
  const pressureKpa = pressureAtm * 101.325;
  return {
    pressureAtm: Number(pressureAtm.toFixed(4)),
    pressureKpa: Number(pressureKpa.toFixed(2)),
    tempCelsius: Number((t - 273.15).toFixed(2))
  };
}

export function calcKinematicsMotion({ initialVelocity = 0, acceleration = 9.81, timeSeconds = 3 }) {
  const u = reqNum(initialVelocity, 'Initial velocity u (m/s)', { min: -1e7, max: 1e7 });
  const a = reqNum(acceleration, 'Acceleration a (m/s²)', { min: -1e6, max: 1e6 });
  const t = reqNum(timeSeconds, 'Time t (s)', { min: 0, max: 1e7 });
  const finalVelocity = u + a * t;
  const displacement = u * t + 0.5 * a * t * t;
  return {
    finalVelocityMs: Number(finalVelocity.toFixed(3)),
    displacementMeters: Number(displacement.toFixed(3)),
    avgVelocityMs: Number(((u + finalVelocity) / 2).toFixed(3))
  };
}

export function calcProjectileTrajectory({ launchSpeedMs = 25, angleDeg = 45, gravity = 9.80665 }) {
  const v = reqNum(launchSpeedMs, 'Launch speed (m/s)', { min: 0.01, max: 1e6 });
  const ang = reqNum(angleDeg, 'Launch angle (deg)', { min: 0.1, max: 89.9 });
  const g = reqNum(gravity, 'Gravity (m/s²)', { min: 0.1, max: 500 });
  const rad = (ang * Math.PI) / 180;
  const vx = v * Math.cos(rad);
  const vy = v * Math.sin(rad);
  const flightTime = (2 * vy) / g;
  const maxHeight = (vy * vy) / (2 * g);
  const rangeMeters = vx * flightTime;
  return {
    rangeMeters: Number(rangeMeters.toFixed(2)),
    maxHeightMeters: Number(maxHeight.toFixed(2)),
    flightTimeSeconds: Number(flightTime.toFixed(2))
  };
}

export function calcDensityMassVolume({ massGrams = 500, volumeCm3 = 64 }) {
  const m = reqNum(massGrams, 'Mass (g)', { min: 0.0001, max: 1e12 });
  const v = reqNum(volumeCm3, 'Volume (cm³)', { min: 0.0001, max: 1e12 });
  const densityGCm3 = m / v;
  return {
    densityGCm3: Number(densityGCm3.toFixed(4)),
    densityKgM3: Number((densityGCm3 * 1000).toFixed(2)),
    waterBuoyancy: densityGCm3 < 1 ? 'Floats in water' : densityGCm3 === 1 ? 'Neutral buoyancy' : 'Sinks in water'
  };
}

export function calcMechanicalEnergy({ massKg = 10, velocityMs = 8, heightMeters = 5, gravity = 9.80665 }) {
  const m = reqNum(massKg, 'Mass (kg)', { min: 0, max: 1e12 });
  const v = reqNum(velocityMs, 'Speed (m/s)', { min: 0, max: 1e8 });
  const h = reqNum(heightMeters, 'Height (m)', { min: 0, max: 1e9 });
  const g = reqNum(gravity, 'Gravity (m/s²)', { min: 0, max: 500 });
  const kineticJoules = 0.5 * m * v * v;
  const potentialJoules = m * g * h;
  return {
    kineticJoules: Number(kineticJoules.toFixed(2)),
    potentialJoules: Number(potentialJoules.toFixed(2)),
    totalMechanicalJoules: Number((kineticJoules + potentialJoules).toFixed(2))
  };
}

export function calcWavelengthPhoton({ wavelengthNm = 550 }) {
  const c = 299792458;
  const h = 6.62607015e-34;
  const eV = 1.602176634e-19;
  const nm = reqNum(wavelengthNm, 'Wavelength (nm)', { min: 0.001, max: 1e12 });
  const lambdaM = nm * 1e-9;
  const freqHz = c / lambdaM;
  const energyEv = (h * freqHz) / eV;
  let band = 'Visible / Other';
  if (nm < 380) band = 'Ultraviolet / X-Ray';
  else if (nm <= 750) band = 'Visible Spectrum';
  else band = 'Infrared / Radio';
  return {
    frequencyThz: Number((freqHz / 1e12).toFixed(3)),
    photonEnergyEv: Number(energyEv.toFixed(4)),
    spectrumBand: band
  };
}

export function calcPhHydronium({ ph = 7.4 }) {
  const val = reqNum(ph, 'Solution pH', { min: 0, max: 14 });
  const poh = 14 - val;
  const hPlus = Math.pow(10, -val);
  const ohMinus = Math.pow(10, -poh);
  const nature = val < 6.99 ? 'Acidic' : val > 7.01 ? 'Basic / Alkaline' : 'Neutral';
  return {
    poh: Number(poh.toFixed(2)),
    hPlusMolar: hPlus.toExponential(3),
    ohMinusMolar: ohMinus.toExponential(3),
    nature
  };
}

export function calcReynoldsNumber({ densityKgM3 = 998, velocityMs = 1.8, diameterMeters = 0.05, viscosityPas = 0.001 }) {
  const rho = reqNum(densityKgM3, 'Fluid density (kg/m³)', { min: 0.01, max: 30000 });
  const v = reqNum(velocityMs, 'Flow velocity (m/s)', { min: 0, max: 1e5 });
  const d = reqNum(diameterMeters, 'Pipe diameter (m)', { min: 0.0001, max: 100 });
  const mu = reqNum(viscosityPas, 'Dynamic viscosity (Pa·s)', { min: 1e-7, max: 1000 });
  const re = (rho * v * d) / mu;
  const regime = re < 2300 ? 'Laminar Flow (Re < 2,300)' : re <= 4000 ? 'Transitional Flow' : 'Turbulent Flow (Re > 4,000)';
  return {
    reynoldsNumber: Math.round(re),
    flowRegime: regime
  };
}

export function calcDecibelGainRatio({ ratio = 10, quantityType = 'power' }) {
  const r = reqNum(ratio, 'Linear output/input ratio', { min: 1e-9, max: 1e12 });
  const mult = quantityType === 'amplitude' ? 20 : 10;
  const db = mult * Math.log10(r);
  return {
    decibelsDb: Number(db.toFixed(3)),
    basis: quantityType === 'amplitude' ? '20·log10(V2/V1) Amplitude/Field' : '10·log10(P2/P1) Power'
  };
}
