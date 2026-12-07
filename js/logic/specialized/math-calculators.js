/**
 * Pure domain logic for 8 Advanced Math & Statistics Calculators (reaches 550 total live tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

function gcd(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function calcScientificTrigLog({ value = 45, angleUnit = 'deg' }) {
  const x = reqNum(value, 'Input value', { min: -1e9, max: 1e9 });
  const rad = angleUnit === 'deg' ? (x * Math.PI) / 180 : x;
  return {
    sin: Number(Math.sin(rad).toFixed(6)),
    cos: Number(Math.cos(rad).toFixed(6)),
    tan: Math.abs(Math.cos(rad)) < 1e-12 ? 'Undefined' : Number(Math.tan(rad).toFixed(6)),
    ln: x > 0 ? Number(Math.log(x).toFixed(6)) : 'Domain > 0',
    log10: x > 0 ? Number(Math.log10(x).toFixed(6)) : 'Domain > 0',
    sqrt: x >= 0 ? Number(Math.sqrt(x).toFixed(6)) : 'Domain >= 0'
  };
}

export function calcFractionOperations({ num1 = 3, den1 = 4, operator = '+', num2 = 2, den2 = 5 }) {
  const a = Math.round(reqNum(num1, 'Numerator 1', { min: -1e7, max: 1e7 }));
  const b = Math.round(reqNum(den1, 'Denominator 1', { min: -1e7, max: 1e7 }));
  const c = Math.round(reqNum(num2, 'Numerator 2', { min: -1e7, max: 1e7 }));
  const d = Math.round(reqNum(den2, 'Denominator 2', { min: -1e7, max: 1e7 }));
  if (b === 0 || d === 0) throw new Error('Denominators cannot be zero.');
  let rn = 0;
  let rd = b * d;
  if (operator === '+') rn = a * d + c * b;
  else if (operator === '-') rn = a * d - c * b;
  else if (operator === '*') rn = a * c;
  else if (operator === '/') {
    if (c === 0) throw new Error('Cannot divide by a zero fraction.');
    rn = a * d;
    rd = b * c;
  } else throw new Error('Unsupported operator.');
  if (rd < 0) {
    rn = -rn;
    rd = -rd;
  }
  const g = gcd(rn, rd);
  const sn = rn === 0 ? 0 : rn / g;
  const sd = rn === 0 ? 1 : rd / g;
  return {
    simplifiedFraction: `${sn}/${sd}`,
    decimalValue: Number((sn / sd).toFixed(6))
  };
}

export function solveQuadraticEquation({ a = 1, b = -5, c = 6 }) {
  const A = reqNum(a, 'Coefficient a', { min: -1e9, max: 1e9 });
  const B = reqNum(b, 'Coefficient b', { min: -1e9, max: 1e9 });
  const C = reqNum(c, 'Coefficient c', { min: -1e9, max: 1e9 });
  if (A === 0) throw new Error('Coefficient a cannot be zero for a quadratic equation.');
  const disc = B * B - 4 * A * C;
  const vertexX = Number((-B / (2 * A)).toFixed(4));
  const vertexY = Number((A * vertexX * vertexX + B * vertexX + C).toFixed(4));
  if (disc > 0) {
    const sq = Math.sqrt(disc);
    return {
      discriminant: Number(disc.toFixed(4)),
      rootType: 'Two Distinct Real Roots',
      rootsSummary: `x₁ = ${((-B + sq) / (2 * A)).toFixed(4)}, x₂ = ${((-B - sq) / (2 * A)).toFixed(4)}`,
      vertex: `(${vertexX}, ${vertexY})`
    };
  }
  if (disc === 0) {
    return {
      discriminant: 0,
      rootType: 'One Repeated Real Root',
      rootsSummary: `x = ${vertexX}`,
      vertex: `(${vertexX}, ${vertexY})`
    };
  }
  const real = (-B / (2 * A)).toFixed(4);
  const imag = (Math.sqrt(-disc) / (2 * Math.abs(A))).toFixed(4);
  return {
    discriminant: Number(disc.toFixed(4)),
    rootType: 'Two Complex Conjugate Roots',
    rootsSummary: `x = ${real} ± ${imag}i`,
    vertex: `(${vertexX}, ${vertexY})`
  };
}

export function solveMatrix2x2({ m11 = 4, m12 = 7, m21 = 2, m22 = 6 }) {
  const a = reqNum(m11, 'Row 1 Col 1', { min: -1e6, max: 1e6 });
  const b = reqNum(m12, 'Row 1 Col 2', { min: -1e6, max: 1e6 });
  const c = reqNum(m21, 'Row 2 Col 1', { min: -1e6, max: 1e6 });
  const d = reqNum(m22, 'Row 2 Col 2', { min: -1e6, max: 1e6 });
  const det = a * d - b * c;
  const trace = a + d;
  if (Math.abs(det) < 1e-12) {
    return { determinant: 0, trace, invertible: 'No (Singular Matrix)', inverseFormatted: 'Does not exist (det = 0)' };
  }
  return {
    determinant: Number(det.toFixed(4)),
    trace: Number(trace.toFixed(4)),
    invertible: 'Yes',
    inverseFormatted: `[[${(d / det).toFixed(4)}, ${(-b / det).toFixed(4)}], [${(-c / det).toFixed(4)}, ${(a / det).toFixed(4)}]]`
  };
}

export function solveRatioProportion({ a = 16, b = 9, targetA = 1920 }) {
  const x1 = reqNum(a, 'Base ratio A', { min: 0.0001, max: 1e9 });
  const y1 = reqNum(b, 'Base ratio B', { min: 0.0001, max: 1e9 });
  const x2 = reqNum(targetA, 'Target A value', { min: -1e9, max: 1e9 });
  const targetB = (x2 * y1) / x1;
  const g = Number.isInteger(x1) && Number.isInteger(y1) ? gcd(x1, y1) : 1;
  return {
    solvedB: Number(targetB.toFixed(4)),
    simplifiedRatio: Number.isInteger(x1) && Number.isInteger(y1) ? `${x1 / g}:${y1 / g}` : `${x1}:${y1}`,
    scaleFactor: Number((x2 / x1).toFixed(4))
  };
}

export function calcGcdLcmPrimes({ firstInt = 84, secondInt = 120 }) {
  const a = Math.abs(Math.round(reqNum(firstInt, 'First integer', { min: 1, max: 1e7 })));
  const b = Math.abs(Math.round(reqNum(secondInt, 'Second integer', { min: 1, max: 1e7 })));
  const g = gcd(a, b);
  const lcm = (a / g) * b;
  const factors = [];
  let rem = a;
  let d = 2;
  while (rem > 1 && d * d <= rem) {
    while (rem % d === 0) {
      factors.push(d);
      rem /= d;
    }
    d += d === 2 ? 1 : 2;
  }
  if (rem > 1) factors.push(rem);
  return {
    gcd: g,
    lcm,
    firstIntFactors: factors.join(' × ') || String(a)
  };
}

export function calcStatisticsSpread({ dataset = '12, 15, 18, 22, 22, 25, 30' }) {
  const nums = String(dataset || '')
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n));
  if (nums.length < 2) throw new Error('Enter at least 2 numeric values separated by commas or spaces.');
  const sorted = [...nums].sort((x, y) => x - y);
  const n = sorted.length;
  const mean = sorted.reduce((acc, v) => acc + v, 0) / n;
  const median = n % 2 === 1 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const sqDiffSum = sorted.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0);
  const popStdDev = Math.sqrt(sqDiffSum / n);
  const sampleStdDev = Math.sqrt(sqDiffSum / (n - 1));
  return {
    count: n,
    mean: Number(mean.toFixed(4)),
    median: Number(median.toFixed(4)),
    populationStdDev: Number(popStdDev.toFixed(4)),
    sampleStdDev: Number(sampleStdDev.toFixed(4)),
    range: Number((sorted[n - 1] - sorted[0]).toFixed(4))
  };
}

export function calcPermutationsCombinations({ n = 10, r = 3 }) {
  const totalN = Math.round(reqNum(n, 'Total items (n)', { min: 0, max: 170 }));
  const chooseR = Math.round(reqNum(r, 'Chosen items (r)', { min: 0, max: totalN }));
  let perm = 1;
  for (let i = 0; i < chooseR; i++) perm *= totalN - i;
  let rFact = 1;
  for (let i = 2; i <= chooseR; i++) rFact *= i;
  const comb = Math.round(perm / rFact);
  return {
    permutationsNpr: Math.round(perm),
    combinationsNcr: comb
  };
}
