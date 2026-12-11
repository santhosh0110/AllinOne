/**
 * EverydayKit 2.0 — 200 New Everyday-Life Expansion Tools (20 subcategories × 10 tools).
 * Each entry has globally unique id/slug, sectorId, subcategoryId, tags, icon, and lifecycle status.
 * Tools are promoted from 'In Development' -> 'Tested' only after logic, UI, and unit tests pass.
 */

const CREATED = '2026-12-04';
const UPDATED = '2026-12-04';

const RAW_EXPANSION = [
  // 1. Personal Daily Life (10)
  ['habit-streak-calculator', 'Habit Streak Calculator', 'personal-daily-life', 'Calculate completion rate, longest streak projection, and days to target habit milestone.', ['habit', 'streak', 'consistency', 'routine'], 'CheckCircle2', true],
  ['sleep-cycle-calculator', 'Sleep Cycle Calculator', 'personal-daily-life', 'Find optimal 90-minute REM sleep bedtimes or wake-up times with wind-down buffer.', ['sleep', 'rem', 'bedtime', 'wake up'], 'Moon', true],
  ['morning-routine-planner', 'Morning Routine Planner', 'personal-daily-life', 'Calculate exact wake-up time from task durations and target departure time.', ['morning', 'schedule', 'routine', 'time block'], 'Sunrise', false],
  ['water-intake-calculator', 'Daily Water Intake Calculator', 'personal-daily-life', 'Estimate daily hydration target in liters and glasses by body weight and activity.', ['water', 'hydration', 'daily', 'health'], 'Droplets', true],
  ['commute-time-calculator', 'Commute Time Calculator', 'personal-daily-life', 'Calculate weekly, monthly, and yearly hours and workdays spent commuting.', ['commute', 'travel time', 'hours', 'workday'], 'Train', false],
  ['screen-time-estimator', 'Lifetime Screen Time Estimator', 'personal-daily-life', 'Project yearly and multi-year days spent on screens from daily usage hours.', ['screen time', 'digital', 'wellness', 'hours'], 'Smartphone', false],
  ['chore-rotation-generator', 'Chore Rotation Generator', 'personal-daily-life', 'Generate a balanced multi-week chore assignment schedule across household members.', ['chores', 'rotation', 'housemates', 'schedule'], 'Repeat', false],
  ['packing-list-generator', 'Packing Checklist Generator', 'personal-daily-life', 'Build a customized packing item checklist by trip length, climate, and trip style.', ['packing', 'checklist', 'travel', 'bag'], 'Luggage', false],
  ['reading-time-calculator', 'Book Reading Time Calculator', 'personal-daily-life', 'Estimate days and hours needed to finish a book by pages, WPM, and daily reading time.', ['reading', 'books', 'pages', 'speed'], 'BookOpen', false],
  ['decision-matrix-scorer', 'Personal Decision Matrix Scorer', 'personal-daily-life', 'Score and rank two options objectively across weighted personal priorities.', ['decision', 'matrix', 'compare', 'priority'], 'Scale', false],

  // 2. Home Management (10)
  ['electricity-bill-estimator', 'Appliance Electricity Cost Estimator', 'home-management', 'Compute daily, monthly, and yearly kWh usage and electricity cost for any appliance.', ['electricity', 'kwh', 'power', 'bill'], 'Zap', true],
  ['room-area-calculator', 'Room Floor & Wall Area Calculator', 'home-management', 'Calculate floor area, perimeter, and total wall surface minus doors and windows.', ['room', 'area', 'square feet', 'floor'], 'Square', false],
  ['paint-coverage-calculator', 'Interior Paint Volume Calculator', 'home-management', 'Estimate paint liters/gallons needed for wall dimensions, coats, and coverage rate.', ['paint', 'walls', 'liters', 'renovation'], 'Paintbrush', true],
  ['ac-tonnage-calculator', 'AC Capacity (BTU/Ton) Calculator', 'home-management', 'Recommend air conditioner BTU and tonnage from room area, ceiling, and sun exposure.', ['ac', 'btu', 'tonnage', 'cooling'], 'Wind', false],
  ['water-tank-capacity-calculator', 'Water Tank Volume Calculator', 'home-management', 'Compute rectangular or cylindrical water tank capacity in liters and US gallons.', ['water tank', 'volume', 'liters', 'cylinder'], 'Container', false],
  ['solar-panel-sizing-calculator', 'Home Solar Sizing Estimator', 'home-management', 'Estimate solar array kW size and panel count from monthly electricity kWh usage.', ['solar', 'panels', 'kw', 'rooftop'], 'Sun', false],
  ['laundry-cost-calculator', 'Monthly Laundry Cost Estimator', 'home-management', 'Calculate monthly and annual electricity, water, and detergent costs per wash load.', ['laundry', 'washing', 'utility', 'home'], 'Shirt', false],
  ['fridge-storage-planner', 'Food Shelf-Life & Fridge Planner', 'home-management', 'Calculate safe storage expiration dates for refrigerated, frozen, and pantry staples.', ['fridge', 'freezer', 'expiry', 'storage'], 'Thermometer', false],
  ['moving-box-estimator', 'Moving Box & Truck Estimator', 'home-management', 'Estimate cardboard boxes, packing tape, and truck volume by rooms and household size.', ['moving', 'boxes', 'relocation', 'truck'], 'Package', false],
  ['rent-to-income-calculator', 'Rent Affordability Ratio Calculator', 'home-management', 'Check rent-to-income percentage against the 30% housing rule and utilities budget.', ['rent', 'housing', 'affordability', 'ratio'], 'Home', false],

  // 3. Kitchen & Food (10)
  ['recipe-scaler', 'Recipe Ingredient Scaler', 'kitchen-food', 'Scale ingredient quantities proportionally between original and target serving counts.', ['recipe', 'servings', 'scale', 'cooking'], 'Utensils', true],
  ['baking-unit-converter', 'Baking Cups & Grams Converter', 'kitchen-food', 'Convert cups, tablespoons, teaspoons, ml, and grams accurately for flour, sugar, and butter.', ['baking', 'cups', 'grams', 'ingredients'], 'Scale', true],
  ['oven-temperature-converter', 'Oven Temp & Gas Mark Converter', 'kitchen-food', 'Convert Celsius, Fahrenheit, Fan-assisted oven temps, and UK Gas Marks.', ['oven', 'gas mark', 'celsius', 'fahrenheit'], 'Flame', false],
  ['coffee-ratio-calculator', 'Coffee Brew Ratio Calculator', 'kitchen-food', 'Calculate exact coffee grounds and water weights for pour-over, French press, or espresso.', ['coffee', 'ratio', 'espresso', 'pour over'], 'Coffee', true],
  ['dough-hydration-calculator', 'Bread Dough Hydration Calculator', 'kitchen-food', 'Compute baker percentages and total dough hydration from flour, water, salt, and yeast.', ['bread', 'dough', 'hydration', 'sourdough'], 'Wheat', false],
  ['calorie-macro-splitter', 'Meal Macro Gram Splitter', 'kitchen-food', 'Convert daily calorie target and protein/carb/fat percentages into exact gram targets.', ['macros', 'calories', 'protein', 'nutrition'], 'PieChart', false],
  ['protein-intake-calculator', 'Daily Protein Intake Calculator', 'kitchen-food', 'Recommend daily protein grams based on body weight and fitness or maintenance goal.', ['protein', 'grams', 'diet', 'nutrition'], 'Beef', false],
  ['roast-cooking-time-calculator', 'Roast Cooking Time Estimator', 'kitchen-food', 'Estimate total roasting time and target internal temperature by meat cut and weight.', ['roast', 'meat', 'cooking time', 'oven'], 'Clock', false],
  ['unit-price-grocery-comparator', 'Grocery Unit Price Comparator', 'kitchen-food', 'Compare two grocery packs by cost per 100g or 100ml to spot the true better deal.', ['grocery', 'unit price', 'compare', 'value'], 'ShoppingCart', false],
  ['party-food-quantity-calculator', 'Party Food Quantity Estimator', 'kitchen-food', 'Estimate main portions, sides, desserts, and drinks needed for guest headcount and duration.', ['party', 'catering', 'portions', 'guests'], 'Pizza', false],

  // 4. Shopping (10)
  ['buy-vs-rent-calculator', 'Buy vs. Rent Break-Even Calculator', 'shopping', 'Find how many uses or months make buying an item cheaper than renting it.', ['buy', 'rent', 'break even', 'value'], 'ArrowLeftRight', false],
  ['bulk-savings-calculator', 'Bulk Pack Savings Calculator', 'shopping', 'Compare bulk multi-pack cost per item and net savings against single-unit prices.', ['bulk', 'multi pack', 'unit cost', 'savings'], 'Boxes', false],
  ['sales-tax-reverse-calculator', 'Reverse Sales Tax Splitter', 'shopping', 'Extract pre-tax price and tax paid from a tax-inclusive receipt total.', ['sales tax', 'receipt', 'reverse tax', 'pre-tax'], 'Receipt', false],
  ['installment-cost-comparator', 'Cash vs. Installment Comparator', 'shopping', 'Compare upfront cash price against total BNPL/EMI payments, fees, and interest.', ['bnpl', 'installment', 'emi', 'cash'], 'CreditCard', true],
  ['cost-per-wear-calculator', 'Clothing Cost-Per-Wear Calculator', 'shopping', 'Calculate effective cost per wear for clothing or gear over expected wears.', ['wardrobe', 'cost per wear', 'fashion', 'value'], 'Shirt', false],
  ['price-per-area-calculator', 'Price Per Sq-Ft/Meter Calculator', 'shopping', 'Calculate unit price per square foot or square meter for rugs, tiles, or fabric.', ['fabric', 'rug', 'square foot', 'price'], 'Grid', false],
  ['loyalty-points-value-calculator', 'Loyalty Points Value Calculator', 'shopping', 'Compute cent/rupee value per reward point and compare redemption options.', ['rewards', 'points', 'cashback', 'loyalty'], 'Award', false],
  ['customs-duty-estimator', 'Import Duty & Landed Cost Estimator', 'shopping', 'Estimate total landed cost including shipping, customs duty %, and import VAT.', ['customs', 'import', 'duty', 'shipping'], 'Globe', false],
  ['coupon-stack-calculator', 'Stacked Coupon Discount Calculator', 'shopping', 'Calculate final price after sequential promo codes, fixed vouchers, and cashback.', ['coupon', 'promo code', 'cashback', 'stack'], 'Percent', true],
  ['subscription-audit-calculator', 'Subscription Spend Auditor', 'shopping', 'Total monthly and 5-year opportunity cost of recurring digital subscriptions.', ['subscriptions', 'audit', 'recurring', 'budget'], 'Repeat', false],

  // 5. Personal Finance (10)
  ['emergency-fund-calculator', 'Emergency Fund Runway Calculator', 'personal-finance', 'Calculate target 3–12 month emergency reserve and months needed to reach it.', ['emergency fund', 'savings goal', 'runway', 'safety'], 'Shield', true],
  ['debt-snowball-calculator', 'Debt Payoff Estimator', 'personal-finance', 'Estimate months to pay off debt and total interest saved with extra monthly payments.', ['debt', 'payoff', 'interest', 'extra payment'], 'TrendingDown', false],
  ['net-worth-calculator', 'Personal Net Worth Calculator', 'personal-finance', 'Sum liquid/fixed assets minus liabilities to calculate net worth and debt ratio.', ['net worth', 'assets', 'liabilities', 'wealth'], 'Landmark', true],
  ['inflation-impact-calculator', 'Inflation Purchasing Power Calculator', 'personal-finance', 'Calculate future equivalent cost and eroded purchasing power at an inflation rate.', ['inflation', 'purchasing power', 'future value', 'cpi'], 'TrendingUp', false],
  ['fire-number-calculator', 'FIRE Target Number Calculator', 'personal-finance', 'Calculate Financial Independence target from annual expenses and safe withdrawal rate.', ['fire', 'retirement', 'withdrawal rate', 'freedom'], 'Flame', true],
  ['rule-of-72-calculator', 'Rule of 72 & CAGR Calculator', 'personal-finance', 'Estimate years to double an investment and compute compound annual growth rate (CAGR).', ['rule of 72', 'cagr', 'doubling', 'investing'], 'BarChart2', false],
  ['budget-50-30-20-calculator', '50/30/20 Monthly Budget Allocator', 'personal-finance', 'Split net monthly income into Needs (50%), Wants (30%), and Savings/Debt (20%).', ['budget', '50 30 20', 'income', 'spending'], 'PieChart', true],
  ['credit-card-payoff-calculator', 'Credit Card Payoff Calculator', 'personal-finance', 'Calculate payoff months and interest cost for a balance, APR, and fixed payment.', ['credit card', 'apr', 'payoff', 'interest'], 'CreditCard', false],
  ['sip-step-up-calculator', 'Step-Up SIP Return Calculator', 'personal-finance', 'Project future corpus when monthly SIP investments increase by a fixed % every year.', ['sip', 'step up', 'mutual fund', 'compounding'], 'LineChart', false],
  ['hourly-rate-value-calculator', 'True Hourly Wage Calculator', 'personal-finance', 'Find real net hourly pay after commute time, unpaid prep hours, and work expenses.', ['hourly wage', 'time cost', 'salary', 'commute'], 'Clock', false],

  // 6. Office & Productivity (10)
  ['meeting-cost-calculator', 'Meeting Cost Calculator', 'office-productivity', 'Calculate the real-time salary cost of a meeting by attendees, hourly rate, and length.', ['meeting', 'cost', 'attendees', 'office'], 'Users', true],
  ['work-hours-timesheet-calculator', 'Weekly Timesheet & Overtime Calculator', 'office-productivity', 'Sum daily work shifts minus breaks and separate regular vs. overtime pay.', ['timesheet', 'overtime', 'hours', 'payroll'], 'Clock', false],
  ['eisenhower-matrix-sorter', 'Eisenhower Priority Classifier', 'office-productivity', 'Classify tasks into Do, Schedule, Delegate, or Eliminate quadrants by urgency/impact.', ['eisenhower', 'priority', 'matrix', 'quadrant'], 'LayoutGrid', false],
  ['sla-uptime-calculator', 'SLA Uptime & Downtime Calculator', 'office-productivity', 'Convert availability SLAs (e.g. 99.9%, 99.99%) into allowed monthly/yearly downtime.', ['sla', 'uptime', 'downtime', 'nines'], 'Activity', true],
  ['project-buffer-estimator', 'PERT 3-Point Duration Estimator', 'office-productivity', 'Compute PERT expected task duration and standard deviation from optimistic/pessimistic inputs.', ['pert', 'project', 'estimation', 'schedule'], 'GanttChart', false],
  ['team-capacity-planner', 'Sprint Team Capacity Calculator', 'office-productivity', 'Calculate net sprint engineering hours after PTO, holidays, and focus-factor overhead.', ['sprint', 'capacity', 'agile', 'team'], 'Calendar', false],
  ['break-even-productivity-calculator', 'Automation Time-Saved ROI Calculator', 'office-productivity', 'Find how many runs or weeks it takes for an automation script to pay back setup time.', ['roi', 'automation', 'time saved', 'workflow'], 'Zap', false],
  ['timezone-meeting-planner', 'Multi-Timezone Meeting Finder', 'office-productivity', 'Compare local working hours across 2–3 UTC offsets to highlight overlapping slots.', ['timezone', 'utc', 'meeting', 'remote'], 'Globe', false],
  ['deadline-workday-calculator', 'Business Days Deadline Calculator', 'office-productivity', 'Add N working days (excluding weekends) to a start date to find exact delivery date.', ['business days', 'deadline', 'workdays', 'calendar'], 'CalendarCheck', false],
  ['focus-ratio-analyzer', 'Deep Work vs. Meeting Ratio Analyzer', 'office-productivity', 'Compute weekly maker vs. meeting percentage and average uninterrupted focus block length.', ['deep work', 'focus', 'meetings', 'productivity'], 'Target', false],

  // 7. Education (10)
  ['gpa-cgpa-calculator', 'GPA & CGPA Calculator', 'education', 'Calculate semester GPA and updated cumulative CGPA across course credits and grades.', ['gpa', 'cgpa', 'credits', 'grades'], 'GraduationCap', true],
  ['grade-needed-calculator', 'Final Exam Score Needed Calculator', 'education', 'Find the minimum final exam percentage required to hit your target course grade.', ['exam', 'final grade', 'target', 'score'], 'Target', true],
  ['weighted-grade-calculator', 'Weighted Course Grade Calculator', 'education', 'Compute overall weighted percentage across assignments, quizzes, midterms, and finals.', ['weighted grade', 'assignments', 'course', 'score'], 'Percent', false],
  ['attendance-percentage-calculator', 'Attendance & Safe-Bunk Calculator', 'education', 'Check current attendance % and how many classes you must attend or can miss safely.', ['attendance', 'classes', 'college', 'percentage'], 'UserCheck', true],
  ['study-schedule-planner', 'Exam Revision Hours Allocator', 'education', 'Distribute available study hours across subjects weighted by difficulty and days left.', ['study plan', 'exam', 'revision', 'hours'], 'BookOpen', false],
  ['citation-apa-mla-formatter', 'APA & MLA Citation Formatter', 'education', 'Format clean APA 7th and MLA 9th bibliographic citations from author, year, title, and source.', ['citation', 'apa', 'mla', 'bibliography'], 'Quote', false],
  ['flashcard-spaced-interval-calculator', 'Spaced Repetition Review Scheduler', 'education', 'Compute upcoming SM-2 style flashcard review dates from ease factor and repetition count.', ['flashcards', 'spaced repetition', 'sm2', 'memory'], 'Brain', false],
  ['essay-reading-level-analyzer', 'Flesch Readability & Grade Analyzer', 'education', 'Calculate Flesch Reading Ease score and U.S. Grade Level for essays and articles.', ['readability', 'flesch', 'essay', 'grade level'], 'FileText', false],
  ['pomodoro-study-blocks-planner', 'Study Session Block Planner', 'education', 'Plan total focus cycles, break minutes, and finish clock time for a study session.', ['study', 'blocks', 'session', 'planner'], 'Timer', false],
  ['scholarship-loan-net-cost-calculator', 'Tuition Net Cost Calculator', 'education', 'Calculate annual and total degree net cost after scholarships, grants, and work-study.', ['tuition', 'scholarship', 'college cost', 'aid'], 'Award', false],

  // 8. Travel & Tourism (10)
  ['trip-budget-splitter', 'Group Trip Expense Splitter', 'travel-tourism', 'Calculate fair per-person share and who owes whom across group travel expenses.', ['trip', 'split', 'expenses', 'group'], 'Split', true],
  ['flight-time-timezone-calculator', 'Flight Arrival Local Time Calculator', 'travel-tourism', 'Compute destination local arrival date/time from departure time, flight duration, and TZ diff.', ['flight', 'arrival', 'timezone', 'jet lag'], 'Plane', true],
  ['baggage-weight-allowance-checker', 'Baggage Weight & Fee Checker', 'travel-tourism', 'Total bag weights against airline limits and estimate overweight baggage fees.', ['baggage', 'luggage', 'airline', 'weight'], 'Luggage', false],
  ['currency-exchange-fee-calculator', 'FX Spread & Card Markup Calculator', 'travel-tourism', 'Calculate hidden exchange rate markup % and net foreign currency received.', ['forex', 'currency', 'markup', 'exchange'], 'Coins', false],
  ['hotel-stay-total-calculator', 'Hotel Stay Total & Tax Calculator', 'travel-tourism', 'Calculate total stay price with nightly rate, occupancy tax %, and nightly resort fees.', ['hotel', 'resort fee', 'nightly', 'tax'], 'BedDouble', false],
  ['road-trip-eta-calculator', 'Road Trip ETA & Rest Stop Calculator', 'travel-tourism', 'Estimate arrival time including average driving speed and scheduled rest breaks.', ['road trip', 'eta', 'driving', 'stops'], 'MapPin', false],
  ['visa-stay-days-counter', '90/180-Day Visa Stay Counter', 'travel-tourism', 'Check total days used and remaining visa allowance inside a rolling 180-day window.', ['visa', 'schengen', '90 days', 'passport'], 'Stamp', false],
  ['luggage-volume-calculator', 'Suitcase Size & Volume Checker', 'travel-tourism', 'Calculate suitcase linear dimensions (L+W+H) and internal liters vs. carry-on limits.', ['suitcase', 'carry on', 'dimensions', 'liters'], 'Box', false],
  ['altitude-boiling-point-calculator', 'Altitude Temp & Boiling Point Estimator', 'travel-tourism', 'Estimate air temperature drop and water boiling point at mountain elevations.', ['altitude', 'mountain', 'boiling point', 'elevation'], 'Mountain', false],
  ['travel-itinerary-time-builder', 'Daily Itinerary Buffer Calculator', 'travel-tourism', 'Sum planned sightseeing stops, transit minutes, and remaining free time in a day.', ['itinerary', 'schedule', 'transit', 'trip'], 'Compass', false],

  // 9. Vehicle & Transport (10)
  ['ev-charging-cost-calculator', 'EV Charging Cost & Time Calculator', 'vehicle-transport', 'Estimate kWh added, charging duration, and electricity cost for home or DC charging.', ['ev', 'electric car', 'charging', 'kwh'], 'BatteryCharging', true],
  ['ev-vs-petrol-cost-comparator', 'EV vs. Petrol 5-Year Comparator', 'vehicle-transport', 'Compare multi-year energy, maintenance, and total running savings of EV vs. fuel vehicle.', ['ev', 'petrol', 'comparison', 'savings'], 'Car', false],
  ['tire-size-speedometer-calculator', 'Tire Diameter & Speedo Error Calculator', 'vehicle-transport', 'Compare OEM vs. new tire size diameter, sidewall height, and speedometer variance %.', ['tire', 'wheel', 'speedometer', 'diameter'], 'CircleDot', false],
  ['vehicle-depreciation-calculator', 'Car Depreciation & Resale Estimator', 'vehicle-transport', 'Project vehicle resale value over 1–10 years using annual depreciation curves.', ['depreciation', 'car value', 'resale', 'auto'], 'TrendingDown', false],
  ['car-lease-vs-buy-calculator', 'Auto Lease vs. Buy Comparator', 'vehicle-transport', 'Compare total 3-year cash outflow of leasing versus financing and keeping residual equity.', ['lease', 'buy car', 'auto', 'finance'], 'FileSpreadsheet', false],
  ['speed-time-pace-calculator', 'Speed, Distance & Duration Solver', 'vehicle-transport', 'Compute average speed or travel time cleanly in km/h, mph, and m/s.', ['speed', 'velocity', 'duration', 'mph'], 'Gauge', true],
  ['mpg-l100km-kml-converter', 'Fuel Economy Converter (MPG / L/100km)', 'vehicle-transport', 'Convert seamlessly between US MPG, UK MPG, L/100km, and km/L.', ['mpg', 'l/100km', 'km/l', 'fuel economy'], 'Fuel', true],
  ['parking-commute-pass-calculator', 'Daily Parking vs. Monthly Pass Checker', 'vehicle-transport', 'Find exact commute days per month where a monthly parking pass beats daily rates.', ['parking', 'commute', 'pass', 'break even'], 'ParkingSquare', false],
  ['cargo-payload-balance-calculator', 'Vehicle Payload & Roof Load Checker', 'vehicle-transport', 'Check passenger, cargo, and roof-rack load against vehicle GVWR payload limits.', ['payload', 'cargo', 'gvwr', 'weight'], 'Truck', false],
  ['service-interval-predictor', 'Next Car Service Mileage Predictor', 'vehicle-transport', 'Predict the exact calendar date of your next oil or tire service from weekly driving.', ['maintenance', 'oil change', 'mileage', 'service'], 'Wrench', false],

  // 10. Health & Wellness (10)
  ['bmi-calculator', 'BMI & Healthy Range Calculator', 'health-wellness', 'Calculate Body Mass Index (BMI) in metric/imperial units and healthy weight bounds.', ['bmi', 'weight', 'health', 'body mass'], 'HeartPulse', true],
  ['bmr-tdee-calculator', 'BMR & Daily Calorie (TDEE) Calculator', 'health-wellness', 'Calculate Mifflin-St Jeor BMR and maintenance calories across activity levels.', ['bmr', 'tdee', 'calories', 'metabolism'], 'Flame', true],
  ['ideal-body-weight-calculator', 'Ideal Weight Range (Devine/Robinson)', 'health-wellness', 'Compare Devine, Robinson, and BMI-22 reference weight ranges by height and sex.', ['ideal weight', 'devine', 'robinson', 'height'], 'Scale', false],
  ['body-fat-navy-calculator', 'US Navy Body Fat % Estimator', 'health-wellness', 'Estimate body fat percentage and lean mass from waist, neck, hip, and height.', ['body fat', 'navy method', 'lean mass', 'fitness'], 'Ruler', false],
  ['waist-to-height-ratio-calculator', 'Waist-to-Height Health Ratio Calculator', 'health-wellness', 'Compute waist-to-height ratio (WHtR) against the 0.50 central-adiposity benchmark.', ['waist', 'whtr', 'ratio', 'wellness'], 'Activity', false],
  ['target-sleep-bedtime-calculator', 'Age-Based Sleep Target Recommender', 'health-wellness', 'Show recommended nightly sleep hours by age group and target sleep window.', ['sleep hours', 'age', 'rest', 'wellness'], 'Bed', false],
  ['caffeine-half-life-calculator', 'Caffeine Clearance & Cutoff Estimator', 'health-wellness', 'Estimate remaining caffeine mg over time (5-hour half-life) and safe bedtime cutoff.', ['caffeine', 'coffee', 'half life', 'sleep'], 'Coffee', true],
  ['blood-alcohol-estimator', 'Educational Widmark BAC Estimator', 'health-wellness', 'Educational Widmark blood-alcohol concentration estimate and clearance time (not for driving decisions).', ['bac', 'widmark', 'educational', 'alcohol'], 'AlertTriangle', false],
  ['pregnancy-due-date-calculator', 'Pregnancy Due Date & Trimester Finder', 'health-wellness', 'Estimate Naegele due date, current gestational week, and trimester from LMP date.', ['due date', 'pregnancy', 'trimester', 'weeks'], 'Baby', false],
  ['stress-breathing-pacer', 'Box & 4-7-8 Breathing Cadence Planner', 'health-wellness', 'Calculate total breathing cycles, inhale/hold/exhale pacing, and session duration.', ['breathing', '4-7-8', 'box breathing', 'calm'], 'Wind', false],

  // 11. Fitness & Sports (10)
  ['running-pace-split-calculator', 'Running Pace & Race Split Calculator', 'fitness-sports', 'Compute min/km and min/mile pace plus 5K, 10K, Half, and Marathon finish times.', ['running', 'pace', 'marathon', '5k'], 'Footprints', true],
  ['one-rep-max-calculator', '1RM Strength & Training % Calculator', 'fitness-sports', 'Estimate one-rep max (Epley & Brzycki) and generate 60%–95% working weight sets.', ['1rm', 'strength', 'lifting', 'epley'], 'Dumbbell', true],
  ['heart-rate-zones-calculator', 'Karvonen Heart Rate Zones Calculator', 'fitness-sports', 'Compute Zones 1–5 BPM ranges using resting and max heart rate reserve.', ['heart rate', 'zones', 'karvonen', 'cardio'], 'Heart', true],
  ['cycling-power-watts-kg-calculator', 'Cycling Watts/kg Power Calculator', 'fitness-sports', 'Compute FTP watts per kilogram and rider power-to-weight tier.', ['cycling', 'ftp', 'watts', 'power'], 'Bike', false],
  ['calories-burned-met-calculator', 'Activity Calories Burned (MET)', 'fitness-sports', 'Estimate exercise calories burned using MET values, body weight, and duration.', ['calories burned', 'met', 'exercise', 'workout'], 'Flame', false],
  ['vo2-max-cooper-estimator', 'Cooper 12-Minute VO2 Max Estimator', 'fitness-sports', 'Estimate aerobic VO2 max (ml/kg/min) from 12-minute Cooper run distance.', ['vo2 max', 'cooper test', 'aerobic', 'running'], 'Activity', false],
  ['wilks-strength-score-calculator', 'Powerlifting Dots Strength Score', 'fitness-sports', 'Calculate relative Dots strength score from lifter body weight and total lifted.', ['powerlifting', 'dots', 'strength', 'total'], 'Trophy', false],
  ['swim-pace-css-calculator', 'Critical Swim Speed (CSS) Calculator', 'fitness-sports', 'Compute threshold CSS per-100m swim pace from 400m and 200m time trials.', ['swimming', 'css', 'pace', '100m'], 'Waves', false],
  ['step-stride-distance-calculator', 'Steps to Distance & Stride Solver', 'fitness-sports', 'Convert daily step counts into km/miles using height-based or custom stride length.', ['steps', 'walking', 'stride', 'distance'], 'Footprints', false],
  ['race-hydration-sodium-calculator', 'Endurance Sweat & Fluid Calculator', 'fitness-sports', 'Calculate hourly sweat rate, fluid replacement ml/hr, and sodium intake target.', ['hydration', 'sweat rate', 'sodium', 'endurance'], 'Droplets', false],

  // 12. Family & Children (10)
  ['baby-feeding-schedule-calculator', 'Infant Feeding Volume Estimator', 'family-children', 'Estimate daily total formula/milk volume and per-feed ml from baby weight and feedings.', ['baby', 'feeding', 'milk', 'infant'], 'Baby', false],
  ['diaper-cost-budget-calculator', 'Diaper Usage & Budget Calculator', 'family-children', 'Project monthly and annual diaper counts and cost by baby stage and unit price.', ['diapers', 'baby budget', 'parenting', 'cost'], 'Calculator', false],
  ['child-height-predictor', 'Mid-Parental Child Height Predictor', 'family-children', 'Estimate adult height range using standard Tanner mid-parental formula in cm and ft/in.', ['height', 'child', 'growth', 'parents'], 'Ruler', true],
  ['allowance-chore-points-calculator', 'Kids Allowance & Chore Points Calculator', 'family-children', 'Convert completed weekly chore points into allowance payout and savings split.', ['allowance', 'kids', 'chores', 'savings'], 'Coins', false],
  ['screen-free-activity-picker', 'Screen-Free Family Activity Picker', 'family-children', 'Suggest age-appropriate indoor or outdoor screen-free activities using crypto randomness.', ['kids', 'activities', 'family', 'screen free'], 'Sparkles', true],
  ['college-savings-529-estimator', 'Child Education Goal Estimator', 'family-children', 'Calculate monthly savings required to reach a future college fund goal by age 18.', ['college', 'education fund', 'savings', 'child'], 'GraduationCap', false],
  ['family-chore-fairness-splitter', 'Family Chore Time Balancer', 'family-children', 'Split weekly household tasks across family members by minutes and age weights.', ['family', 'chores', 'fairness', 'schedule'], 'Users', false],
  ['babysitter-pay-calculator', 'Babysitter Hours & Pay Calculator', 'family-children', 'Calculate babysitter total pay from base hourly rate, extra-child rate, and overtime.', ['babysitter', 'childcare', 'hourly', 'pay'], 'Clock', false],
  ['pediatric-growth-bmi-helper', 'Child BMI & Growth Summary Helper', 'family-children', 'Calculate child BMI, age in months, and ponderosity metrics for parent records.', ['child bmi', 'growth', 'months', 'pediatric'], 'HeartPulse', false],
  ['school-supply-budget-planner', 'Back-to-School Supply Cost Planner', 'family-children', 'Estimate total back-to-school kit spend across children, grades, and uniform items.', ['school', 'supplies', 'back to school', 'budget'], 'Backpack', false],

  // 13. Events & Celebrations (10)
  ['event-budget-allocator', 'Event Category Budget Allocator', 'events-celebrations', 'Allocate total event budget across venue, catering, decor, photography, and contingency.', ['event', 'budget', 'wedding', 'party'], 'PieChart', true],
  ['wedding-guest-seating-calculator', 'Banquet Table & Seating Planner', 'events-celebrations', 'Calculate tables needed, open seats, and centerpiece count from guest list and table size.', ['seating', 'tables', 'wedding', 'banquet'], 'LayoutGrid', false],
  ['invitation-rsvp-headcount-estimator', 'RSVP Expected Headcount Estimator', 'events-celebrations', 'Project expected final attendees from local vs. out-of-town invitees and catering buffer.', ['rsvp', 'guests', 'invitations', 'headcount'], 'Mail', false],
  ['cake-servings-tier-calculator', 'Multi-Tier Cake Slice Calculator', 'events-celebrations', 'Calculate total party/wedding cake servings across 1–3 round or square cake tiers.', ['cake', 'servings', 'wedding', 'tiers'], 'Cake', true],
  ['party-drink-ice-calculator', 'Party Drinks, Ice & Cups Calculator', 'events-celebrations', 'Estimate water, soft drinks, ice kg/lbs, and disposable cups for event headcount and hours.', ['drinks', 'ice', 'party', 'beverages'], 'CupSoda', false],
  ['gift-exchange-secret-santa', 'Secret Santa Pair Generator', 'events-celebrations', 'Generate randomized Secret Santa gift pairings where nobody draws themselves.', ['secret santa', 'gift exchange', 'random', 'party'], 'Gift', true],
  ['event-countdown-milestone-planner', 'Event Milestone Back-Scheduler', 'events-celebrations', 'Generate key planning milestone dates (6mo, 3mo, 1mo, 1wk) backward from event date.', ['timeline', 'milestones', 'event', 'dates'], 'CalendarRange', false],
  ['venue-space-capacity-calculator', 'Venue Floor Capacity Calculator', 'events-celebrations', 'Check maximum safe guest capacity for theater, banquet, or standing cocktail layouts.', ['venue', 'capacity', 'sq ft', 'hall'], 'Building', false],
  ['catering-cost-per-head-calculator', 'Catering Total With Service & Tax', 'events-celebrations', 'Compute true per-guest catering price after service charge %, gratuity %, and tax %.', ['catering', 'per head', 'service fee', 'event'], 'Utensils', false],
  ['birthday-milestone-finder', '10,000th Day & Half-Birthday Finder', 'events-celebrations', 'Find your exact 10,000th day alive, 20,000th day, and next half-birthday date.', ['birthday', '10000 days', 'milestone', 'fun'], 'PartyPopper', false],

  // 14. Communication & Writing (10)
  ['slug-url-generator', 'SEO URL Slug Generator', 'communication-writing', 'Convert titles or Unicode phrases into clean lowercase kebab-case SEO URL slugs.', ['slug', 'seo', 'url', 'permalink'], 'Link2', true],
  ['speech-duration-calculator', 'Speech & Presentation Time Calculator', 'communication-writing', 'Estimate speaking duration from word count or script text at slow, normal, or fast WPM.', ['speech', 'presentation', 'wpm', 'minutes'], 'Mic', true],
  ['email-subject-line-analyzer', 'Email Subject Line Analyzer', 'communication-writing', 'Check character/word length, mobile truncation risk, all-caps, and spam-trigger words.', ['email', 'subject line', 'marketing', 'open rate'], 'Mail', false],
  ['headline-capitalization-checker', 'AP/Chicago Headline Capitalizer', 'communication-writing', 'Capitalize blog and article headlines automatically while keeping minor prepositions lowercase.', ['headline', 'title', 'ap style', 'capitalization'], 'Heading', false],
  ['palindrome-anagram-checker', 'Palindrome & Anagram Checker', 'communication-writing', 'Test whether text is a palindrome or whether two phrases are exact anagrams.', ['palindrome', 'anagram', 'wordplay', 'check'], 'SpellCheck', false],
  ['keyword-density-analyzer', 'Keyword Frequency & Density Analyzer', 'communication-writing', 'List top repeated words and density percentages in an article (with stop-word filter).', ['keyword density', 'seo', 'frequency', 'writing'], 'Search', false],
  ['morse-code-translator', 'Morse Code Text Translator', 'communication-writing', 'Encode plain text to International Morse code or decode Morse dots/dashes back to text.', ['morse code', 'dots dashes', 'translator', 'signal'], 'Radio', false],
  ['nato-phonetic-alphabet-converter', 'NATO Phonetic Alphabet Converter', 'communication-writing', 'Spell out codes, names, and serial numbers using Alfa-Bravo-Charlie NATO phonetics.', ['nato', 'phonetic', 'alfa bravo', 'spelling'], 'PhoneCall', false],
  ['lorem-ipsum-generator', 'Lorem Ipsum Placeholder Generator', 'communication-writing', 'Generate clean placeholder paragraphs or sentences offline for mockups and layouts.', ['lorem ipsum', 'placeholder', 'dummy text', 'copy'], 'AlignJustify', true],
  ['find-and-replace-batch', 'Find & Replace Text Processor', 'communication-writing', 'Perform case-sensitive or insensitive find-and-replace with replacement count stats.', ['find replace', 'bulk edit', 'text', 'substitute'], 'Replace', false],

  // 15. Digital & Technology (10)
  ['file-download-time-calculator', 'Download & Upload Time Calculator', 'digital-technology', 'Calculate transfer duration from file size (MB/GB) and link speed (Mbps/Gbps).', ['download', 'bandwidth', 'mbps', 'transfer'], 'Download', true],
  ['data-storage-unit-converter', 'Digital Storage Unit Converter', 'digital-technology', 'Convert bits, bytes, KB, MB, GB, TB (decimal SI) and KiB/MiB/GiB (binary IEC).', ['bytes', 'gb', 'tb', 'storage'], 'HardDrive', true],
  ['image-aspect-ratio-calculator', 'Image Aspect Ratio & Resize Solver', 'digital-technology', 'Calculate simplified aspect ratio (16:9, 4:3) and proportional resized width/height.', ['aspect ratio', 'resolution', '16:9', 'resize'], 'Maximize2', false],
  ['ppi-screen-density-calculator', 'Display PPI & Pixel Pitch Calculator', 'digital-technology', 'Calculate pixels per inch (PPI), total megapixels, and dot pitch from resolution & inches.', ['ppi', 'dpi', 'monitor', 'screen'], 'Monitor', false],
  ['color-hex-rgb-hsl-converter', 'HEX / RGB / HSL & Contrast Checker', 'digital-technology', 'Convert HEX, RGB, and HSL colors and compute WCAG luminance contrast ratio.', ['hex', 'rgb', 'hsl', 'wcag contrast'], 'Palette', true],
  ['ipv4-subnet-cidr-calculator', 'IPv4 CIDR Subnet Calculator', 'digital-technology', 'Compute network address, broadcast, subnet mask, wildcard mask, and usable host range.', ['cidr', 'subnet', 'ipv4', 'network'], 'Network', false],
  ['unix-chmod-permissions-calculator', 'Linux chmod Permissions Calculator', 'digital-technology', 'Convert Owner/Group/Public rwx checkboxes to octal (e.g. 755) and symbolic permissions.', ['chmod', 'linux', 'permissions', 'octal'], 'Terminal', false],
  ['cron-expression-explainer', '5-Field Cron Expression Explainer', 'digital-technology', 'Validate and translate 5-field cron expressions into clear human-readable schedules.', ['cron', 'schedule', 'devops', 'crontab'], 'Clock', false],
  ['markdown-to-plain-stripper', 'Markdown Stripper & Link Extractor', 'digital-technology', 'Strip Markdown syntax to clean plain text and extract embedded URLs locally.', ['markdown', 'strip', 'plain text', 'links'], 'FileCode', false],
  ['csv-to-json-converter', 'CSV to JSON Array Converter', 'digital-technology', 'Parse RFC-style quoted CSV rows into formatted JSON arrays entirely in the browser.', ['csv', 'json', 'convert', 'table'], 'Table', true],

  // 16. Security & Privacy (10)
  ['sha256-hash-generator', 'SHA-256 & SHA-512 Hash Generator', 'security-privacy', 'Compute cryptographic SHA-256, SHA-384, or SHA-512 digests locally using SubtleCrypto.', ['sha256', 'sha512', 'hash', 'digest'], 'Hash', true],
  ['passphrase-diceware-generator', 'Crypto Passphrase Generator', 'security-privacy', 'Generate multi-word memorable passphrases locally using crypto.getRandomValues().', ['passphrase', 'diceware', 'words', 'crypto'], 'Key', true],
  ['password-crack-time-estimator', 'Password Entropy & Crack-Time Estimator', 'security-privacy', 'Estimate character pool, entropy bits, and offline brute-force resistance locally.', ['entropy', 'crack time', 'security', 'password'], 'Lock', false],
  ['url-tracking-param-stripper', 'URL Tracking Parameter Cleaner', 'security-privacy', 'Remove utm_*, fbclid, gclid, and referral tracking params while keeping functional URLs.', ['utm', 'privacy', 'clean url', 'tracking'], 'Unlink', true],
  ['jwt-payload-inspector', 'Local JWT Header & Payload Decoder', 'security-privacy', 'Decode Base64URL JWT header, payload, and expiration timestamp locally without upload.', ['jwt', 'token', 'decode', 'claims'], 'KeyRound', false],
  ['sri-hash-generator', 'Subresource Integrity (SRI) Generator', 'security-privacy', 'Generate sha384-... integrity hashes for static script and stylesheet tags.', ['sri', 'integrity', 'sha384', 'csp'], 'ShieldCheck', false],
  ['hmac-signature-generator', 'HMAC-SHA256 Local Signer', 'security-privacy', 'Compute HMAC-SHA256 hex/Base64 signatures locally using Web Crypto APIs.', ['hmac', 'sha256', 'signature', 'crypto'], 'Signature', false],
  ['text-pii-redactor', 'Local PII Text Redactor', 'security-privacy', 'Mask email addresses, phone numbers, IPv4s, and card-like digits before sharing logs.', ['redact', 'pii', 'privacy', 'mask'], 'EyeOff', false],
  ['csp-header-builder', 'CSP Policy Header Builder', 'security-privacy', 'Build a strict Content-Security-Policy directive string from allowed script/style/img sources.', ['csp', 'header', 'security', 'policy'], 'ShieldAlert', false],
  ['two-factor-backup-code-generator', '2FA Backup Code Generator', 'security-privacy', 'Generate crypto-random formatted recovery backup codes locally (never stored).', ['2fa', 'backup codes', 'recovery', 'crypto'], 'Shield', false],

  // 17. Environment & Sustainability (10)
  ['carbon-footprint-commute-calculator', 'Commute CO2 Emissions Calculator', 'environment-sustainability', 'Compare annual kg CO2 emissions across car, EV, bus, rail, and cycling commutes.', ['co2', 'carbon', 'commute', 'emissions'], 'Leaf', true],
  ['flight-emissions-estimator', 'Air Travel CO2 Emissions Estimator', 'environment-sustainability', 'Estimate trip CO2 kg and offset tree-years from flight distance and cabin class.', ['flight', 'co2', 'carbon', 'travel'], 'Plane', false],
  ['home-water-footprint-calculator', 'Household Water Footprint Estimator', 'environment-sustainability', 'Estimate daily and monthly household liters across showers, laundry, dishes, and leaks.', ['water', 'conservation', 'footprint', 'liters'], 'Droplet', false],
  ['led-vs-incandescent-savings-calculator', 'LED vs. Halogen Bulb Savings Calculator', 'environment-sustainability', 'Calculate annual kWh, money, and CO2 saved by switching bulbs to LED.', ['led', 'bulbs', 'energy', 'savings'], 'Lightbulb', true],
  ['solar-rooftop-co2-offset-calculator', 'Solar kWh & CO2 Offset Calculator', 'environment-sustainability', 'Convert solar generation kWh into annual CO2 avoided and mature tree equivalents.', ['solar', 'co2 offset', 'renewable', 'trees'], 'Sun', false],
  ['plastic-bottle-waste-calculator', 'Plastic Bottle Waste Saver', 'environment-sustainability', 'Calculate plastic bottles, kg of waste, and cash saved yearly with a reusable bottle.', ['plastic', 'zero waste', 'bottle', 'eco'], 'Recycle', false],
  ['compost-carbon-nitrogen-calculator', 'Compost C:N Ratio Balancer', 'environment-sustainability', 'Check green (nitrogen) vs. brown (carbon) bucket mix against the ideal 30:1 compost ratio.', ['compost', 'garden', 'carbon nitrogen', 'soil'], 'Sprout', false],
  ['rainwater-harvesting-calculator', 'Rainwater Harvesting Potential Calculator', 'environment-sustainability', 'Estimate collectable rainwater liters from roof catchment area, rainfall mm, and runoff coeff.', ['rainwater', 'roof', 'harvesting', 'liters'], 'CloudRain', true],
  ['paper-trees-saved-calculator', 'Paperless & Duplex Tree Saver', 'environment-sustainability', 'Estimate paper sheets, kg wood, water liters, and CO2 saved by going digital or duplex.', ['paper', 'trees', 'office', 'eco'], 'TreePine', false],
  ['appliance-standby-phantom-load-calculator', 'Standby Phantom Power Cost Calculator', 'environment-sustainability', 'Calculate wasted annual kWh and cost from idle standby electronics watts.', ['phantom load', 'standby', 'watts', 'energy'], 'Plug', false],

  // 18. Small Business & Retail (10)
  ['profit-margin-markup-calculator', 'Profit Margin & Markup Calculator', 'small-business-retail', 'Calculate gross profit, margin %, and markup % from unit cost and selling price.', ['margin', 'markup', 'profit', 'retail'], 'TrendingUp', true],
  ['break-even-units-calculator', 'Break-Even Units & Revenue Calculator', 'small-business-retail', 'Find exact unit volume and sales revenue needed to cover fixed and variable costs.', ['break even', 'fixed cost', 'units', 'business'], 'BarChart3', true],
  ['retail-sku-barcode-ean-validator', 'EAN-13 / UPC-A Check Digit Calculator', 'small-business-retail', 'Compute the GS1 check digit or validate 12/13-digit retail EAN/UPC barcodes.', ['ean13', 'upc', 'barcode', 'check digit'], 'Barcode', false],
  ['inventory-reorder-point-calculator', 'Inventory Reorder Point (ROP) Calculator', 'small-business-retail', 'Calculate safety stock and reorder point units from daily demand and supplier lead time.', ['inventory', 'rop', 'safety stock', 'retail'], 'Boxes', false],
  ['invoice-line-total-builder', 'Invoice Subtotal, Discount & Tax Builder', 'small-business-retail', 'Compute itemized invoice subtotal, discount, tax, and grand total with TXT/CSV export.', ['invoice', 'billing', 'subtotal', 'tax'], 'FileSpreadsheet', true],
  ['customer-ltv-cac-calculator', 'Customer LTV & CAC Ratio Calculator', 'small-business-retail', 'Calculate customer lifetime value, LTV:CAC ratio, and CAC payback months.', ['ltv', 'cac', 'saas', 'retail'], 'Users', false],
  ['cash-register-till-counter', 'Cash Register Till Counter', 'small-business-retail', 'Count bills and coins by denomination and compare till total against expected float.', ['till', 'cash drawer', 'denominations', 'pos'], 'Banknote', false],
  ['shipping-dimensional-weight-calculator', 'Dimensional Parcel Weight Calculator', 'small-business-retail', 'Compare actual parcel weight vs. carrier volumetric weight (L×W×H / divisor).', ['shipping', 'dim weight', 'parcel', 'courier'], 'Package', false],
  ['staff-shift-coverage-calculator', 'Shift Hours & Labor Cost % Calculator', 'small-business-retail', 'Compute total staff shift hours, payroll cost, and labor-to-sales percentage.', ['shifts', 'labor cost', 'staff', 'retail'], 'Clock', false],
  ['discount-margin-impact-calculator', 'Sale Discount Volume Lift Calculator', 'small-business-retail', 'Calculate how much extra unit sales volume is required to keep gross profit flat during a sale.', ['discount', 'margin', 'promo', 'volume'], 'Percent', false],

  // 19. Agriculture & Farming (10)
  ['seed-rate-acreage-calculator', 'Seed Rate & Quantity Calculator', 'agriculture-farming', 'Calculate total seed kg/lbs needed by field area, target rate, and germination %.', ['seed', 'germination', 'acreage', 'planting'], 'Sprout', true],
  ['fertilizer-npk-ratio-calculator', 'NPK Fertilizer Nutrient Calculator', 'agriculture-farming', 'Calculate actual Nitrogen, Phosphorus, and Potassium kg from bag weight and NPK grade.', ['npk', 'fertilizer', 'nitrogen', 'soil'], 'FlaskConical', true],
  ['crop-yield-per-hectare-calculator', 'Crop Yield Unit Converter', 'agriculture-farming', 'Convert harvest yields between kg/hectare, metric tons/hectare, and tons/acre.', ['crop yield', 'hectare', 'acre', 'harvest'], 'Wheat', false],
  ['irrigation-water-volume-calculator', 'Irrigation Water Volume Calculator', 'agriculture-farming', 'Convert irrigation depth (mm/inches) over field acreage into cubic meters and liters.', ['irrigation', 'water', 'acre', 'mm'], 'Droplets', false],
  ['farm-land-area-converter', 'Farm Land Area Converter (Acre/Ha/Bigha)', 'agriculture-farming', 'Convert farm land across acres, hectares, sq meters, sq feet, and standard bigha.', ['acre', 'hectare', 'bigha', 'land area'], 'Map', true],
  ['livestock-feed-ration-calculator', 'Livestock Daily Feed & Stock Estimator', 'agriculture-farming', 'Estimate daily dry-matter feed kg and monthly tonnage for herd count and body weight.', ['livestock', 'feed', 'ration', 'cattle'], 'Scale', false],
  ['grain-moisture-shrink-calculator', 'Grain Moisture Shrinkage Calculator', 'agriculture-farming', 'Compute moisture shrink loss and net marketable dry grain weight after drying.', ['grain', 'moisture', 'shrink', 'harvest'], 'Wheat', false],
  ['greenhouse-heating-btu-calculator', 'Greenhouse Heating BTU Estimator', 'agriculture-farming', 'Estimate hourly BTU heating requirement from greenhouse surface area and temp delta.', ['greenhouse', 'btu', 'heating', 'crops'], 'Thermometer', false],
  ['sprayer-tank-mix-calculator', 'Sprayer Tank Mix & Fill Calculator', 'agriculture-farming', 'Calculate total spray volume, tank fills required, and product mix per tank.', ['sprayer', 'tank mix', 'dilution', 'farm'], 'Beaker', false],
  ['planting-row-spacing-counter', 'Orchard & Bed Plant Count Calculator', 'agriculture-farming', 'Calculate total plants/trees fitting in a plot given row spacing and in-row spacing.', ['spacing', 'orchard', 'plants', 'rows'], 'Grid', false],

  // 20. Construction & Maintenance (10)
  ['concrete-volume-bag-calculator', 'Concrete Volume & Bag Calculator', 'construction-maintenance', 'Calculate slab/footing cubic volume and 25kg/50lb/80lb premix concrete bags needed.', ['concrete', 'slab', 'bags', 'cement'], 'Hammer', true],
  ['tile-flooring-waste-calculator', 'Floor Tile & Wastage Box Calculator', 'construction-maintenance', 'Calculate total tiles and cartons needed from room area, tile dimensions, and waste %.', ['tile', 'flooring', 'boxes', 'waste'], 'LayoutGrid', true],
  ['brick-masonry-wall-calculator', 'Brick & Mortar Wall Estimator', 'construction-maintenance', 'Estimate bricks needed (with mortar joint & waste) and dry mortar volume for a wall.', ['brick', 'masonry', 'wall', 'mortar'], 'Boxes', false],
  ['staircase-riser-tread-calculator', 'Staircase Riser & Tread Calculator', 'construction-maintenance', 'Calculate step count, exact riser height, tread run, and stair angle from total rise.', ['stairs', 'riser', 'tread', 'carpentry'], 'Layers', false],
  ['roof-pitch-rafter-calculator', 'Roof Pitch & Rafter Length Calculator', 'construction-maintenance', 'Convert roof rise/run into pitch (X:12), degrees slope, and hypotenuse rafter length.', ['roof', 'pitch', 'rafter', 'slope'], 'Triangle', false],
  ['lumber-board-feet-calculator', 'Lumber Board Feet & Cost Calculator', 'construction-maintenance', 'Calculate total board feet and lumber cost from thickness, width, length, and qty.', ['lumber', 'board feet', 'timber', 'wood'], 'Ruler', false],
  ['wire-gauge-voltage-drop-calculator', 'Cable Voltage Drop Estimator', 'construction-maintenance', 'Estimate DC/AC voltage drop and percentage loss from wire gauge (AWG), length, and amps.', ['voltage drop', 'awg', 'wire', 'electrical'], 'Zap', true],
  ['gravel-mulch-tonnage-calculator', 'Gravel, Sand & Mulch Tonnage Calculator', 'construction-maintenance', 'Convert coverage area and depth into cubic yards, cubic meters, and estimated tons.', ['gravel', 'mulch', 'sand', 'cubic yards'], 'Mountain', false],
  ['drywall-sheet-estimator', 'Drywall Sheet & Screw Estimator', 'construction-maintenance', 'Estimate 4×8 or 4×12 drywall sheets, joint compound, and screws from wall dimensions.', ['drywall', 'gypsum', 'sheets', 'wall'], 'Square', false],
  ['pipe-flow-volume-calculator', 'Pipe Volume & Flow Velocity Calculator', 'construction-maintenance', 'Calculate cylindrical pipe internal liter volume and flow velocity from diameter & GPM/LPM.', ['pipe', 'plumbing', 'flow', 'volume'], 'Cylinder', false]
];

export const EXPANSION_TOOLS = Object.freeze(
  RAW_EXPANSION.map(([id, name, subcategoryId, description, tags, icon, popular]) => {
    const isCalculator = /calculator|estimator|projector|allocator|comparator|solver/i.test(id) || /calculator|estimator/i.test(name);
    const isPopularTool = Boolean(popular) && !isCalculator;
    return {
      id,
      slug: id,
      name,
      category: subcategoryId,
      categoryLabel: subcategoryId
        .split('-')
        .map((w) => (w === 'and' ? '&' : w.charAt(0).toUpperCase() + w.slice(1)))
        .join(' '),
      sectorId: subcategoryId,
      subcategoryId,
      description,
      keywords: tags,
      tags,
      path: `tools/${subcategoryId}/${id}.html`,
      modulePath: `./tools/expansion/${subcategoryId}.js`,
      icon,
      popular: isPopularTool,
      trending: isPopularTool,
      status: 'Tested',
      createdAt: CREATED,
      updatedAt: UPDATED,
      related: []
    };
  })
);
