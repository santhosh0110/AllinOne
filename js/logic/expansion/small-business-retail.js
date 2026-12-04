/**
 * Pure logic for Subcategory 18: Small Business & Retail (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcProfitMarginMarkup({ costPrice, sellingPrice }) {
  const cost = reqNum(costPrice, 'Unit cost', { min: 0, max: 1e9 });
  const sell = reqNum(sellingPrice, 'Selling price', { min: 0.01, max: 1e9 });
  const grossProfit = Number((sell - cost).toFixed(2));
  const marginPct = Number(((grossProfit / sell) * 100).toFixed(2));
  const markupPct = cost > 0 ? Number(((grossProfit / cost) * 100).toFixed(2)) : 0;
  return { grossProfit, marginPct, markupPct };
}

export function calcBreakEvenUnits({ fixedCosts, sellingPricePerUnit, variableCostPerUnit }) {
  const fixed = reqNum(fixedCosts, 'Monthly fixed costs', { min: 0, max: 1e10 });
  const sell = reqNum(sellingPricePerUnit, 'Selling price / unit', { min: 0.01, max: 1e8 });
  const varCost = reqNum(variableCostPerUnit, 'Variable cost / unit', { min: 0, max: 1e8 });
  const contrib = sell - varCost;
  if (contrib <= 0) throw new Error('Selling price must exceed variable cost per unit to break even.');
  const units = Math.ceil(fixed / contrib);
  return { contributionMargin: Number(contrib.toFixed(2)), breakEvenUnits: units, breakEvenRevenue: Number((units * sell).toFixed(2)) };
}

export function calcBarcodeCheckDigit({ digits }) {
  const clean = String(digits || '').replace(/\s+/g, '');
  if (!/^\d{11,13}$/.test(clean)) {
    throw new Error('Enter 11 digits (UPC-A base), 12 digits (EAN-13 base or full UPC-A), or 13 digits (full EAN-13).');
  }
  const compute = (base) => {
    let sum = 0;
    const rev = [...base].reverse();
    for (let i = 0; i < rev.length; i++) {
      sum += Number(rev[i]) * (i % 2 === 0 ? 3 : 1);
    }
    return (10 - (sum % 10)) % 10;
  };
  if (clean.length === 11 || clean.length === 12) {
    const check = compute(clean);
    return { fullCode: `${clean}${check}`, checkDigit: check, mode: clean.length === 11 ? 'UPC-A Generated' : 'EAN-13 Generated' };
  }
  const expected = compute(clean.slice(0, 12));
  const actual = Number(clean[12]);
  return { fullCode: clean, checkDigit: expected, mode: expected === actual ? 'Valid EAN-13' : `Invalid EAN-13 (expected ${expected})` };
}

export function calcReorderPoint({ avgDailySales = 15, leadTimeDays = 7, safetyStockDays = 4 }) {
  const sales = reqNum(avgDailySales, 'Average daily sales (units)', { min: 0.1, max: 1e6 });
  const lead = reqNum(leadTimeDays, 'Supplier lead time (days)', { min: 0, max: 365 });
  const safety = reqNum(safetyStockDays, 'Safety buffer (days)', { min: 0, max: 365 });
  const safetyStock = Math.ceil(sales * safety);
  const reorderPoint = Math.ceil(sales * lead + safetyStock);
  return { safetyStock, reorderPoint };
}

export function buildInvoiceTotal({ item1Total = 400, item2Total = 250, item3Total = 0, discountPct = 5, taxPct = 18 }) {
  const subtotal =
    reqNum(item1Total, 'Line item 1', { min: 0, max: 1e9 }) +
    reqNum(item2Total, 'Line item 2', { min: 0, max: 1e9 }) +
    reqNum(item3Total, 'Line item 3', { min: 0, max: 1e9 });
  const disc = reqNum(discountPct, 'Discount (%)', { min: 0, max: 100 });
  const tax = reqNum(taxPct, 'Tax (%)', { min: 0, max: 100 });
  const discountAmount = (subtotal * disc) / 100;
  const taxable = subtotal - discountAmount;
  const taxAmount = (taxable * tax) / 100;
  const grandTotal = Number((taxable + taxAmount).toFixed(2));
  return { subtotal: Number(subtotal.toFixed(2)), discountAmount: Number(discountAmount.toFixed(2)), taxAmount: Number(taxAmount.toFixed(2)), grandTotal };
}

export function calcLtvCac({ avgOrderValue = 80, purchasesPerYear = 4, avgRetentionYears = 3, grossMarginPct = 60, cac = 120 }) {
  const aov = reqNum(avgOrderValue, 'Average order value', { min: 0.01, max: 1e7 });
  const freq = reqNum(purchasesPerYear, 'Purchases / year', { min: 0.1, max: 365 });
  const yrs = reqNum(avgRetentionYears, 'Retention lifespan (years)', { min: 0.1, max: 50 });
  const margin = reqNum(grossMarginPct, 'Gross margin (%)', { min: 1, max: 100 });
  const cost = reqNum(cac, 'Customer acquisition cost (CAC)', { min: 0.01, max: 1e7 });
  const ltv = Number((aov * freq * yrs * (margin / 100)).toFixed(2));
  const ratio = Number((ltv / cost).toFixed(2));
  return { ltv, ratioLabel: `${ratio}:1`, health: ratio >= 3 ? 'Healthy (≥3:1)' : 'Needs margin/CAC improvement' };
}

export function countCashTill({ hundreds = 5, fifties = 4, twenties = 10, tens = 8, fives = 6, ones = 15, coinsTotal = 12.5, expectedTotal = 1000 }) {
  const totalCash =
    reqNum(hundreds, '100s count', { min: 0, max: 10000 }) * 100 +
    reqNum(fifties, '50s count', { min: 0, max: 10000 }) * 50 +
    reqNum(twenties, '20s count', { min: 0, max: 10000 }) * 20 +
    reqNum(tens, '10s count', { min: 0, max: 10000 }) * 10 +
    reqNum(fives, '5s count', { min: 0, max: 10000 }) * 5 +
    reqNum(ones, '1s count', { min: 0, max: 10000 }) * 1 +
    reqNum(coinsTotal, 'Coins total', { min: 0, max: 100000 });
  const exp = reqNum(expectedTotal, 'Expected till total', { min: 0, max: 1e9 });
  const variance = Number((totalCash - exp).toFixed(2));
  return { totalCash: Number(totalCash.toFixed(2)), variance };
}

export function calcDimensionalWeight({ lengthCm = 40, widthCm = 30, heightCm = 20, actualWeightKg = 3.2, divisor = 5000 }) {
  const l = reqNum(lengthCm, 'Length (cm)', { min: 1, max: 500 });
  const w = reqNum(widthCm, 'Width (cm)', { min: 1, max: 500 });
  const h = reqNum(heightCm, 'Height (cm)', { min: 1, max: 500 });
  const actual = reqNum(actualWeightKg, 'Actual weight (kg)', { min: 0.01, max: 5000 });
  const div = reqNum(divisor, 'Carrier DIM divisor', { min: 1000, max: 10000 });
  const dimWeightKg = Number(((l * w * h) / div).toFixed(2));
  const billableKg = Math.max(actual, dimWeightKg);
  return { dimWeightKg, billableKg, billedBy: dimWeightKg > actual ? 'Dimensional Weight' : 'Actual Weight' };
}

export function calcStaffShiftLabor({ staffCount = 4, shiftHours = 8, hourlyWage = 18, dailySales = 2800 }) {
  const staff = Math.round(reqNum(staffCount, 'Staff count', { min: 1, max: 500 }));
  const hrs = reqNum(shiftHours, 'Shift hours / staff', { min: 1, max: 24 });
  const wage = reqNum(hourlyWage, 'Avg hourly wage', { min: 0, max: 1000 });
  const sales = reqNum(dailySales, 'Daily revenue', { min: 1, max: 1e9 });
  const totalHours = staff * hrs;
  const laborCost = Number((totalHours * wage).toFixed(2));
  const laborPct = Number(((laborCost / sales) * 100).toFixed(1));
  return { totalHours, laborCost, laborPct };
}

export function calcDiscountVolumeLift({ currentMarginPct = 40, discountPct = 15 }) {
  const margin = reqNum(currentMarginPct, 'Current gross margin (%)', { min: 1, max: 99 });
  const disc = reqNum(discountPct, 'Planned discount (%)', { min: 0, max: margin - 0.1 });
  const newMargin = margin - disc;
  const volumeLiftPct = Number((((margin / newMargin) - 1) * 100).toFixed(1));
  return { newMarginPct: Number(newMargin.toFixed(1)), requiredVolumeLiftPct: volumeLiftPct };
}
