/**
 * Pure logic for Category 1: Calculators (Zero DOM dependencies).
 */

function roundClean(num, decimals = 10) {
  if (!Number.isFinite(num)) return num;
  return Number(num.toFixed(decimals));
}

/**
 * Safe arithmetic expression evaluator using shunting-yard + RPN stack.
 * Supports +, -, *, /, parentheses, decimals, and unary +/- without eval().
 */
export function evaluateExpression(expr) {
  const raw = String(expr || '').trim();
  if (!raw) throw new Error('Enter an arithmetic expression.');
  if (raw.length > 200) throw new Error('Expression is too long.');

  const tokens = [];
  let i = 0;
  while (i < raw.length) {
    const ch = raw[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < raw.length && /[0-9.]/.test(raw[i])) {
        if (raw[i] === '.') dotCount++;
        if (dotCount > 1) throw new Error('Invalid decimal number.');
        numStr += raw[i++];
      }
      if (numStr === '.') throw new Error('Invalid decimal point.');
      const val = Number(numStr);
      if (!Number.isFinite(val)) throw new Error('Number is out of range.');
      tokens.push({ type: 'num', value: val });
      continue;
    }
    if ('+-*/()'.includes(ch)) {
      // Handle unary + or -
      const prev = tokens[tokens.length - 1];
      const isUnary = (ch === '+' || ch === '-') && (!prev || (prev.type === 'op') || prev.value === '(');
      if (isUnary) {
        tokens.push({ type: 'num', value: 0 });
      }
      tokens.push({ type: ch === '(' || ch === ')' ? 'paren' : 'op', value: ch });
      i++;
      continue;
    }
    throw new Error(`Unsupported character "${ch}".`);
  }

  const prec = { '+': 1, '-': 1, '*': 2, '/': 2 };
  const output = [];
  const ops = [];

  for (const tok of tokens) {
    if (tok.type === 'num') {
      output.push(tok);
    } else if (tok.type === 'op') {
      while (
        ops.length > 0 &&
        ops[ops.length - 1].type === 'op' &&
        prec[ops[ops.length - 1].value] >= prec[tok.value]
      ) {
        output.push(ops.pop());
      }
      ops.push(tok);
    } else if (tok.value === '(') {
      ops.push(tok);
    } else if (tok.value === ')') {
      let found = false;
      while (ops.length > 0) {
        const top = ops.pop();
        if (top.value === '(') {
          found = true;
          break;
        }
        output.push(top);
      }
      if (!found) throw new Error('Mismatched parentheses.');
    }
  }

  while (ops.length > 0) {
    const top = ops.pop();
    if (top.value === '(') throw new Error('Mismatched parentheses.');
    output.push(top);
  }

  const stack = [];
  for (const tok of output) {
    if (tok.type === 'num') {
      stack.push(tok.value);
    } else {
      if (stack.length < 2) throw new Error('Incomplete expression.');
      const b = stack.pop();
      const a = stack.pop();
      let res;
      if (tok.value === '+') res = a + b;
      else if (tok.value === '-') res = a - b;
      else if (tok.value === '*') res = a * b;
      else if (tok.value === '/') {
        if (b === 0) throw new Error('Cannot divide by zero.');
        res = a / b;
      }
      if (!Number.isFinite(res)) throw new Error('Result is out of range.');
      stack.push(res);
    }
  }

  if (stack.length !== 1) throw new Error('Invalid expression.');
  return roundClean(stack[0], 12);
}

export function calculatePercentage({ mode, a, b }) {
  const numA = Number(a);
  const numB = Number(b);
  if (!Number.isFinite(numA) || !Number.isFinite(numB)) {
    throw new Error('Please enter valid numbers for both fields.');
  }

  switch (mode) {
    case 'percentOf': {
      const result = (numA / 100) * numB;
      return {
        result: roundClean(result, 6),
        summary: `${numA}% of ${numB} = ${roundClean(result, 6)}`
      };
    }
    case 'increase': {
      const delta = (numA * numB) / 100;
      const total = numA + delta;
      return {
        result: roundClean(total, 6),
        delta: roundClean(delta, 6),
        summary: `${numA} increased by ${numB}% = ${roundClean(total, 6)} (+${roundClean(delta, 6)})`
      };
    }
    case 'decrease': {
      const delta = (numA * numB) / 100;
      const total = numA - delta;
      return {
        result: roundClean(total, 6),
        delta: roundClean(delta, 6),
        summary: `${numA} decreased by ${numB}% = ${roundClean(total, 6)} (-${roundClean(delta, 6)})`
      };
    }
    case 'difference': {
      const avg = (Math.abs(numA) + Math.abs(numB)) / 2;
      if (numA === numB) {
        return { result: 0, summary: 'Both values are equal (0% difference).' };
      }
      if (avg === 0) {
        throw new Error('Cannot compute percentage difference when average magnitude is zero.');
      }
      const pctDiff = (Math.abs(numA - numB) / avg) * 100;
      const pctChange = numA !== 0 ? ((numB - numA) / Math.abs(numA)) * 100 : null;
      return {
        result: roundClean(pctDiff, 4),
        percentChange: pctChange !== null ? roundClean(pctChange, 4) : null,
        summary: `Percentage difference between ${numA} and ${numB} is ${roundClean(pctDiff, 4)}%`
      };
    }
    default:
      throw new Error('Unsupported percentage calculation mode.');
  }
}

function parseIsoDateStrict(isoStr) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoStr || '').trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day, utc: dt };
}

function daysInUtcMonth(year, monthOneBased) {
  return new Date(Date.UTC(year, monthOneBased, 0)).getUTCDate();
}

export function calculateAge(dobIso, referenceDate = new Date()) {
  const dob = parseIsoDateStrict(dobIso);
  if (!dob) throw new Error('Please enter a valid date of birth.');

  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;
  const refDay = referenceDate.getDate();
  const refUtc = new Date(Date.UTC(refYear, refMonth - 1, refDay));

  if (dob.utc.getTime() > refUtc.getTime()) {
    throw new Error('Date of birth cannot be in the future.');
  }

  let years = refYear - dob.year;
  let months = refMonth - dob.month;
  let days = refDay - dob.day;

  if (days < 0) {
    months -= 1;
    const prevMonth = refMonth === 1 ? 12 : refMonth - 1;
    const prevYear = refMonth === 1 ? refYear - 1 : refYear;
    days += daysInUtcMonth(prevYear, prevMonth);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.floor((refUtc.getTime() - dob.utc.getTime()) / 86400000);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalMonths = years * 12 + months;

  return { years, months, days, totalDays, totalWeeks, totalMonths };
}

export function calculateDateDifference(startIso, endIso, inclusive = false) {
  const start = parseIsoDateStrict(startIso);
  const end = parseIsoDateStrict(endIso);
  if (!start || !end) throw new Error('Please provide valid start and end dates.');

  let first = start;
  let second = end;
  let reversed = false;
  if (first.utc.getTime() > second.utc.getTime()) {
    first = end;
    second = start;
    reversed = true;
  }

  const rawDays = Math.round((second.utc.getTime() - first.utc.getTime()) / 86400000);
  const totalDays = inclusive ? rawDays + 1 : rawDays;
  const weeks = Math.floor(totalDays / 7);
  const remainingDays = totalDays % 7;

  // Calendar breakdown
  let endYear = second.year;
  let endMonth = second.month;
  let endDay = second.day + (inclusive ? 1 : 0);
  const dimEnd = daysInUtcMonth(endYear, endMonth);
  if (endDay > dimEnd) {
    endDay -= dimEnd;
    endMonth += 1;
    if (endMonth > 12) {
      endMonth = 1;
      endYear += 1;
    }
  }

  let years = endYear - first.year;
  let months = endMonth - first.month;
  let days = endDay - first.day;

  if (days < 0) {
    months -= 1;
    const prevM = endMonth === 1 ? 12 : endMonth - 1;
    const prevY = endMonth === 1 ? endYear - 1 : endYear;
    days += daysInUtcMonth(prevY, prevM);
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return {
    totalDays,
    weeks,
    remainingDays,
    years,
    months,
    days,
    reversed,
    inclusive
  };
}

export function calculateDiscount(originalPrice, discountPercent) {
  const price = Number(originalPrice);
  const pct = Number(discountPercent);
  if (!Number.isFinite(price) || price < 0) {
    throw new Error('Original price must be 0 or greater.');
  }
  if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
    throw new Error('Discount percentage must be between 0 and 100.');
  }
  const discountAmount = roundClean((price * pct) / 100, 2);
  const finalPrice = roundClean(price - discountAmount, 2);
  return { originalPrice: roundClean(price, 2), discountPercent: pct, discountAmount, finalPrice };
}
