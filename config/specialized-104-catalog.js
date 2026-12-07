/**
 * EverydayKit 2.0 — 104 Specialized & Quantitative Domain Utilities (Batch 5).
 * Activates all 9 previously unpopulated specialized sectors plus 8 advanced Math & Statistics calculators
 * to advance the public live catalog from 446 -> 550 tested utilities (1,400 total catalog maintained).
 */

const CREATED = '2026-12-07';
const UPDATED = '2026-12-07';

const RAW_SPECIALIZED = [
  // 1. Real Estate & Property (12 tools -> real-estate-analytics)
  ['cap-rate-noi-calculator', 'Cap Rate & NOI Calculator', 'real-estate-property', 'real-estate-analytics', 'Calculate effective gross income, Net Operating Income (NOI), capitalization rate, and GRM.', ['cap rate', 'noi', 'rental property', 'valuation'], 'Building2', true],
  ['property-stamp-duty-calculator', 'Stamp Duty & Registration Calculator', 'real-estate-property', 'real-estate-analytics', 'Estimate stamp duty, registration charges, legal fees, and total property acquisition outlay.', ['stamp duty', 'registration', 'property tax', 'deed'], 'FileCheck', false],
  ['cash-on-cash-yield-calculator', 'Cash-on-Cash Rental Yield Calculator', 'real-estate-property', 'real-estate-analytics', 'Measure annual pre-tax cash flow return against total down payment, closing, and rehab cash invested.', ['cash on cash', 'rental yield', 'real estate roi'], 'TrendingUp', true],
  ['dscr-lending-ratio-calculator', 'DSCR Mortgage Coverage Calculator', 'real-estate-property', 'real-estate-analytics', 'Compute Debt Service Coverage Ratio (DSCR) and monthly NOI cushion for commercial and rental loans.', ['dscr', 'debt service', 'underwriting', 'loan'], 'ShieldCheck', false],
  ['mortgage-closing-costs-estimator', 'Mortgage Closing Costs Estimator', 'real-estate-property', 'real-estate-analytics', 'Project origination fees, title/appraisal charges, prepaid escrow reserves, and total cash to close.', ['closing costs', 'escrow', 'mortgage', 'buyer'], 'Receipt', false],
  ['home-equity-appreciation-projector', 'Home Equity & Appreciation Projector', 'real-estate-property', 'real-estate-analytics', 'Forecast multi-year property value growth, remaining principal balance, and net homeowner equity.', ['home equity', 'appreciation', 'net worth', 'property'], 'LineChart', false],
  ['refinance-break-even-calculator', 'Mortgage Refinance Break-Even Calculator', 'real-estate-property', 'real-estate-analytics', 'Find months required for lower monthly payments to recoup refinance closing fees and 3-year net gain.', ['refinance', 'break even', 'mortgage rate'], 'RefreshCw', false],
  ['mortgage-points-buydown-calculator', 'Mortgage Discount Points Calculator', 'real-estate-property', 'real-estate-analytics', 'Evaluate upfront discount point cost versus monthly rate savings and break-even horizon.', ['mortgage points', 'buydown', 'interest rate'], 'Percent', false],
  ['hoa-special-assessment-splitter', 'HOA Special Assessment Splitter', 'real-estate-property', 'real-estate-analytics', 'Allocate association capital assessments equally per unit or by proportional ownership percentage.', ['hoa', 'condo assessment', 'split'], 'Users', false],
  ['price-per-sqft-comparator', 'Property Price Per Sq-Ft Comparator', 'real-estate-property', 'real-estate-analytics', 'Compare two real estate listings side by side on price per square foot and percentage spread.', ['price per sq ft', 'listing compare', 'real estate'], 'Scale', false],
  ['security-deposit-interest-calculator', 'Security Deposit Interest Calculator', 'real-estate-property', 'real-estate-analytics', 'Calculate statutory accrued interest on tenant security deposits minus itemized deductions.', ['security deposit', 'tenant', 'lease refund'], 'Landmark', false],
  ['prorated-rent-calculator', 'Prorated Monthly Rent Calculator', 'real-estate-property', 'real-estate-analytics', 'Compute daily rent rate, move-in/move-out prorated amount, and unused days credit.', ['prorated rent', 'daily rent', 'tenant', 'lease'], 'CalendarDays', false],

  // 2. Legal & Compliance (10 tools -> legal-timers)
  ['statutory-notice-deadline-calculator', 'Statutory Notice Deadline Calculator', 'legal-compliance', 'legal-timers', 'Compute exact legal notice expiration dates using either calendar days or Mon–Fri business days.', ['notice period', 'legal deadline', 'calendar days'], 'CalendarCheck', true],
  ['contract-renewal-opt-out-planner', 'Contract Auto-Renewal Alert Planner', 'legal-compliance', 'legal-timers', 'Find the final opt-out notice date and internal legal review reminder before contract renewal.', ['contract renewal', 'opt out', 'notice deadline'], 'FileClock', true],
  ['nda-retention-expiry-calculator', 'NDA & Confidentiality Expiry Calculator', 'legal-compliance', 'legal-timers', 'Determine agreement end date and post-termination confidentiality survival expiration.', ['nda', 'confidentiality', 'retention', 'survival'], 'Lock', false],
  ['statute-limitations-date-calculator', 'Statute of Limitations Date Estimator', 'legal-compliance', 'legal-timers', 'Project base claim expiration and tolling-adjusted filing cutoff dates from an incident date.', ['statute of limitations', 'filing deadline', 'legal'], 'Scale', false],
  ['statutory-late-interest-calculator', 'Statutory Late Payment Interest Calculator', 'legal-compliance', 'legal-timers', 'Calculate simple or daily-compounded statutory interest on overdue invoices or judgments.', ['late interest', 'judgment', 'overdue balance'], 'Percent', false],
  ['gdpr-breach-72h-timer', 'GDPR 72-Hour Breach Deadline Calculator', 'legal-compliance', 'legal-timers', 'Compute UTC supervisory reporting cutoff and internal DPO triage deadlines upon breach discovery.', ['gdpr', '72 hours', 'data breach', 'compliance'], 'ShieldAlert', true],
  ['ip-term-duration-estimator', 'Trademark, Patent & Copyright Term Estimator', 'legal-compliance', 'legal-timers', 'Estimate statutory protection and renewal years for trademarks, utility patents, and works for hire.', ['trademark', 'patent', 'copyright', 'ip term'], 'Award', false],
  ['liquidated-damages-cap-calculator', 'Liquidated Damages & Cap Calculator', 'legal-compliance', 'legal-timers', 'Calculate daily delay penalties against contractual liability caps to see enforceable damages.', ['liquidated damages', 'penalty cap', 'sla breach'], 'AlertTriangle', false],
  ['severance-notice-pay-calculator', 'Severance & PTO Payout Calculator', 'legal-compliance', 'legal-timers', 'Estimate statutory/contractual severance weeks, unused PTO payout, and benefits continuation.', ['severance', 'pto payout', 'termination'], 'Wallet', false],
  ['arbitration-filing-fee-estimator', 'Arbitration Filing Fee & Split Estimator', 'legal-compliance', 'legal-timers', 'Estimate tiered dispute administration fees and equal per-party cost allocation.', ['arbitration', 'dispute fee', 'mediation'], 'Landmark', false],

  // 3. E-Commerce Operations (12 tools -> ecommerce-pricing)
  ['marketplace-net-payout-calculator', 'Marketplace Net Payout & Margin Calculator', 'ecommerce-operations', 'ecommerce-pricing', 'Calculate marketplace commissions, card processing fees, payout, and net profit per order.', ['marketplace fee', 'payout', 'net profit', 'ecommerce'], 'Store', true],
  ['fba-fulfillment-margin-calculator', 'FBA Fulfillment & Storage Margin Calculator', 'ecommerce-operations', 'ecommerce-pricing', 'Compute referral fees, pick-and-pack fulfillment, storage costs, ROI %, and profit margin.', ['fba', 'amazon fees', 'fulfillment', 'unit margin'], 'Package', true],
  ['product-bundle-pricing-optimizer', 'Product Bundle Pricing Optimizer', 'ecommerce-operations', 'ecommerce-pricing', 'Set profitable bundle discounts factoring combined COGS and single-parcel shipping savings.', ['bundle pricing', 'discount', 'aov', 'ecommerce'], 'Layers', false],
  ['ecommerce-return-rate-impact-calculator', 'E-Commerce Return Rate Impact Calculator', 'ecommerce-operations', 'ecommerce-pricing', 'Quantify revenue loss, write-offs, reverse freight, and adjusted margin from order returns.', ['return rate', 'reverse logistics', 'margin drag'], 'RotateCcw', false],
  ['free-shipping-threshold-calculator', 'Free Shipping Threshold Optimizer', 'ecommerce-operations', 'ecommerce-pricing', 'Recommend a profitable free-shipping cart minimum based on shipping cost and gross margin.', ['free shipping', 'threshold', 'cart minimum'], 'Truck', true],
  ['abandoned-cart-recovery-roi-calculator', 'Cart Abandonment Recovery ROI Calculator', 'ecommerce-operations', 'ecommerce-pricing', 'Estimate recovered monthly orders, net revenue after coupon codes, and automation ROI multiple.', ['cart recovery', 'abandonment', 'email roi'], 'ShoppingCart', false],
  ['break-even-roas-calculator', 'Break-Even ROAS & Max CPA Calculator', 'ecommerce-operations', 'ecommerce-pricing', 'Calculate minimum Return on Ad Spend (ROAS) and maximum allowable CPA before losing margin.', ['roas', 'ad spend', 'cpa', 'break even'], 'TrendingUp', true],
  ['eoq-economic-order-calculator', 'EOQ Economic Order Quantity Calculator', 'ecommerce-operations', 'ecommerce-pricing', 'Solve optimal replenishment order size, annual order cadence, and days between purchase orders.', ['eoq', 'inventory', 'purchase order', 'restock'], 'Boxes', false],
  ['aov-lift-revenue-simulator', 'AOV Lift Revenue & Profit Simulator', 'ecommerce-operations', 'ecommerce-pricing', 'Model monthly added revenue and annual gross profit from raising Average Order Value.', ['aov', 'conversion', 'revenue growth'], 'BarChart3', false],
  ['landed-unit-cogs-calculator', 'Landed Unit COGS Calculator', 'ecommerce-operations', 'ecommerce-pricing', 'Compute true per-unit cost including factory price, international freight, customs duty, and prep.', ['landed cost', 'cogs', 'import freight', 'sku'], 'Calculator', false],
  ['promotional-discount-floor-calculator', 'Promo Discount Floor Price Calculator', 'ecommerce-operations', 'ecommerce-pricing', 'Find minimum safe selling price and maximum promo discount % that preserves target unit profit.', ['discount floor', 'promo price', 'margin floor'], 'Tag', false],
  ['inventory-turnover-dio-calculator', 'Inventory Turnover & DIO Calculator', 'ecommerce-operations', 'ecommerce-pricing', 'Measure annual stock turns and Days Inventory Outstanding (DIO) to spot slow-moving cash.', ['inventory turnover', 'dio', 'stock velocity'], 'Repeat', false],

  // 4. Science & Engineering (12 tools -> physics-chemistry)
  ['ohms-law-power-calculator', "Ohm's Law & Electrical Power Solver", 'science-engineering', 'physics-chemistry', 'Compute current (A / mA) and power dissipation (W) from voltage and circuit resistance.', ['ohms law', 'voltage', 'current', 'resistance', 'watts'], 'Zap', true],
  ['resistor-series-parallel-calculator', 'Series & Parallel Resistor Calculator', 'science-engineering', 'physics-chemistry', 'Compute equivalent resistance in both series and parallel configurations for 2–3 resistors.', ['resistors', 'series', 'parallel', 'circuit'], 'Cpu', false],
  ['molarity-dilution-calculator', 'Chemistry Molarity Dilution (C1V1=C2V2)', 'science-engineering', 'physics-chemistry', 'Solve exact stock solution dilution volumes, solvent addition, and dilution factor.', ['molarity', 'c1v1', 'chemistry', 'dilution'], 'FlaskConical', true],
  ['ideal-gas-law-calculator', 'Ideal Gas Law (PV = nRT) Solver', 'science-engineering', 'physics-chemistry', 'Compute ideal gas pressure in atm and kPa from moles, Kelvin temperature, and liter volume.', ['ideal gas', 'pv nrt', 'pressure', 'chemistry'], 'Atom', false],
  ['kinematics-motion-calculator', 'Linear Kinematics Equations Solver', 'science-engineering', 'physics-chemistry', 'Calculate final velocity, displacement, and average speed under constant acceleration.', ['kinematics', 'velocity', 'acceleration', 'physics'], 'Gauge', false],
  ['projectile-trajectory-calculator', 'Projectile Range & Max Height Calculator', 'science-engineering', 'physics-chemistry', 'Compute horizontal range, apex altitude, and flight duration from launch speed and angle.', ['projectile', 'trajectory', 'physics', 'range'], 'ArrowUpRight', false],
  ['density-mass-volume-calculator', 'Density & Water Buoyancy Calculator', 'science-engineering', 'physics-chemistry', 'Compute density in g/cm³ and kg/m³ with automatic float/sink prediction in water.', ['density', 'mass', 'volume', 'buoyancy'], 'Scale', false],
  ['kinetic-potential-energy-calculator', 'Kinetic & Potential Energy Calculator', 'science-engineering', 'physics-chemistry', 'Calculate kinetic energy, gravitational potential energy, and total mechanical joules.', ['kinetic energy', 'potential energy', 'joules'], 'Flame', false],
  ['wavelength-photon-energy-calculator', 'Wavelength, Frequency & Photon Energy', 'science-engineering', 'physics-chemistry', 'Convert electromagnetic wavelength (nm) into THz frequency, electron-volt energy, and spectrum band.', ['wavelength', 'frequency', 'photon', 'optics'], 'Sun', false],
  ['ph-hydronium-ion-calculator', 'pH, pOH, [H+] & [OH-] Calculator', 'science-engineering', 'physics-chemistry', 'Convert aqueous pH into pOH, hydronium/hydroxide molar concentrations, and acidity state.', ['ph', 'poh', 'acid', 'base', 'chemistry'], 'Droplets', true],
  ['pipe-reynolds-number-calculator', 'Reynolds Number Fluid Flow Calculator', 'science-engineering', 'physics-chemistry', 'Classify pipe fluid flow into laminar, transitional, or turbulent regimes via Reynolds number.', ['reynolds number', 'fluid mechanics', 'laminar', 'turbulent'], 'Wind', false],
  ['decibel-gain-ratio-calculator', 'Decibel (dB) Power & Voltage Ratio', 'science-engineering', 'physics-chemistry', 'Convert linear power or amplitude/voltage gain ratios into decibels accurately.', ['decibel', 'db', 'gain', 'acoustics', 'rf'], 'Volume2', false],

  // 5. HR & Recruiting (10 tools -> people-operations)
  ['job-offer-total-comp-comparator', 'Job Offer Total Comp Comparator', 'hr-recruiting', 'people-operations', 'Compare two job offers side by side across base salary, target bonus %, equity, and benefits.', ['job offer', 'total compensation', 'salary compare'], 'UserCheck', true],
  ['employee-attrition-rate-calculator', 'Employee Attrition & Retention Calculator', 'hr-recruiting', 'people-operations', 'Compute annualized workforce turnover and retention percentages from average headcount.', ['attrition', 'turnover rate', 'hr', 'retention'], 'Users', false],
  ['cost-per-hire-calculator', 'Recruiting Cost-Per-Hire Calculator', 'hr-recruiting', 'people-operations', 'Total job-board ads, recruiter fees, and interviewing hours divided across completed hires.', ['cost per hire', 'recruiting', 'talent acquisition'], 'Briefcase', true],
  ['pto-leave-accrual-calculator', 'PTO & Leave Accrual Projector', 'hr-recruiting', 'people-operations', 'Project year-end paid time off balance from monthly accrual rate and scheduled holidays.', ['pto', 'leave balance', 'accrual', 'hr'], 'Calendar', false],
  ['recruiting-funnel-yield-calculator', 'Hiring Funnel Pass-Through Calculator', 'hr-recruiting', 'people-operations', 'Measure screen rate, offer acceptance %, overall conversion %, and applicants per hire.', ['hiring funnel', 'recruiting metrics', 'conversion'], 'Filter', false],
  ['notice-period-last-working-day-calculator', 'Resignation Notice Last Working Day', 'hr-recruiting', 'people-operations', 'Compute exact final employment date and day of week from resignation date and notice period.', ['notice period', 'last working day', 'resignation'], 'CalendarCheck', false],
  ['overtime-shift-differential-calculator', 'Overtime & Shift Differential Pay', 'hr-recruiting', 'people-operations', 'Calculate regular pay, shift differential premium, and 1.5x/2x weekly overtime gross pay.', ['overtime', 'shift differential', 'payroll'], 'Clock', false],
  ['employee-training-roi-calculator', 'Employee Training ROI Calculator', 'hr-recruiting', 'people-operations', 'Evaluate L&D cost per participant, annual productivity gain, and net training ROI %.', ['training roi', 'learning', 'hr'], 'GraduationCap', false],
  ['headcount-burn-rate-calculator', 'Fully Loaded Headcount Burn Calculator', 'hr-recruiting', 'people-operations', 'Model fully burdened annual cost per hire and monthly payroll burn impact of planned hiring.', ['headcount', 'payroll burn', 'employer burden'], 'Wallet', false],
  ['candidate-interview-scorecard-calculator', 'Weighted Candidate Interview Scorecard', 'hr-recruiting', 'people-operations', 'Compute weighted rubric score out of 5 and standardized Hire / Hold hiring guidance.', ['interview scorecard', 'candidate', 'rubric'], 'ClipboardCheck', false],

  // 6. Logistics & Supply Chain (10 tools -> freight-routing)
  ['container-load-cbm-calculator', 'Shipping Container CBM & Utilization', 'logistics-supply-chain', 'freight-routing', 'Calculate carton cubic meters, container count, and fill % for 20ft GP, 40ft GP, and 40ft HC.', ['cbm', 'container load', 'ocean freight', 'shipping'], 'Truck', true],
  ['pallet-tihi-stacking-calculator', 'Pallet Ti-Hi Pattern Calculator', 'logistics-supply-chain', 'freight-routing', 'Optimize cases per layer (Ti), vertical layers (Hi), and 90° footprint rotation on standard pallets.', ['pallet', 'ti hi', 'warehouse', 'stacking'], 'Boxes', true],
  ['air-ocean-chargeable-weight-calculator', 'Air & Ocean Chargeable Weight Calculator', 'logistics-supply-chain', 'freight-routing', 'Compare actual gross kg against IATA volumetric air or courier weight to predict billing basis.', ['chargeable weight', 'air freight', 'volumetric'], 'Plane', false],
  ['supply-chain-otif-calculator', 'Supply Chain OTIF Score Calculator', 'logistics-supply-chain', 'freight-routing', 'Track On-Time %, In-Full %, and combined On-Time In-Full (OTIF) fulfillment KPI.', ['otif', 'delivery kpi', 'fulfillment', 'sla'], 'CheckCircle2', false],
  ['lead-time-safety-stock-calculator', 'Lead-Time Safety Stock & ROP Solver', 'logistics-supply-chain', 'freight-routing', 'Compute peak-minus-average demand safety stock buffer and warehouse reorder trigger point.', ['safety stock', 'reorder point', 'lead time'], 'Package', false],
  ['sku-freight-weight-allocator', 'SKU Freight Cost Allocation Calculator', 'logistics-supply-chain', 'freight-routing', 'Allocate shared LTL/FTL freight invoices across SKUs proportionally by weight and unit count.', ['freight allocation', 'ltl', 'cost per kg'], 'Scale', false],
  ['fleet-route-fuel-cost-calculator', 'Fleet Route Fuel & Mileage Cost Estimator', 'logistics-supply-chain', 'freight-routing', 'Estimate diesel liters, driver per-km operating expense, tolls, and per-km route cost.', ['fleet cost', 'trucking', 'route expense', 'diesel'], 'Map', false],
  ['dock-detention-fee-calculator', 'Carrier Dock Detention Fee Calculator', 'logistics-supply-chain', 'freight-routing', 'Calculate billable loading/unloading dwell minutes beyond free grace time and detention charges.', ['detention fee', 'dock dwell', 'carrier'], 'Clock', false],
  ['service-level-zscore-stock-calculator', 'Service-Level Z-Score Safety Stock', 'logistics-supply-chain', 'freight-routing', 'Calculate statistical safety stock units for 90%, 95%, 98%, or 99% cycle service targets.', ['z score', 'service level', 'inventory buffer'], 'Activity', false],
  ['customs-hs-landed-freight-calculator', 'Customs HS Tariff & Landed Freight', 'logistics-supply-chain', 'freight-routing', 'Estimate customs duty, import VAT on CIF+duty base, brokerage fee, and total landed cargo cost.', ['customs duty', 'hs code', 'cif', 'import vat'], 'Globe', false],

  // 7. Freelance & Consulting (10 tools -> consulting-billing)
  ['freelance-minimum-hourly-rate-calculator', 'Freelance Minimum Hourly Rate Calculator', 'freelance-consulting', 'consulting-billing', 'Back-solve your sustainable hourly and day rate from target net income, overhead, taxes, and billable hours.', ['hourly rate', 'freelance pricing', 'day rate'], 'Laptop', true],
  ['consulting-retainer-fee-calculator', 'Monthly Consulting Retainer Estimator', 'freelance-consulting', 'consulting-billing', 'Price recurring client retainers factoring priority SLA premiums and multi-month commitment discounts.', ['retainer', 'consulting fee', 'monthly'], 'Briefcase', true],
  ['billable-utilization-rate-calculator', 'Billable Utilization Rate Tracker', 'freelance-consulting', 'consulting-billing', 'Break down monthly hours into client billable %, non-billable ops/sales %, and idle capacity.', ['utilization rate', 'billable hours', 'consulting'], 'PieChart', false],
  ['project-scope-rush-quote-calculator', 'Project Scope Buffer & Rush Quote', 'freelance-consulting', 'consulting-billing', 'Apply uncertainty contingency, rush turnaround fees, and split upfront deposit vs. final balance.', ['rush fee', 'scope buffer', 'project quote'], 'Zap', false],
  ['quarterly-estimated-tax-calculator', 'Quarterly Freelance Tax Reserve Calculator', 'freelance-consulting', 'consulting-billing', 'Estimate self-employment tax, federal/income tax reserve, and true quarterly take-home profit.', ['quarterly tax', '1099', 'self employment tax'], 'Landmark', true],
  ['effective-blended-day-rate-calculator', 'Effective Blended Day Rate Calculator', 'freelance-consulting', 'consulting-billing', 'Discover real hourly and 8-hour day rate realized on fixed-fee projects after actual hours logged.', ['blended rate', 'effective hourly', 'fixed fee'], 'Clock', false],
  ['late-invoice-penalty-calculator', 'Late Client Invoice Fee Calculator', 'freelance-consulting', 'consulting-billing', 'Compute prorated contractual monthly late interest and flat admin charges on overdue invoices.', ['late fee', 'overdue invoice', 'freelance billing'], 'AlertCircle', false],
  ['sow-milestone-payment-splitter', 'SOW Milestone Payment Splitter', 'freelance-consulting', 'consulting-billing', 'Split fixed Statement of Work contracts across kickoff, midpoint, and final delivery invoices.', ['sow', 'milestones', 'invoice split'], 'Split', false],
  ['nonbillable-overhead-ratio-calculator', 'Admin Time & SaaS Overhead Analyzer', 'freelance-consulting', 'consulting-billing', 'Measure opportunity cost of unbilled admin work plus SaaS subscriptions on real hourly earnings.', ['overhead ratio', 'admin time', 'saas cost'], 'TrendingDown', false],
  ['freelance-platform-fee-calculator', 'Marketplace Commission & Net Payout', 'freelance-consulting', 'consulting-billing', 'Calculate net take-home payout after freelance platform commission, FX conversion, and transfer fees.', ['platform fee', 'commission', 'net payout'], 'CreditCard', false],

  // 8. Nonprofit & Community (10 tools -> community-programs)
  ['fundraising-campaign-pace-calculator', 'Fundraising Campaign Run-Rate Tracker', 'nonprofit-community', 'community-programs', 'Track percent funded, current daily donation pace, required daily pace, and projected campaign total.', ['fundraising', 'campaign goal', 'run rate', 'nonprofit'], 'HeartHandshake', true],
  ['matching-gift-impact-calculator', 'Donor Matching Gift Impact Calculator', 'nonprofit-community', 'community-programs', 'Calculate sponsor match contribution, remaining cap headroom, and total leveraged campaign funds.', ['matching gift', 'donor match', 'fundraiser'], 'Gift', true],
  ['volunteer-hours-economic-value-calculator', 'Volunteer Hours Economic Value Calculator', 'nonprofit-community', 'community-programs', 'Quantify contributed volunteer hours in in-kind dollar value and full-time staff equivalents (FTE).', ['volunteer hours', 'in kind value', 'fte'], 'Users', false],
  ['grant-program-overhead-ratio-calculator', 'Nonprofit Program-to-Overhead Ratio', 'nonprofit-community', 'community-programs', 'Verify program efficiency % vs. combined fundraising and administrative overhead against charity benchmarks.', ['program ratio', 'grant compliance', 'overhead'], 'PieChart', false],
  ['donor-retention-rate-calculator', 'Annual Donor Retention & Churn Calculator', 'nonprofit-community', 'community-programs', 'Compute year-over-year repeat donor retention %, lapsed donor count, and churn rate.', ['donor retention', 'churn', 'nonprofit analytics'], 'RefreshCw', false],
  ['charity-event-net-proceeds-calculator', 'Fundraiser Gala Ticket & Proceeds', 'nonprofit-community', 'community-programs', 'Calculate break-even tickets, gross ticket sales, and net mission proceeds after venue costs.', ['charity gala', 'ticket break even', 'fundraiser'], 'Ticket', false],
  ['endowment-annual-draw-calculator', 'Scholarship Endowment Draw Calculator', 'nonprofit-community', 'community-programs', 'Determine annual grant pool from endowment principal and spending rule % plus funded scholarships.', ['endowment', 'scholarship', 'grant draw'], 'GraduationCap', false],
  ['sponsorship-tier-revenue-planner', 'Community Event Sponsorship Planner', 'nonprofit-community', 'community-programs', 'Project total corporate sponsorship revenue and average contribution across Gold/Silver/Bronze tiers.', ['sponsorship', 'tiers', 'event funding'], 'Award', false],
  ['recurring-donor-ltv-calculator', 'Monthly Sustainer Donor LTV Calculator', 'nonprofit-community', 'community-programs', 'Calculate annualized gift and net lifetime donor value after card processing fees.', ['recurring donor', 'ltv', 'sustainer'], 'Heart', false],
  ['community-supply-kit-allocator', 'Relief & Supply Kit Budget Allocator', 'nonprofit-community', 'community-programs', 'Find maximum complete aid kits fundable within donor budget including logistics overhead.', ['relief kits', 'budget allocation', 'community'], 'Package', false],

  // 9. Hobbies & Crafts (10 tools -> maker-crafts)
  ['3d-print-filament-cost-calculator', '3D Print Filament & Power Cost', 'hobbies-crafts', 'maker-crafts', 'Calculate material filament cost with waste margin, electricity cost, and total 3D print expense.', ['3d printing', 'filament', 'pla', 'cost'], 'Box', true],
  ['yarn-yardage-skein-calculator', 'Knitting Yarn Skeins & Cost Estimator', 'hobbies-crafts', 'maker-crafts', 'Determine skeins to buy with gauge-swatch buffer and total yarn budget for knitting or crochet.', ['yarn', 'knitting', 'crochet', 'skeins'], 'Scissors', true],
  ['quilt-binding-backing-calculator', 'Quilt Binding & Backing Yardage', 'hobbies-crafts', 'maker-crafts', 'Compute binding strips, binding yardage, and longarm backing panels from quilt dimensions.', ['quilting', 'fabric yardage', 'binding', 'sewing'], 'Grid', false],
  ['epoxy-resin-mixing-ratio-calculator', 'Epoxy Resin & Hardener Mix Calculator', 'hobbies-crafts', 'maker-crafts', 'Split mold volume into exact Part A resin and Part B hardener milliliters with cup waste buffer.', ['epoxy resin', 'hardener ratio', 'casting'], 'Droplets', false],
  ['aquarium-volume-heater-calculator', 'Aquarium Volume & Heater Wattage', 'hobbies-crafts', 'maker-crafts', 'Calculate tank water capacity in liters and US gallons plus recommended aquarium heater wattage.', ['aquarium', 'fish tank', 'liters', 'heater'], 'Waves', false],
  ['photography-nd-filter-exposure-calculator', 'Photography ND Filter Shutter Solver', 'hobbies-crafts', 'maker-crafts', 'Compute long-exposure shutter time and ND reduction factor for 1–20 stop neutral density filters.', ['nd filter', 'shutter speed', 'photography', 'exposure'], 'Camera', true],
  ['laser-cutter-material-cost-calculator', 'Laser Cutter Material & Machine Cost', 'hobbies-crafts', 'maker-crafts', 'Estimate pro-rata sheet cost with nesting waste plus laser run-time machine cost per part.', ['laser cutter', 'cnc', 'kerf', 'maker'], 'Flame', false],
  ['woodworking-shelf-lumber-cost-calculator', 'Woodworking Cutlist & Board-Foot Cost', 'hobbies-crafts', 'maker-crafts', 'Calculate board feet per board, total multi-board volume, and lumber spend for furniture builds.', ['woodworking', 'cutlist', 'board feet', 'carpentry'], 'Hammer', false],
  ['ceramic-kiln-firing-cost-calculator', 'Ceramic Kiln Firing Electricity Cost', 'hobbies-crafts', 'maker-crafts', 'Estimate peak kW draw, kWh consumed across relay duty cycle, and kiln firing utility cost.', ['kiln', 'pottery', 'ceramics', 'firing cost'], 'Zap', false],
  ['candle-wax-fragrance-load-calculator', 'Candle Wax & Fragrance Oil Calculator', 'hobbies-crafts', 'maker-crafts', 'Balance total poured candle weight into exact wax and fragrance oil grams at custom load %.', ['candle making', 'wax weight', 'fragrance oil'], 'Sun', false],

  // 10. Advanced Math & Statistics Calculators (8 tools -> calculators / core-calculators)
  ['scientific-trig-log-calculator', 'Scientific Trig, Log & Root Calculator', 'calculators', 'core-calculators', 'Evaluate sine, cosine, tangent, natural log, base-10 log, and square roots instantaneously.', ['scientific calculator', 'sin', 'cos', 'log', 'sqrt'], 'Calculator', true],
  ['fraction-arithmetic-simplifier-calculator', 'Fraction Arithmetic & Simplifier', 'calculators', 'core-calculators', 'Add, subtract, multiply, and divide two fractions with automatic GCD lowest-terms reduction.', ['fraction', 'simplify', 'numerator', 'denominator'], 'Divide', false],
  ['quadratic-equation-solver-calculator', 'Quadratic Equation & Vertex Solver', 'calculators', 'core-calculators', 'Solve ax² + bx + c = 0 for real or complex roots, discriminant, and parabola vertex.', ['quadratic', 'roots', 'parabola', 'algebra'], 'Braces', true],
  ['matrix-2x2-determinant-inverse-calculator', '2×2 Matrix Determinant & Inverse', 'calculators', 'core-calculators', 'Compute 2×2 matrix determinant, trace, invertibility status, and inverse entries.', ['matrix', 'determinant', 'linear algebra', 'inverse'], 'Grid', false],
  ['ratio-proportion-solver-calculator', 'Ratio & Proportion Cross-Solver', 'calculators', 'core-calculators', 'Solve A:B proportions, scale factors, and simplified integer aspect ratios cleanly.', ['ratio', 'proportion', 'scale factor'], 'Scale', false],
  ['gcd-lcm-prime-factors-calculator', 'GCD, LCM & Prime Factorization', 'calculators', 'core-calculators', 'Compute Greatest Common Divisor, Least Common Multiple, and full prime factors of integers.', ['gcd', 'lcm', 'prime factors', 'number theory'], 'Hash', false],
  ['statistics-mean-stddev-calculator', 'Mean, Median & Std Deviation Calculator', 'calculators', 'core-calculators', 'Compute count, mean, median, range, population σ, and sample standard deviation for datasets.', ['standard deviation', 'mean', 'median', 'statistics'], 'BarChart3', true],
  ['permutations-combinations-calculator', 'Permutations & Combinations (nPr / nCr)', 'calculators', 'core-calculators', 'Calculate exact ordered arrangements (nPr) and unordered combinations (nCr).', ['npr', 'ncr', 'combinations', 'permutations'], 'Shuffle', false]
];

const bySub = new Map();
for (const entry of RAW_SPECIALIZED) {
  const [id, , , subId] = entry;
  if (!bySub.has(subId)) bySub.set(subId, []);
  bySub.get(subId).push(id);
}

export const SPECIALIZED_104_TOOLS = Object.freeze(
  RAW_SPECIALIZED.map(([id, name, sectorId, subcategoryId, description, keywords, icon, popular]) => {
    const related = (bySub.get(subcategoryId) || []).filter((x) => x !== id).slice(0, 3);
    return {
      id,
      slug: id,
      name,
      category: sectorId,
      categoryLabel: sectorId,
      sectorId,
      subcategoryId,
      description,
      keywords,
      tags: keywords,
      path: `tools/${sectorId}/${id}.html`,
      modulePath: `./tools/specialized/${sectorId}/${id}.js`,
      icon,
      popular: Boolean(popular),
      trending: Boolean(popular),
      status: 'Tested',
      implementationStatus: 'tested',
      requiresUpload: false,
      supportsDownload: false,
      inputFormats: ['Form Inputs'],
      outputFormats: ['Calculated Results'],
      createdAt: CREATED,
      updatedAt: UPDATED,
      related
    };
  })
);
