import * as logic from '../../logic/expansion/small-business-retail.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'profit-margin-markup-calculator': {
    actionLabel: 'Calculate Margin & Markup',
    fields: [
      { name: 'costPrice', label: 'Unit Cost Price', defaultValue: 60, min: 0 },
      { name: 'sellingPrice', label: 'Selling Price', defaultValue: 100, min: 0.01 }
    ],
    run: (v) => {
      const r = logic.calcProfitMarginMarkup(v);
      return { stats: [{ label: 'Gross Profit', value: r.grossProfit }, { label: 'Gross Margin %', value: `${r.marginPct}%` }, { label: 'Markup %', value: `${r.markupPct}%` }] };
    }
  },
  'break-even-units-calculator': {
    actionLabel: 'Calculate Break-Even',
    fields: [
      { name: 'fixedCosts', label: 'Fixed Costs', defaultValue: 12000, min: 0 },
      { name: 'sellingPricePerUnit', label: 'Price / Unit', defaultValue: 50, min: 0.01 },
      { name: 'variableCostPerUnit', label: 'Variable Cost / Unit', defaultValue: 20, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcBreakEvenUnits(v);
      return { stats: [{ label: 'Contribution / Unit', value: r.contributionMargin }, { label: 'Break-Even Units', value: r.breakEvenUnits.toLocaleString() }, { label: 'Break-Even Revenue', value: r.breakEvenRevenue.toLocaleString() }] };
    }
  },
  'retail-sku-barcode-ean-validator': {
    actionLabel: 'Validate / Compute Check Digit',
    fields: [{ name: 'digits', label: '11, 12, or 13 Numeric Barcode Digits', type: 'text', defaultValue: '400638133393', mono: true, fullWidth: true }],
    run: (v) => {
      const r = logic.calcBarcodeCheckDigit(v);
      return { stats: [{ label: 'Status', value: r.mode }, { label: 'Check Digit', value: r.checkDigit }, { label: 'Complete Code', value: r.fullCode }] };
    }
  },
  'inventory-reorder-point-calculator': {
    actionLabel: 'Calculate Reorder Point',
    fields: [
      { name: 'avgDailySales', label: 'Avg Daily Sales (units)', defaultValue: 15, min: 0.1 },
      { name: 'leadTimeDays', label: 'Supplier Lead Time (days)', defaultValue: 7, min: 0 },
      { name: 'safetyStockDays', label: 'Safety Buffer (days)', defaultValue: 4, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcReorderPoint(v);
      return { stats: [{ label: 'Safety Stock', value: `${r.safetyStock} units` }, { label: 'Reorder Point (ROP)', value: `${r.reorderPoint} units` }] };
    }
  },
  'invoice-line-total-builder': {
    actionLabel: 'Compute Invoice',
    downloadFilename: 'invoice-summary.txt',
    fields: [
      { name: 'item1Total', label: 'Line Item 1 Total', defaultValue: 400, min: 0 },
      { name: 'item2Total', label: 'Line Item 2 Total', defaultValue: 250, min: 0 },
      { name: 'item3Total', label: 'Line Item 3 Total', defaultValue: 100, min: 0 },
      { name: 'discountPct', label: 'Discount (%)', defaultValue: 5, min: 0, max: 100 },
      { name: 'taxPct', label: 'Tax / GST (%)', defaultValue: 18, min: 0, max: 100 }
    ],
    run: (v) => {
      const r = logic.buildInvoiceTotal(v);
      return { stats: [{ label: 'Subtotal', value: r.subtotal }, { label: 'Discount', value: r.discountAmount }, { label: 'Tax', value: r.taxAmount }, { label: 'Grand Total', value: r.grandTotal }] };
    }
  },
  'customer-ltv-cac-calculator': {
    actionLabel: 'Calculate LTV:CAC',
    fields: [
      { name: 'avgOrderValue', label: 'Avg Order Value', defaultValue: 80, min: 0.01 },
      { name: 'purchasesPerYear', label: 'Orders / Year', defaultValue: 4, min: 0.1 },
      { name: 'avgRetentionYears', label: 'Avg Customer Lifespan (yrs)', defaultValue: 3, min: 0.1 },
      { name: 'grossMarginPct', label: 'Gross Margin (%)', defaultValue: 60, min: 1, max: 100 },
      { name: 'cac', label: 'Acquisition Cost (CAC)', defaultValue: 120, min: 0.01 }
    ],
    run: (v) => {
      const r = logic.calcLtvCac(v);
      return { stats: [{ label: 'Customer LTV', value: r.ltv }, { label: 'LTV : CAC Ratio', value: r.ratioLabel }, { label: 'Health Benchmark', value: r.health }] };
    }
  },
  'cash-register-till-counter': {
    actionLabel: 'Count Drawer',
    fields: [
      { name: 'hundreds', label: '100 Bills', defaultValue: 5, min: 0 },
      { name: 'fifties', label: '50 Bills', defaultValue: 4, min: 0 },
      { name: 'twenties', label: '20 Bills', defaultValue: 10, min: 0 },
      { name: 'tens', label: '10 Bills', defaultValue: 8, min: 0 },
      { name: 'fives', label: '5 Bills', defaultValue: 6, min: 0 },
      { name: 'ones', label: '1 Bills', defaultValue: 15, min: 0 },
      { name: 'coinsTotal', label: 'Coins Total', defaultValue: 12.5, min: 0 },
      { name: 'expectedTotal', label: 'Expected POS Total', defaultValue: 1000, min: 0 }
    ],
    run: (v) => {
      const r = logic.countCashTill(v);
      return { stats: [{ label: 'Counted Cash', value: r.totalCash }, { label: 'Variance', value: r.variance >= 0 ? `+${r.variance}` : r.variance }] };
    }
  },
  'shipping-dimensional-weight-calculator': {
    actionLabel: 'Calculate Billable Weight',
    fields: [
      { name: 'lengthCm', label: 'Length (cm)', defaultValue: 40, min: 1 },
      { name: 'widthCm', label: 'Width (cm)', defaultValue: 30, min: 1 },
      { name: 'heightCm', label: 'Height (cm)', defaultValue: 20, min: 1 },
      { name: 'actualWeightKg', label: 'Actual Scale Weight (kg)', defaultValue: 3.2, min: 0.01 },
      { name: 'divisor', label: 'Carrier Divisor (usually 5000)', defaultValue: 5000, min: 1000 }
    ],
    run: (v) => {
      const r = logic.calcDimensionalWeight(v);
      return { stats: [{ label: 'Dimensional Weight', value: `${r.dimWeightKg} kg` }, { label: 'Billable Weight', value: `${r.billableKg} kg` }, { label: 'Applied Rule', value: r.billedBy }] };
    }
  },
  'staff-shift-coverage-calculator': {
    actionLabel: 'Calculate Labor %',
    fields: [
      { name: 'staffCount', label: 'Staff on Shift', defaultValue: 4, min: 1 },
      { name: 'shiftHours', label: 'Hours / Staff', defaultValue: 8, min: 1 },
      { name: 'hourlyWage', label: 'Avg Hourly Wage', defaultValue: 18, min: 0 },
      { name: 'dailySales', label: 'Daily Sales Revenue', defaultValue: 2800, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcStaffShiftLabor(v);
      return { stats: [{ label: 'Total Shift Hours', value: r.totalHours }, { label: 'Shift Labor Cost', value: r.laborCost }, { label: 'Labor % of Sales', value: `${r.laborPct}%` }] };
    }
  },
  'discount-margin-impact-calculator': {
    actionLabel: 'Calculate Required Lift',
    fields: [
      { name: 'currentMarginPct', label: 'Current Gross Margin (%)', defaultValue: 40, min: 1, max: 99 },
      { name: 'discountPct', label: 'Proposed Sale Discount (%)', defaultValue: 15, min: 0, max: 98 }
    ],
    run: (v) => {
      const r = logic.calcDiscountVolumeLift(v);
      return { stats: [{ label: 'Post-Discount Margin', value: `${r.newMarginPct}%` }, { label: 'Unit Volume Lift Needed', value: `+${r.requiredVolumeLiftPct}%` }] };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
