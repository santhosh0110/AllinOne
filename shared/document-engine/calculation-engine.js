/**
 * Pure Document Calculation Engine (Zero DOM dependencies).
 * Supports line-item math, item & overall discounts, Indian GST (CGST+SGST vs IGST),
 * additional charges, round-off, salary slip totals, and Amount in Words.
 */

function round2(n) {
  return Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;
}

export const INDIAN_STATES = Object.freeze([
  '01-Jammu & Kashmir', '02-Himachal Pradesh', '03-Punjab', '04-Chandigarh', '05-Uttarakhand',
  '06-Haryana', '07-Delhi', '08-Rajasthan', '09-Uttar Pradesh', '10-Bihar',
  '11-Sikkim', '12-Arunachal Pradesh', '13-Nagaland', '14-Manipur', '15-Mizoram',
  '16-Tripura', '17-Meghalaya', '18-Assam', '19-West Bengal', '20-Jharkhand',
  '21-Odisha', '22-Chhattisgarh', '23-Madhya Pradesh', '24-Gujarat', '26-Dadra & Nagar Haveli and Daman & Diu',
  '27-Maharashtra', '29-Karnataka', '30-Goa', '31-Lakshadweep', '32-Kerala',
  '33-Tamil Nadu', '34-Puducherry', '35-Andaman & Nicobar Islands', '36-Telangana', '37-Andhra Pradesh',
  '38-Ladakh', '97-Other Territory'
]);

function normalizeStateToken(val) {
  const raw = String(val || '').trim().toLowerCase();
  if (!raw) return '';
  const codeMatch = /^(\d{2})/.exec(raw);
  if (codeMatch) return codeMatch[1];
  return raw.replace(/[^a-z]/g, '');
}

/**
 * Determines whether GST is intra-state (CGST + SGST) or inter-state (IGST).
 */
export function resolveGstSupplyType({ businessState, placeOfSupply, businessGstin = '', customerGstin = '' }) {
  const bState = normalizeStateToken(businessState) || normalizeStateToken(businessGstin.slice(0, 2));
  const pState = normalizeStateToken(placeOfSupply) || normalizeStateToken(customerGstin.slice(0, 2));

  if (!bState || !pState) {
    return { isInterState: false, mode: 'intra', label: 'Intra-State (CGST + SGST)' };
  }
  const isInterState = bState !== pState;
  return {
    isInterState,
    mode: isInterState ? 'inter' : 'intra',
    label: isInterState ? 'Inter-State (IGST)' : 'Intra-State (CGST + SGST)'
  };
}

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsToWords(n) {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`;
}

function threeDigitsToWords(n) {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  return `${h ? `${ONES[h]} Hundred${rem ? ' ' : ''}` : ''}${rem ? twoDigitsToWords(rem) : ''}`;
}

function integerToIndianWords(num) {
  if (num === 0) return 'Zero';
  const parts = [];
  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const hundred = num % 1000;

  if (crore) parts.push(`${integerToIndianWords(crore)} Crore`);
  if (lakh) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
  if (hundred) parts.push(threeDigitsToWords(hundred));
  return parts.join(' ').trim();
}

function integerToIntlWords(num) {
  if (num === 0) return 'Zero';
  const scales = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];
  const parts = [];
  let n = num;
  let scaleIdx = 0;
  while (n > 0 && scaleIdx < scales.length) {
    const chunk = n % 1000;
    if (chunk) {
      parts.unshift(`${threeDigitsToWords(chunk)}${scales[scaleIdx] ? ` ${scales[scaleIdx]}` : ''}`);
    }
    n = Math.floor(n / 1000);
    scaleIdx++;
  }
  return parts.join(' ').trim();
}

export function amountToWords(amount, currency = 'INR') {
  const val = Math.max(0, round2(amount));
  const whole = Math.floor(val);
  const fraction = Math.round((val - whole) * 100);

  const curMeta = {
    INR: { main: 'Rupees', sub: 'Paise', system: 'indian' },
    USD: { main: 'Dollars', sub: 'Cents', system: 'intl' },
    EUR: { main: 'Euros', sub: 'Cents', system: 'intl' },
    GBP: { main: 'Pounds', sub: 'Pence', system: 'intl' }
  }[currency] || { main: currency, sub: 'Subunits', system: 'intl' };

  const toWords = curMeta.system === 'indian' ? integerToIndianWords : integerToIntlWords;
  const mainStr = `${toWords(whole)} ${curMeta.main}`;
  if (fraction > 0) {
    return `${mainStr} and ${twoDigitsToWords(fraction)} ${curMeta.sub} Only`;
  }
  return `${mainStr} Only`;
}

/**
 * Computes itemized document totals with item-level discount, overall discount,
 * CGST/SGST vs IGST split, HSN summary, additional charges, and round-off.
 */
export function calculateDocumentTotals({
  items = [],
  overallDiscountType = 'percent', // 'percent' | 'fixed'
  overallDiscountValue = 0,
  additionalCharges = 0,
  enableRoundOff = true,
  businessState = '',
  placeOfSupply = '',
  businessGstin = '',
  customerGstin = '',
  currency = 'INR',
  taxMode = 'exclusive' // 'exclusive' | 'inclusive'
} = {}) {
  const supply = resolveGstSupplyType({ businessState, placeOfSupply, businessGstin, customerGstin });

  const computedLines = (Array.isArray(items) ? items : []).map((raw, idx) => {
    const qty = Math.max(0, Number(raw.qty ?? raw.quantity ?? 0) || 0);
    const unitPrice = Math.max(0, Number(raw.unitPrice ?? raw.rate ?? 0) || 0);
    const discPct = Math.max(0, Math.min(100, Number(raw.discountPct ?? raw.discount ?? 0) || 0));
    const taxPct = Math.max(0, Math.min(100, Number(raw.taxPct ?? raw.gstPct ?? 0) || 0));

    let baseGross = qty * unitPrice;
    let itemDiscount = (baseGross * discPct) / 100;
    let afterItemDisc = baseGross - itemDiscount;

    let taxableAmount;
    let taxAmount;
    if (taxMode === 'inclusive' && taxPct > 0) {
      taxableAmount = afterItemDisc / (1 + taxPct / 100);
      taxAmount = afterItemDisc - taxableAmount;
    } else {
      taxableAmount = afterItemDisc;
      taxAmount = (taxableAmount * taxPct) / 100;
    }

    const lineTotal = taxableAmount + taxAmount;
    return {
      index: idx + 1,
      description: String(raw.description || ''),
      hsn: String(raw.hsn || ''),
      qty,
      unit: String(raw.unit || 'pcs'),
      unitPrice: round2(unitPrice),
      discountPct: discPct,
      itemDiscount: round2(itemDiscount),
      taxPct,
      taxableAmount: round2(taxableAmount),
      taxAmount: round2(taxAmount),
      cgstAmount: supply.isInterState ? 0 : round2(taxAmount / 2),
      sgstAmount: supply.isInterState ? 0 : round2(taxAmount / 2),
      igstAmount: supply.isInterState ? round2(taxAmount) : 0,
      lineTotal: round2(lineTotal)
    };
  });

  const lineSubtotal = round2(computedLines.reduce((s, l) => s + l.qty * l.unitPrice, 0));
  const itemDiscountTotal = round2(computedLines.reduce((s, l) => s + l.itemDiscount, 0));
  const preOverallTaxable = round2(computedLines.reduce((s, l) => s + l.taxableAmount, 0));

  const discVal = Math.max(0, Number(overallDiscountValue) || 0);
  const rawOverallDiscount = overallDiscountType === 'fixed'
    ? discVal
    : (preOverallTaxable * Math.min(100, discVal)) / 100;
  const overallDiscount = round2(Math.min(preOverallTaxable, rawOverallDiscount));

  // Scale taxable & taxes proportionally if overall discount is applied
  const scale = preOverallTaxable > 0 ? (preOverallTaxable - overallDiscount) / preOverallTaxable : 1;
  const taxableAmount = round2(preOverallTaxable * scale);

  let totalTax = 0;
  const hsnMap = new Map();
  for (const line of computedLines) {
    const adjTaxable = round2(line.taxableAmount * scale);
    const adjTax = round2(line.taxAmount * scale);
    totalTax += adjTax;

    const hsnKey = line.hsn.trim() || 'N/A';
    const prev = hsnMap.get(hsnKey) || { hsn: hsnKey, taxPct: line.taxPct, taxable: 0, cgst: 0, sgst: 0, igst: 0, totalTax: 0 };
    prev.taxable = round2(prev.taxable + adjTaxable);
    prev.totalTax = round2(prev.totalTax + adjTax);
    if (supply.isInterState) {
      prev.igst = round2(prev.igst + adjTax);
    } else {
      prev.cgst = round2(prev.cgst + adjTax / 2);
      prev.sgst = round2(prev.sgst + adjTax / 2);
    }
    hsnMap.set(hsnKey, prev);
  }

  totalTax = round2(totalTax);
  const cgstTotal = supply.isInterState ? 0 : round2(totalTax / 2);
  const sgstTotal = supply.isInterState ? 0 : round2(totalTax - cgstTotal);
  const igstTotal = supply.isInterState ? totalTax : 0;

  const extra = round2(Math.max(0, Number(additionalCharges) || 0));
  const unroundedTotal = round2(taxableAmount + totalTax + extra);
  const finalTotal = enableRoundOff ? Math.round(unroundedTotal) : unroundedTotal;
  const roundOff = round2(finalTotal - unroundedTotal);

  return {
    lines: computedLines,
    hsnSummary: [...hsnMap.values()],
    supply,
    lineSubtotal,
    itemDiscountTotal,
    overallDiscount,
    taxableAmount,
    cgstTotal,
    sgstTotal,
    igstTotal,
    totalTax,
    additionalCharges: extra,
    unroundedTotal,
    roundOff,
    finalTotal: round2(finalTotal),
    amountInWords: amountToWords(finalTotal, currency)
  };
}

/**
 * Computes Salary Slip earnings, deductions, and net pay.
 */
export function calculateSalarySlip({ earnings = [], deductions = [], currency = 'INR' }) {
  const cleanEarnings = (Array.isArray(earnings) ? earnings : []).map((e) => ({
    label: String(e.label || ''),
    amount: round2(Math.max(0, Number(e.amount) || 0))
  }));
  const cleanDeductions = (Array.isArray(deductions) ? deductions : []).map((d) => ({
    label: String(d.label || ''),
    amount: round2(Math.max(0, Number(d.amount) || 0))
  }));
  const grossEarnings = round2(cleanEarnings.reduce((s, e) => s + e.amount, 0));
  const totalDeductions = round2(cleanDeductions.reduce((s, d) => s + d.amount, 0));
  const netPay = round2(Math.max(0, grossEarnings - totalDeductions));

  return {
    earnings: cleanEarnings,
    deductions: cleanDeductions,
    grossEarnings,
    totalDeductions,
    netPay,
    netPayInWords: amountToWords(netPay, currency)
  };
}
