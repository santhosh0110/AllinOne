/**
 * Pure domain logic for E-Commerce Operations (12 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcMarketplacePayout({ sellingPrice, referralFeePct = 15, paymentProcessingPct = 2.9, fixedFee = 0.3, unitCogs = 14, shippingPaid = 4.5 }) {
  const price = reqNum(sellingPrice, 'Selling price', { min: 0.01, max: 1e8 });
  const ref = reqNum(referralFeePct, 'Marketplace referral (%)', { min: 0, max: 60 });
  const proc = reqNum(paymentProcessingPct, 'Payment processing (%)', { min: 0, max: 20 });
  const fix = reqNum(fixedFee, 'Fixed transaction fee', { min: 0, max: 1000 });
  const cogs = reqNum(unitCogs, 'Unit COGS', { min: 0, max: 1e8 });
  const ship = reqNum(shippingPaid, 'Shipping cost', { min: 0, max: 1e6 });
  const marketplaceFees = (price * (ref + proc)) / 100 + fix;
  const netPayout = price - marketplaceFees;
  const netProfit = netPayout - cogs - ship;
  return {
    marketplaceFees: Number(marketplaceFees.toFixed(2)),
    netPayout: Number(netPayout.toFixed(2)),
    netProfit: Number(netProfit.toFixed(2)),
    netMarginPct: Number(((netProfit / price) * 100).toFixed(2))
  };
}

export function calcFbaUnitMargin({ itemPrice, referralPct = 15, fbaPickPackFee = 3.22, monthlyStoragePerUnit = 0.45, landedCost = 9.5 }) {
  const price = reqNum(itemPrice, 'Listing price', { min: 0.01, max: 1e7 });
  const ref = reqNum(referralPct, 'Referral fee (%)', { min: 0, max: 50 });
  const pick = reqNum(fbaPickPackFee, 'Pick & pack fee', { min: 0, max: 1e5 });
  const storage = reqNum(monthlyStoragePerUnit, 'Storage fee / unit', { min: 0, max: 1e4 });
  const cost = reqNum(landedCost, 'Landed unit cost', { min: 0, max: 1e7 });
  const totalAmazonFees = (price * ref) / 100 + pick + storage;
  const profit = price - totalAmazonFees - cost;
  return {
    totalAmazonFees: Number(totalAmazonFees.toFixed(2)),
    netProfit: Number(profit.toFixed(2)),
    roiPct: cost > 0 ? Number(((profit / cost) * 100).toFixed(1)) : 0,
    marginPct: Number(((profit / price) * 100).toFixed(2))
  };
}

export function calcBundlePricing({ singlePriceTotal, singleCogsTotal, bundleDiscountPct = 15, savedShippingCost = 3.5 }) {
  const p = reqNum(singlePriceTotal, 'Combined single prices', { min: 0.01, max: 1e8 });
  const c = reqNum(singleCogsTotal, 'Combined unit COGS', { min: 0, max: 1e8 });
  const disc = reqNum(bundleDiscountPct, 'Bundle discount (%)', { min: 0, max: 90 });
  const shipSaved = reqNum(savedShippingCost, 'Combined-box shipping savings', { min: 0, max: 1e6 });
  const bundlePrice = p * (1 - disc / 100);
  const netBundleProfit = bundlePrice - c + shipSaved;
  return {
    bundlePrice: Number(bundlePrice.toFixed(2)),
    customerSavings: Number((p - bundlePrice).toFixed(2)),
    netBundleProfit: Number(netBundleProfit.toFixed(2)),
    bundleMarginPct: bundlePrice > 0 ? Number(((netBundleProfit / bundlePrice) * 100).toFixed(2)) : 0
  };
}

export function calcReturnRateImpact({ grossOrders = 1000, aov = 65, grossMarginPct = 45, returnRatePct = 12, restockingRecoveryPct = 60, reverseShippingPerReturn = 8 }) {
  const orders = reqNum(grossOrders, 'Monthly orders', { min: 1, max: 1e9 });
  const val = reqNum(aov, 'Average order value', { min: 0.01, max: 1e7 });
  const margin = reqNum(grossMarginPct, 'Gross margin (%)', { min: 0, max: 100 });
  const retRate = reqNum(returnRatePct, 'Return rate (%)', { min: 0, max: 100 });
  const rec = reqNum(restockingRecoveryPct, 'Resale recovery (%)', { min: 0, max: 100 });
  const revShip = reqNum(reverseShippingPerReturn, 'Reverse shipping cost', { min: 0, max: 1e5 });
  const returnedCount = orders * (retRate / 100);
  const grossRevenue = orders * val;
  const lostContribution = returnedCount * val * (margin / 100);
  const writeOffLoss = returnedCount * val * (1 - margin / 100) * (1 - rec / 100);
  const reverseFreight = returnedCount * revShip;
  const totalReturnDrag = lostContribution + writeOffLoss + reverseFreight;
  const baseGrossProfit = grossRevenue * (margin / 100);
  return {
    returnedOrders: Math.round(returnedCount),
    totalReturnDrag: Number(totalReturnDrag.toFixed(2)),
    netAdjustedProfit: Number((baseGrossProfit - totalReturnDrag).toFixed(2)),
    effectiveMarginPct: Number((((baseGrossProfit - totalReturnDrag) / grossRevenue) * 100).toFixed(2))
  };
}

export function calcFreeShippingThreshold({ currentAov = 42, grossMarginPct = 50, avgShippingCost = 7.5, targetSubsidyCapPct = 12 }) {
  const aov = reqNum(currentAov, 'Current AOV', { min: 1, max: 1e7 });
  const gm = reqNum(grossMarginPct, 'Gross margin (%)', { min: 1, max: 100 });
  const ship = reqNum(avgShippingCost, 'Average shipping cost', { min: 0, max: 1e5 });
  const cap = reqNum(targetSubsidyCapPct, 'Max shipping-to-revenue (%)', { min: 1, max: 100 });
  const threshold = Math.max(aov * 1.15, ship / (cap / 100));
  const netProfitAtThreshold = threshold * (gm / 100) - ship;
  return {
    recommendedThreshold: Number(threshold.toFixed(2)),
    requiredBasketLift: Number((threshold - aov).toFixed(2)),
    netMarginAfterFreeShippingPct: Number(((netProfitAtThreshold / threshold) * 100).toFixed(2))
  };
}

export function calcCartRecoveryRoi({ abandonedCartsMonth = 800, avgCartValue = 70, recoveryRatePct = 8, discountOfferedPct = 10, softwareMonthlyCost = 79 }) {
  const carts = reqNum(abandonedCartsMonth, 'Abandoned carts / month', { min: 1, max: 1e8 });
  const acv = reqNum(avgCartValue, 'Average cart value', { min: 1, max: 1e7 });
  const rec = reqNum(recoveryRatePct, 'Recovery rate (%)', { min: 0, max: 100 });
  const disc = reqNum(discountOfferedPct, 'Recovery discount (%)', { min: 0, max: 90 });
  const cost = reqNum(softwareMonthlyCost, 'Tool monthly cost', { min: 0, max: 1e6 });
  const recoveredOrders = carts * (rec / 100);
  const netRecoveredRevenue = recoveredOrders * acv * (1 - disc / 100);
  const roiMultiple = cost > 0 ? netRecoveredRevenue / cost : Infinity;
  return {
    recoveredOrders: Math.round(recoveredOrders),
    netRecoveredRevenue: Number(netRecoveredRevenue.toFixed(2)),
    roiMultiple: Number.isFinite(roiMultiple) ? `${roiMultiple.toFixed(1)}x` : '∞'
  };
}

export function calcBreakEvenRoas({ grossMarginPct = 45, paymentFeePct = 3 }) {
  const gm = reqNum(grossMarginPct, 'Gross margin before fees (%)', { min: 1, max: 100 });
  const fee = reqNum(paymentFeePct, 'Payment fee (%)', { min: 0, max: 30 });
  const netMarginPct = gm - fee;
  if (netMarginPct <= 0) throw new Error('Gross margin must exceed payment fee percentage.');
  const breakEvenRoas = 100 / netMarginPct;
  return {
    netMarginBeforeAdsPct: Number(netMarginPct.toFixed(2)),
    breakEvenRoas: Number(breakEvenRoas.toFixed(2)),
    maxCpaPctOfPrice: Number(netMarginPct.toFixed(2))
  };
}

export function calcEoqOrderQuantity({ annualDemandUnits = 6000, orderingCost = 75, annualHoldingCostPerUnit = 3.5 }) {
  const d = reqNum(annualDemandUnits, 'Annual unit demand', { min: 1, max: 1e9 });
  const s = reqNum(orderingCost, 'Cost per PO / setup', { min: 0.01, max: 1e7 });
  const h = reqNum(annualHoldingCostPerUnit, 'Annual holding cost / unit', { min: 0.01, max: 1e6 });
  const eoq = Math.sqrt((2 * d * s) / h);
  const ordersPerYear = d / eoq;
  return {
    eoqUnits: Math.ceil(eoq),
    ordersPerYear: Number(ordersPerYear.toFixed(1)),
    daysBetweenOrders: Math.round(365 / ordersPerYear)
  };
}

export function simulateAovLift({ monthlySessions = 40000, conversionPct = 2.4, currentAov = 58, newAov = 68, grossMarginPct = 48 }) {
  const sess = reqNum(monthlySessions, 'Monthly sessions', { min: 1, max: 1e10 });
  const cr = reqNum(conversionPct, 'Conversion rate (%)', { min: 0.01, max: 100 });
  const a1 = reqNum(currentAov, 'Current AOV', { min: 0.01, max: 1e7 });
  const a2 = reqNum(newAov, 'Target AOV', { min: 0.01, max: 1e7 });
  const gm = reqNum(grossMarginPct, 'Gross margin (%)', { min: 0, max: 100 });
  const orders = sess * (cr / 100);
  const revDiff = orders * (a2 - a1);
  return {
    monthlyOrders: Math.round(orders),
    addedMonthlyRevenue: Number(revDiff.toFixed(2)),
    addedAnnualGrossProfit: Number((revDiff * 12 * (gm / 100)).toFixed(2))
  };
}

export function calcLandedUnitCogs({ factoryUnitCost = 6.5, orderUnits = 500, totalFreight = 950, dutyPct = 8, packagingPerUnit = 0.45 }) {
  const base = reqNum(factoryUnitCost, 'Ex-works unit cost', { min: 0.01, max: 1e7 });
  const qty = reqNum(orderUnits, 'Order units', { min: 1, max: 1e9 });
  const freight = reqNum(totalFreight, 'Total shipment freight', { min: 0, max: 1e8 });
  const duty = reqNum(dutyPct, 'Customs duty (%)', { min: 0, max: 100 });
  const pack = reqNum(packagingPerUnit, 'Packaging / prep per unit', { min: 0, max: 1e5 });
  const freightPerUnit = freight / qty;
  const dutyPerUnit = (base * duty) / 100;
  const landedUnitCost = base + freightPerUnit + dutyPerUnit + pack;
  return {
    freightPerUnit: Number(freightPerUnit.toFixed(2)),
    dutyPerUnit: Number(dutyPerUnit.toFixed(2)),
    landedUnitCost: Number(landedUnitCost.toFixed(2)),
    totalPoInvestment: Number((landedUnitCost * qty).toFixed(2))
  };
}

export function calcPromoDiscountFloor({ unitPrice = 80, landedCost = 32, feePct = 10, minProfitPerUnit = 12 }) {
  const price = reqNum(unitPrice, 'Regular price', { min: 0.01, max: 1e8 });
  const cost = reqNum(landedCost, 'Landed unit cost', { min: 0, max: 1e8 });
  const fee = reqNum(feePct, 'Selling fees (%)', { min: 0, max: 80 });
  const targetProfit = reqNum(minProfitPerUnit, 'Minimum acceptable profit / unit', { min: 0, max: 1e8 });
  const keepRatio = 1 - fee / 100;
  if (keepRatio <= 0) throw new Error('Selling fee % must be below 100%.');
  const floorPrice = (cost + targetProfit) / keepRatio;
  const maxDiscountPct = Math.max(0, ((price - floorPrice) / price) * 100);
  return {
    floorSellingPrice: Number(floorPrice.toFixed(2)),
    maxSafeDiscountPct: Number(maxDiscountPct.toFixed(1)),
    status: floorPrice > price ? 'Target profit unreachable at regular price' : 'Discount headroom available'
  };
}

export function calcInventoryTurnover({ annualCogs = 240000, avgInventoryValue = 40000 }) {
  const cogs = reqNum(annualCogs, 'Annual COGS', { min: 0, max: 1e11 });
  const inv = reqNum(avgInventoryValue, 'Average inventory value', { min: 0.01, max: 1e11 });
  const turnover = cogs / inv;
  const dio = turnover > 0 ? 365 / turnover : Infinity;
  return {
    turnoverRatio: Number(turnover.toFixed(2)),
    daysInventoryOutstanding: Number.isFinite(dio) ? `${dio.toFixed(1)} days` : '∞'
  };
}
