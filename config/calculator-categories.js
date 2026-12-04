import { PUBLIC_TOOLS, getToolById } from './tool-registry.js';

/**
 * Dedicated 16-category taxonomy mapping all existing calculator tools cleanly
 * without duplicating implementations or altering canonical tool routes.
 */
export const CALCULATOR_CATEGORIES = Object.freeze([
  {
    id: 'finance-calculators',
    name: 'Finance Calculators',
    description: 'Loans, EMI, GST tax, compound savings, FIRE target, SIP step-up, debt payoff, and inflation.',
    icon: 'Landmark',
    toolIds: [
      'loan-emi-calculator',
      'gst-calculator',
      'savings-calculator',
      'tip-calculator',
      'emergency-fund-calculator',
      'debt-snowball-calculator',
      'net-worth-calculator',
      'inflation-impact-calculator',
      'fire-number-calculator',
      'rule-of-72-calculator',
      'budget-50-30-20-calculator',
      'credit-card-payoff-calculator',
      'sip-step-up-calculator',
      'currency-exchange-fee-calculator'
    ]
  },
  {
    id: 'business-calculators',
    name: 'Business Calculators',
    description: 'Profit margin, break-even volume, inventory ROP, LTV/CAC, meeting cost, and retail pricing.',
    icon: 'Briefcase',
    toolIds: [
      'profit-margin-markup-calculator',
      'break-even-units-calculator',
      'inventory-reorder-point-calculator',
      'invoice-line-total-builder',
      'customer-ltv-cac-calculator',
      'cash-register-till-counter',
      'shipping-dimensional-weight-calculator',
      'discount-margin-impact-calculator',
      'retail-sku-barcode-ean-validator',
      'meeting-cost-calculator',
      'break-even-productivity-calculator',
      'outreach-reply-rate-calculator'
    ]
  },
  {
    id: 'math-calculators',
    name: 'Mathematics Calculators',
    description: 'Precision arithmetic, percentage change & difference, aspect & golden ratios, and subnet math.',
    icon: 'Calculator',
    toolIds: [
      'basic-calculator',
      'percentage-calculator',
      'image-aspect-ratio-calculator',
      'golden-ratio-layout-calculator',
      'ipv4-subnet-cidr-calculator',
      'unix-chmod-permissions-calculator'
    ]
  },
  {
    id: 'health-fitness-calculators',
    name: 'Health & Fitness Calculators',
    description: 'BMI, TDEE/BMR, body fat, hydration, sleep cycles, 1RM strength, HR zones, pace, and VO2 max.',
    icon: 'HeartPulse',
    toolIds: [
      'water-intake-calculator',
      'bmi-calculator',
      'bmr-tdee-calculator',
      'ideal-body-weight-calculator',
      'body-fat-navy-calculator',
      'waist-to-height-ratio-calculator',
      'target-sleep-bedtime-calculator',
      'caffeine-half-life-calculator',
      'blood-alcohol-estimator',
      'pregnancy-due-date-calculator',
      'sleep-cycle-calculator',
      'running-pace-split-calculator',
      'one-rep-max-calculator',
      'heart-rate-zones-calculator',
      'cycling-power-watts-kg-calculator',
      'calories-burned-met-calculator',
      'vo2-max-cooper-estimator',
      'wilks-strength-score-calculator',
      'swim-pace-css-calculator',
      'step-stride-distance-calculator',
      'race-hydration-sodium-calculator',
      'pediatric-growth-bmi-helper'
    ]
  },
  {
    id: 'construction-calculators',
    name: 'Construction Calculators',
    description: 'Concrete bags, flooring tiles, masonry bricks, stairs, roof rafters, lumber, drywall, and pipes.',
    icon: 'Hammer',
    toolIds: [
      'concrete-volume-bag-calculator',
      'tile-flooring-waste-calculator',
      'brick-masonry-wall-calculator',
      'staircase-riser-tread-calculator',
      'roof-pitch-rafter-calculator',
      'lumber-board-feet-calculator',
      'gravel-mulch-tonnage-calculator',
      'drywall-sheet-estimator',
      'pipe-flow-volume-calculator',
      'paint-coverage-calculator'
    ]
  },
  {
    id: 'electrical-calculators',
    name: 'Electrical Calculators',
    description: 'Wire voltage drop, appliance kWh cost, AC BTU tonnage, rooftop solar sizing, LED & EV charging.',
    icon: 'Zap',
    toolIds: [
      'wire-gauge-voltage-drop-calculator',
      'electricity-bill-estimator',
      'ac-tonnage-calculator',
      'solar-panel-sizing-calculator',
      'solar-rooftop-co2-offset-calculator',
      'led-vs-incandescent-savings-calculator',
      'appliance-standby-phantom-load-calculator',
      'ev-charging-cost-calculator'
    ]
  },
  {
    id: 'vehicle-calculators',
    name: 'Vehicle Calculators',
    description: 'Fuel trip cost, EV vs. petrol 5-year TCO, tire speedo error, depreciation, lease vs. buy, and payload.',
    icon: 'Car',
    toolIds: [
      'fuel-cost-calculator',
      'ev-vs-petrol-cost-comparator',
      'tire-size-speedometer-calculator',
      'vehicle-depreciation-calculator',
      'car-lease-vs-buy-calculator',
      'speed-time-pace-calculator',
      'parking-commute-pass-calculator',
      'cargo-payload-balance-calculator',
      'service-interval-predictor'
    ]
  },
  {
    id: 'time-date-calculators',
    name: 'Time & Date Calculators',
    description: 'Exact age, date duration, commute hours, download duration, workdays deadline, and visa stay counters.',
    icon: 'Clock',
    toolIds: [
      'age-calculator',
      'date-difference-calculator',
      'commute-time-calculator',
      'screen-time-estimator',
      'reading-time-calculator',
      'speech-duration-calculator',
      'file-download-time-calculator',
      'work-hours-timesheet-calculator',
      'deadline-workday-calculator',
      'birthday-milestone-finder',
      'visa-stay-days-counter'
    ]
  },
  {
    id: 'education-calculators',
    name: 'Education Calculators',
    description: 'GPA/CGPA, final grade needed, weighted course score, attendance ratio, tuition net cost, and 529 goals.',
    icon: 'GraduationCap',
    toolIds: [
      'gpa-cgpa-calculator',
      'grade-needed-calculator',
      'weighted-grade-calculator',
      'attendance-percentage-calculator',
      'scholarship-loan-net-cost-calculator',
      'college-savings-529-estimator',
      'flashcard-spaced-interval-calculator',
      'school-supply-budget-planner'
    ]
  },
  {
    id: 'shopping-calculators',
    name: 'Shopping Calculators',
    description: 'Discounts, coupon stacking, bulk savings, reverse sales tax, cost-per-wear, loyalty points, and duty.',
    icon: 'ShoppingBag',
    toolIds: [
      'discount-calculator',
      'bulk-savings-calculator',
      'sales-tax-reverse-calculator',
      'installment-cost-comparator',
      'cost-per-wear-calculator',
      'price-per-area-calculator',
      'loyalty-points-value-calculator',
      'customs-duty-estimator',
      'coupon-stack-calculator',
      'subscription-audit-calculator',
      'unit-price-grocery-comparator'
    ]
  },
  {
    id: 'kitchen-food-calculators',
    name: 'Kitchen & Food Calculators',
    description: 'Recipe scaling, coffee brew ratios, baker dough hydration, macros, roast timers, and party catering.',
    icon: 'Utensils',
    toolIds: [
      'recipe-scaler',
      'coffee-ratio-calculator',
      'dough-hydration-calculator',
      'calorie-macro-splitter',
      'protein-intake-calculator',
      'roast-cooking-time-calculator',
      'party-food-quantity-calculator',
      'baby-feeding-schedule-calculator',
      'cake-servings-tier-calculator',
      'party-drink-ice-calculator',
      'catering-cost-per-head-calculator'
    ]
  },
  {
    id: 'agriculture-calculators',
    name: 'Agriculture Calculators',
    description: 'Seed rate, NPK nutrient blend, irrigation volume, livestock rations, grain shrink, compost, and rainwater.',
    icon: 'Sprout',
    toolIds: [
      'seed-rate-acreage-calculator',
      'fertilizer-npk-ratio-calculator',
      'irrigation-water-volume-calculator',
      'livestock-feed-ration-calculator',
      'grain-moisture-shrink-calculator',
      'greenhouse-heating-btu-calculator',
      'sprayer-tank-mix-calculator',
      'planting-row-spacing-counter',
      'compost-carbon-nitrogen-calculator',
      'rainwater-harvesting-calculator',
      'crop-yield-per-hectare-calculator'
    ]
  },
  {
    id: 'travel-calculators',
    name: 'Travel Calculators',
    description: 'Group expense splitting, flight arrival timezones, baggage allowance, hotel stays, ETAs, and flight CO2.',
    icon: 'Plane',
    toolIds: [
      'trip-budget-splitter',
      'flight-time-timezone-calculator',
      'baggage-weight-allowance-checker',
      'hotel-stay-total-calculator',
      'road-trip-eta-calculator',
      'luggage-volume-calculator',
      'altitude-boiling-point-calculator',
      'travel-itinerary-time-builder',
      'flight-emissions-estimator'
    ]
  },
  {
    id: 'salary-payroll-calculators',
    name: 'Salary & Payroll Calculators',
    description: 'Monthly/annual CTC & take-home salary, true hourly wage, staff shift labor %, and sitter pay.',
    icon: 'Wallet',
    toolIds: [
      'salary-calculator',
      'hourly-rate-value-calculator',
      'staff-shift-coverage-calculator',
      'babysitter-pay-calculator',
      'allowance-chore-points-calculator'
    ]
  },
  {
    id: 'home-property-calculators',
    name: 'Home & Property Calculators',
    description: 'Room area, water tanks, rent-to-income, buy vs. rent, moving boxes, home water, and venue sizing.',
    icon: 'Home',
    toolIds: [
      'room-area-calculator',
      'water-tank-capacity-calculator',
      'laundry-cost-calculator',
      'moving-box-estimator',
      'rent-to-income-calculator',
      'buy-vs-rent-calculator',
      'diaper-cost-budget-calculator',
      'home-water-footprint-calculator',
      'venue-space-capacity-calculator',
      'event-budget-allocator',
      'wedding-guest-seating-calculator'
    ]
  },
  {
    id: 'statistics-data-calculators',
    name: 'Statistics & Data Calculators',
    description: 'SLA uptime, PERT project buffer, sprint capacity, focus ratio, display PPI, readability, and scores.',
    icon: 'BarChart3',
    toolIds: [
      'decision-matrix-scorer',
      'sla-uptime-calculator',
      'project-buffer-estimator',
      'team-capacity-planner',
      'focus-ratio-analyzer',
      'ppi-screen-density-calculator',
      'password-crack-time-estimator',
      'carbon-footprint-commute-calculator',
      'plastic-bottle-waste-calculator',
      'paper-trees-saved-calculator',
      'child-height-predictor',
      'invitation-rsvp-headcount-estimator',
      'keyword-density-analyzer',
      'essay-reading-level-analyzer',
      'habit-streak-calculator',
      'file-size-transfer-calculator',
      'ab-sample-size-calculator'
    ]
  }
]);

const TOOL_CATEGORY_LOOKUP = new Map();
for (const cat of CALCULATOR_CATEGORIES) {
  for (const toolId of cat.toolIds) {
    TOOL_CATEGORY_LOOKUP.set(toolId, cat);
  }
}

export function getCalculatorCategoryById(catId) {
  return CALCULATOR_CATEGORIES.find((c) => c.id === catId) || null;
}

export function getCalculatorCategoryForTool(toolId) {
  return TOOL_CATEGORY_LOOKUP.get(toolId) || null;
}

export function getCalculatorsForCategory(catId) {
  const cat = getCalculatorCategoryById(catId);
  if (!cat) return [];
  return cat.toolIds.map((id) => getToolById(id)).filter(Boolean);
}

export function getAllCalculators() {
  const list = [];
  const seen = new Set();
  for (const cat of CALCULATOR_CATEGORIES) {
    for (const id of cat.toolIds) {
      if (seen.has(id)) continue;
      const tool = getToolById(id);
      if (tool) {
        seen.add(id);
        list.push({ ...tool, calcCategoryId: cat.id, calcCategoryName: cat.name });
      }
    }
  }
  // Ensure strict consistency if new calculators exist in PUBLIC_TOOLS
  for (const t of PUBLIC_TOOLS) {
    if (!seen.has(t.id) && (t.sectorId === 'calculators' || /-calculator$/i.test(t.id))) {
      seen.add(t.id);
      list.push({ ...t, calcCategoryId: 'math-calculators', calcCategoryName: 'Mathematics Calculators' });
    }
  }
  return list;
}
