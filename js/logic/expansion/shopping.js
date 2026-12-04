/**
 * Pure logic for Subcategory 4: Shopping (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcBuyVsRent({ buyPrice, rentalPerUse, plannedUses, resaleValue = 0 }) {
  const buy = reqNum(buyPrice, 'Purchase price', { min: 0, max: 1e9 });
  const rent = reqNum(rentalPerUse, 'Rental per use', { min: 0.01, max: 1e8 });
  const uses = Math.round(reqNum(plannedUses, 'Planned uses', { min: 1, max: 10000 }));
  const resale = reqNum(resaleValue, 'Estimated resale value', { min: 0, max: buy });
  const netBuyCost = Number((buy - resale).toFixed(2));
  const totalRentCost = Number((rent * uses).toFixed(2));
  const breakEvenUses = Math.ceil(netBuyCost / rent);
  const recommendation = netBuyCost < totalRentCost ? 'Buying is cheaper' : netBuyCost > totalRentCost ? 'Renting is cheaper' : 'Equal cost';
  return { netBuyCost, totalRentCost, breakEvenUses, recommendation };
}

export function calcBulkSavings({ singlePrice, singleQty = 1, bulkPrice, bulkQty }) {
  const sp = reqNum(singlePrice, 'Single pack price', { min: 0, max: 1e8 });
  const sq = reqNum(singleQty, 'Single pack units', { min: 1, max: 1e6 });
  const bp = reqNum(bulkPrice, 'Bulk pack price', { min: 0, max: 1e8 });
  const bq = reqNum(bulkQty, 'Bulk pack units', { min: 1, max: 1e6 });
  const singleUnit = Number((sp / sq).toFixed(4));
  const bulkUnit = Number((bp / bq).toFixed(4));
  const savingsPct = singleUnit > 0 ? Number((((singleUnit - bulkUnit) / singleUnit) * 100).toFixed(1)) : 0;
  return { singleUnit, bulkUnit, savingsPct };
}

export function splitReverseSalesTax({ grossTotal, taxRatePercent }) {
  const gross = reqNum(grossTotal, 'Total receipt price', { min: 0, max: 1e9 });
  const rate = reqNum(taxRatePercent, 'Sales tax rate (%)', { min: 0, max: 100 });
  const preTax = Number((gross / (1 + rate / 100)).toFixed(2));
  const taxPaid = Number((gross - preTax).toFixed(2));
  return { preTax, taxPaid, gross: Number(gross.toFixed(2)) };
}

export function compareInstallmentVsCash({ cashPrice, downPayment = 0, monthlyPayment, months, processingFee = 0 }) {
  const cash = reqNum(cashPrice, 'Cash price', { min: 1, max: 1e9 });
  const down = reqNum(downPayment, 'Down payment', { min: 0, max: cash });
  const monthly = reqNum(monthlyPayment, 'Monthly installment', { min: 0, max: 1e8 });
  const n = Math.round(reqNum(months, 'Number of months', { min: 1, max: 120 }));
  const fee = reqNum(processingFee, 'Processing fee', { min: 0, max: 1e7 });
  const totalInstallment = Number((down + monthly * n + fee).toFixed(2));
  const extraCost = Number((totalInstallment - cash).toFixed(2));
  const extraPct = Number(((extraCost / cash) * 100).toFixed(2));
  return { totalInstallment, extraCost, extraPct };
}

export function calcCostPerWear({ itemPrice, wearsPerMonth = 4, monthsUsed = 24 }) {
  const price = reqNum(itemPrice, 'Item price', { min: 0, max: 1e8 });
  const wpm = reqNum(wearsPerMonth, 'Wears per month', { min: 0.1, max: 31 });
  const months = reqNum(monthsUsed, 'Expected months used', { min: 1, max: 240 });
  const totalWears = Math.round(wpm * months);
  const costPerWear = Number((price / Math.max(1, totalWears)).toFixed(2));
  return { totalWears, costPerWear };
}

export function calcPricePerArea({ totalPrice, width, length }) {
  const price = reqNum(totalPrice, 'Total price', { min: 0, max: 1e8 });
  const w = reqNum(width, 'Width', { min: 0.01, max: 10000 });
  const l = reqNum(length, 'Length', { min: 0.01, max: 10000 });
  const area = Number((w * l).toFixed(2));
  const pricePerUnit = Number((price / area).toFixed(4));
  return { area, pricePerUnit };
}

export function calcLoyaltyPointsValue({ pointsBalance, cashValueAmount, pointsRequired }) {
  const bal = reqNum(pointsBalance, 'Points balance', { min: 0, max: 1e9 });
  const cash = reqNum(cashValueAmount, 'Redemption cash value', { min: 0, max: 1e8 });
  const req = reqNum(pointsRequired, 'Points needed for redemption', { min: 1, max: 1e9 });
  const valuePerPoint = Number((cash / req).toFixed(5));
  const totalBalanceValue = Number((bal * valuePerPoint).toFixed(2));
  return { valuePerPoint, centsPerPoint: Number((valuePerPoint * 100).toFixed(3)), totalBalanceValue };
}

export function estimateCustomsDuty({ itemValue, shippingCost = 0, dutyPercent = 10, vatPercent = 18 }) {
  const val = reqNum(itemValue, 'Item declared value', { min: 0, max: 1e9 });
  const ship = reqNum(shippingCost, 'Shipping & insurance', { min: 0, max: 1e8 });
  const dutyPct = reqNum(dutyPercent, 'Customs duty (%)', { min: 0, max: 200 });
  const vatPct = reqNum(vatPercent, 'Import VAT/GST (%)', { min: 0, max: 100 });
  const cif = val + ship;
  const dutyAmount = Number(((cif * dutyPct) / 100).toFixed(2));
  const vatAmount = Number((((cif + dutyAmount) * vatPct) / 100).toFixed(2));
  const landedTotal = Number((cif + dutyAmount + vatAmount).toFixed(2));
  return { cif: Number(cif.toFixed(2)), dutyAmount, vatAmount, landedTotal };
}

export function calcStackedCoupons({ originalPrice, firstDiscountPct = 20, secondDiscountPct = 10, fixedVoucher = 0, cashbackPct = 5 }) {
  const orig = reqNum(originalPrice, 'Original price', { min: 0.01, max: 1e9 });
  const d1 = reqNum(firstDiscountPct, 'First coupon (%)', { min: 0, max: 100 });
  const d2 = reqNum(secondDiscountPct, 'Second promo (%)', { min: 0, max: 100 });
  const v = reqNum(fixedVoucher, 'Fixed voucher', { min: 0, max: 1e9 });
  const cb = reqNum(cashbackPct, 'Cashback (%)', { min: 0, max: 100 });

  const afterD1 = orig * (1 - d1 / 100);
  const afterD2 = afterD1 * (1 - d2 / 100);
  const checkoutPrice = Number(Math.max(0, afterD2 - v).toFixed(2));
  const cashbackAmount = Number(((checkoutPrice * cb) / 100).toFixed(2));
  const effectiveNet = Number((checkoutPrice - cashbackAmount).toFixed(2));
  const effectiveDiscountPct = Number((((orig - effectiveNet) / orig) * 100).toFixed(1));
  return { checkoutPrice, cashbackAmount, effectiveNet, effectiveDiscountPct };
}

export function auditSubscriptions({ monthly1 = 15, monthly2 = 12, monthly3 = 10, yearlySubs = 60 }) {
  const m1 = reqNum(monthly1, 'Subscription 1 (monthly)', { min: 0, max: 1e6 });
  const m2 = reqNum(monthly2, 'Subscription 2 (monthly)', { min: 0, max: 1e6 });
  const m3 = reqNum(monthly3, 'Subscription 3 (monthly)', { min: 0, max: 1e6 });
  const yr = reqNum(yearlySubs, 'Annual subscriptions total', { min: 0, max: 1e7 });
  const monthlyTotal = Number((m1 + m2 + m3 + yr / 12).toFixed(2));
  const annualTotal = Number((monthlyTotal * 12).toFixed(2));
  const fiveYearCost = Number((annualTotal * 5).toFixed(2));
  return { monthlyTotal, annualTotal, fiveYearCost };
}
