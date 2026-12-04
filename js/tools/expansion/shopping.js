import * as logic from '../../logic/expansion/shopping.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'buy-vs-rent-calculator': {
    actionLabel: 'Compare Buy vs Rent',
    fields: [
      { name: 'buyPrice', label: 'Purchase Price', defaultValue: 600, min: 0 },
      { name: 'rentalPerUse', label: 'Rental Cost / Use', defaultValue: 60, min: 0.01 },
      { name: 'plannedUses', label: 'Planned Uses', defaultValue: 12, min: 1 },
      { name: 'resaleValue', label: 'Expected Resale Value', defaultValue: 150, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcBuyVsRent(v);
      return {
        stats: [
          { label: 'Net Buy Cost', value: r.netBuyCost },
          { label: 'Total Rent Cost', value: r.totalRentCost },
          { label: 'Break-Even Uses', value: r.breakEvenUses },
          { label: 'Verdict', value: r.recommendation }
        ]
      };
    }
  },
  'bulk-savings-calculator': {
    actionLabel: 'Compare Savings',
    fields: [
      { name: 'singlePrice', label: 'Standard Pack Price', defaultValue: 5, min: 0 },
      { name: 'singleQty', label: 'Standard Pack Units', defaultValue: 1, min: 1 },
      { name: 'bulkPrice', label: 'Bulk Pack Price', defaultValue: 42, min: 0 },
      { name: 'bulkQty', label: 'Bulk Pack Units', defaultValue: 12, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcBulkSavings(v);
      return {
        stats: [
          { label: 'Single Unit Cost', value: r.singleUnit },
          { label: 'Bulk Unit Cost', value: r.bulkUnit },
          { label: 'Unit Savings', value: `${r.savingsPct}%` }
        ]
      };
    }
  },
  'sales-tax-reverse-calculator': {
    actionLabel: 'Split Tax',
    fields: [
      { name: 'grossTotal', label: 'Tax-Inclusive Total', defaultValue: 118, min: 0 },
      { name: 'taxRatePercent', label: 'Sales Tax / VAT (%)', defaultValue: 18, min: 0, max: 100 }
    ],
    run: (v) => {
      const r = logic.splitReverseSalesTax(v);
      return {
        stats: [
          { label: 'Pre-Tax Price', value: r.preTax },
          { label: 'Tax Amount', value: r.taxPaid },
          { label: 'Receipt Total', value: r.gross }
        ]
      };
    }
  },
  'installment-cost-comparator': {
    actionLabel: 'Compare Cash vs BNPL',
    fields: [
      { name: 'cashPrice', label: 'Upfront Cash Price', defaultValue: 1000, min: 1 },
      { name: 'downPayment', label: 'Down Payment', defaultValue: 100, min: 0 },
      { name: 'monthlyPayment', label: 'Monthly Payment', defaultValue: 90, min: 0 },
      { name: 'months', label: 'Months', defaultValue: 12, min: 1 },
      { name: 'processingFee', label: 'Processing / Setup Fee', defaultValue: 25, min: 0 }
    ],
    run: (v) => {
      const r = logic.compareInstallmentVsCash(v);
      return {
        stats: [
          { label: 'Total Installment Cost', value: r.totalInstallment },
          { label: 'Extra Paid vs Cash', value: r.extraCost },
          { label: 'Extra Cost %', value: `${r.extraPct}%` }
        ]
      };
    }
  },
  'cost-per-wear-calculator': {
    actionLabel: 'Calculate Cost/Wear',
    fields: [
      { name: 'itemPrice', label: 'Item Price', defaultValue: 120, min: 0 },
      { name: 'wearsPerMonth', label: 'Expected Wears / Month', defaultValue: 4, min: 0.1 },
      { name: 'monthsUsed', label: 'Expected Months Used', defaultValue: 24, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcCostPerWear(v);
      return {
        stats: [
          { label: 'Total Wears', value: r.totalWears },
          { label: 'Cost Per Wear', value: r.costPerWear }
        ]
      };
    }
  },
  'price-per-area-calculator': {
    actionLabel: 'Calculate Unit Area Price',
    fields: [
      { name: 'totalPrice', label: 'Total Item Price', defaultValue: 240, min: 0 },
      { name: 'width', label: 'Width (ft / m)', defaultValue: 6, min: 0.01 },
      { name: 'length', label: 'Length (ft / m)', defaultValue: 8, min: 0.01 }
    ],
    run: (v) => {
      const r = logic.calcPricePerArea(v);
      return {
        stats: [
          { label: 'Total Area', value: r.area },
          { label: 'Price / Sq Unit', value: r.pricePerUnit }
        ]
      };
    }
  },
  'loyalty-points-value-calculator': {
    actionLabel: 'Evaluate Points',
    fields: [
      { name: 'pointsBalance', label: 'Your Points Balance', defaultValue: 25000, min: 0 },
      { name: 'cashValueAmount', label: 'Reward Cash Value', defaultValue: 100, min: 0 },
      { name: 'pointsRequired', label: 'Points Required for Reward', defaultValue: 10000, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcLoyaltyPointsValue(v);
      return {
        stats: [
          { label: 'Total Balance Value', value: r.totalBalanceValue },
          { label: 'Value / Point', value: r.valuePerPoint },
          { label: 'Cents (×100) / Point', value: r.centsPerPoint }
        ]
      };
    }
  },
  'customs-duty-estimator': {
    actionLabel: 'Estimate Landed Cost',
    fields: [
      { name: 'itemValue', label: 'Item Value', defaultValue: 200, min: 0 },
      { name: 'shippingCost', label: 'Shipping & Insurance', defaultValue: 30, min: 0 },
      { name: 'dutyPercent', label: 'Customs Duty (%)', defaultValue: 10, min: 0 },
      { name: 'vatPercent', label: 'Import VAT/GST (%)', defaultValue: 18, min: 0 }
    ],
    run: (v) => {
      const r = logic.estimateCustomsDuty(v);
      return {
        stats: [
          { label: 'CIF Value', value: r.cif },
          { label: 'Customs Duty', value: r.dutyAmount },
          { label: 'Import Tax', value: r.vatAmount },
          { label: 'Total Landed Cost', value: r.landedTotal }
        ]
      };
    }
  },
  'coupon-stack-calculator': {
    actionLabel: 'Stack Discounts',
    fields: [
      { name: 'originalPrice', label: 'Original Price', defaultValue: 1000, min: 0.01 },
      { name: 'firstDiscountPct', label: 'First Coupon (%)', defaultValue: 20, min: 0, max: 100 },
      { name: 'secondDiscountPct', label: 'Extra Promo (%)', defaultValue: 10, min: 0, max: 100 },
      { name: 'fixedVoucher', label: 'Fixed Voucher Amount', defaultValue: 50, min: 0 },
      { name: 'cashbackPct', label: 'Card Cashback (%)', defaultValue: 5, min: 0, max: 100 }
    ],
    run: (v) => {
      const r = logic.calcStackedCoupons(v);
      return {
        stats: [
          { label: 'Checkout Price', value: r.checkoutPrice },
          { label: 'Cashback Earned', value: r.cashbackAmount },
          { label: 'Effective Net Price', value: r.effectiveNet },
          { label: 'Effective Savings', value: `${r.effectiveDiscountPct}%` }
        ]
      };
    }
  },
  'subscription-audit-calculator': {
    actionLabel: 'Audit Subscriptions',
    fields: [
      { name: 'monthly1', label: 'Streaming / Media ($/mo)', defaultValue: 15, min: 0 },
      { name: 'monthly2', label: 'Software / Cloud ($/mo)', defaultValue: 12, min: 0 },
      { name: 'monthly3', label: 'Gym / Other Monthly ($/mo)', defaultValue: 25, min: 0 },
      { name: 'yearlySubs', label: 'Annual Plans Total ($/yr)', defaultValue: 120, min: 0 }
    ],
    run: (v) => {
      const r = logic.auditSubscriptions(v);
      return {
        stats: [
          { label: 'Monthly Average', value: r.monthlyTotal },
          { label: 'Annual Total', value: r.annualTotal },
          { label: '5-Year Total Spend', value: r.fiveYearCost }
        ]
      };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
