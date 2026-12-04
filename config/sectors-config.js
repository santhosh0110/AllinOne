/**
 * EverydayKit 2.0 — 40 Main Sectors & Subcategory Taxonomy.
 * Preserves all 7 v1.0 category IDs alongside the 20 new everyday-life subcategories
 * and 13 additional sector pillars (40 sectors total).
 */

export const SECTORS = Object.freeze([
  // 1-7: Preserved v1.0 Core Sectors
  { id: 'calculators', name: 'Calculators', description: 'Fast math, percentages, exact age, date differences, and discounts.', icon: 'Calculator', group: 'Core' },
  { id: 'finance', name: 'Finance & Money', description: 'Loan EMI, GST tax, salary breakdown, savings growth, and tips.', icon: 'Wallet', group: 'Core' },
  { id: 'text', name: 'Text & Writing', description: 'Word & character counters, case converter, and text cleanup.', icon: 'FileText', group: 'Core' },
  { id: 'generators', name: 'QR & Generators', description: 'QR codes, cryptographic passwords, UUIDs, and random numbers.', icon: 'QrCode', group: 'Core' },
  { id: 'developer', name: 'Developer Tools', description: 'JSON formatter, Base64, URL encoding, timestamps, and Regex.', icon: 'Braces', group: 'Core' },
  { id: 'conversion', name: 'Travel & Conversion', description: 'Fuel cost, distance, weight, temperature, and length converters.', icon: 'Scale', group: 'Core' },
  { id: 'productivity', name: 'Productivity', description: 'To-do list, Pomodoro timer, stopwatch, countdown, and notes.', icon: 'CheckSquare', group: 'Core' },

  // 8-27: 20 Everyday-Life Sectors (housing the 20 new expansion subcategories)
  { id: 'personal-daily-life', name: 'Personal Daily Life', description: 'Habits, sleep cycles, routines, hydration, commute, and daily planning.', icon: 'Sun', group: 'Everyday Life' },
  { id: 'home-management', name: 'Home Management', description: 'Electricity, room area, paint, AC sizing, tanks, and moving estimators.', icon: 'Home', group: 'Everyday Life' },
  { id: 'kitchen-food', name: 'Kitchen & Food', description: 'Recipe scaling, baking conversions, brew ratios, macros, and meal prep.', icon: 'Utensils', group: 'Everyday Life' },
  { id: 'shopping', name: 'Shopping', description: 'Bulk value, coupon stacking, cost-per-wear, subscriptions, and tax splits.', icon: 'ShoppingBag', group: 'Everyday Life' },
  { id: 'personal-finance', name: 'Personal Finance', description: 'Emergency fund, debt payoff, FIRE, inflation, net worth, and 50/30/20 budgets.', icon: 'PiggyBank', group: 'Everyday Life' },
  { id: 'office-productivity', name: 'Office & Productivity', description: 'Meeting cost, timesheets, SLA uptime, PERT estimates, and timezones.', icon: 'Briefcase', group: 'Everyday Life' },
  { id: 'education', name: 'Education', description: 'GPA/CGPA, target grades, attendance, study schedules, and citations.', icon: 'GraduationCap', group: 'Everyday Life' },
  { id: 'travel-tourism', name: 'Travel & Tourism', description: 'Trip splitting, flight times, baggage, FX fees, visas, and itineraries.', icon: 'Plane', group: 'Everyday Life' },
  { id: 'vehicle-transport', name: 'Vehicle & Transport', description: 'EV charging, EV vs petrol, tire size, depreciation, and fuel economy.', icon: 'Car', group: 'Everyday Life' },
  { id: 'health-wellness', name: 'Health & Wellness', description: 'BMI, TDEE, body fat, sleep targets, caffeine clearance, and breathing.', icon: 'HeartPulse', group: 'Everyday Life' },
  { id: 'fitness-sports', name: 'Fitness & Sports', description: 'Running pace, 1RM strength, HR zones, cycling watts/kg, and VO2 max.', icon: 'Dumbbell', group: 'Everyday Life' },
  { id: 'family-children', name: 'Family & Children', description: 'Baby feeding, diaper budget, height predictor, chores, and school lists.', icon: 'Users', group: 'Everyday Life' },
  { id: 'events-celebrations', name: 'Events & Celebrations', description: 'Event budgets, seating, RSVPs, cake tiers, Secret Santa, and timelines.', icon: 'PartyPopper', group: 'Everyday Life' },
  { id: 'communication-writing', name: 'Communication & Writing', description: 'SEO slugs, speech timing, email checks, Morse, NATO, and Lorem Ipsum.', icon: 'MessageSquare', group: 'Everyday Life' },
  { id: 'digital-technology', name: 'Digital & Technology', description: 'Download time, storage units, PPI, colors, CIDR, chmod, cron, and CSV.', icon: 'Cpu', group: 'Everyday Life' },
  { id: 'security-privacy', name: 'Security & Privacy', description: 'SHA-256, Diceware passphrases, JWT decode, SRI, HMAC, PII redaction, CSP.', icon: 'ShieldCheck', group: 'Everyday Life' },
  { id: 'environment-sustainability', name: 'Environment & Sustainability', description: 'Carbon footprint, water usage, LED & solar offsets, compost, rainwater.', icon: 'Leaf', group: 'Everyday Life' },
  { id: 'small-business-retail', name: 'Small Business & Retail', description: 'Margins, break-even, EAN-13, reorder point, invoices, LTV/CAC, and till.', icon: 'Store', group: 'Everyday Life' },
  { id: 'agriculture-farming', name: 'Agriculture & Farming', description: 'Seed rates, NPK ratios, crop yields, irrigation, land units, and rations.', icon: 'Sprout', group: 'Everyday Life' },
  { id: 'construction-maintenance', name: 'Construction & Maintenance', description: 'Concrete bags, tile boxes, bricks, stairs, roof pitch, lumber, and wiring.', icon: 'Hammer', group: 'Everyday Life' },

  // 28-40: 13 Planned Expansion Sectors (completing the 40-sector taxonomy)
  { id: 'real-estate-property', name: 'Real Estate & Property', description: 'Property valuation, stamp duty, cap rate, and HOA calculators.', icon: 'Building2', group: 'Specialized' },
  { id: 'legal-compliance', name: 'Legal & Compliance', description: 'Contract date calculators, statutory notice timers, and compliance helpers.', icon: 'Scale', group: 'Specialized' },
  { id: 'marketing-seo', name: 'Marketing & SEO', description: 'ROAS, CTR, SERP snippet preview, UTM governance, and funnel calculators.', icon: 'TrendingUp', group: 'Specialized' },
  { id: 'ecommerce-operations', name: 'E-Commerce Operations', description: 'Marketplace fee calculators, return-rate impact, and bundle pricing.', icon: 'Package', group: 'Specialized' },
  { id: 'design-color', name: 'Design & Color', description: 'Typography scales, grid calculators, contrast palettes, and SVG helpers.', icon: 'Palette', group: 'Specialized' },
  { id: 'media-audio-video', name: 'Media, Audio & Video', description: 'Bitrate calculators, frame-rate converters, and storage estimators.', icon: 'Film', group: 'Specialized' },
  { id: 'data-analytics', name: 'Data & Analytics', description: 'Sample size, A/B significance, standard deviation, and percentile solvers.', icon: 'BarChart3', group: 'Specialized' },
  { id: 'science-engineering', name: 'Science & Engineering', description: 'Ohm law, molarity, kinematics, pressure, and thermodynamics tools.', icon: 'Atom', group: 'Specialized' },
  { id: 'hr-recruiting', name: 'HR & Recruiting', description: 'Offer comparison, attrition rate, PTO accrual, and interview rubrics.', icon: 'UserCheck', group: 'Specialized' },
  { id: 'logistics-supply-chain', name: 'Logistics & Supply Chain', description: 'Pallet loading, container CBM, lead-time variability, and freight rates.', icon: 'Truck', group: 'Specialized' },
  { id: 'freelance-consulting', name: 'Freelance & Consulting', description: 'Retainer pricing, scope buffer, billable utilization, and tax reserve.', icon: 'Laptop', group: 'Specialized' },
  { id: 'nonprofit-community', name: 'Nonprofit & Community', description: 'Fundraising goal trackers, volunteer shift planners, and grant allocators.', icon: 'HeartHandshake', group: 'Specialized' },
  { id: 'hobbies-crafts', name: 'Hobbies & Crafts', description: 'Yarn yardage, 3D print filament cost, aquarium volume, and photo exposure.', icon: 'Scissors', group: 'Specialized' }
]);

export const NEW_EXPANSION_SUBCATEGORIES = Object.freeze([
  { id: 'personal-daily-life', sectorId: 'personal-daily-life', name: 'Personal Daily Life', icon: 'Sun', isExpansion: true },
  { id: 'home-management', sectorId: 'home-management', name: 'Home Management', icon: 'Home', isExpansion: true },
  { id: 'kitchen-food', sectorId: 'kitchen-food', name: 'Kitchen & Food', icon: 'Utensils', isExpansion: true },
  { id: 'shopping', sectorId: 'shopping', name: 'Shopping', icon: 'ShoppingBag', isExpansion: true },
  { id: 'personal-finance', sectorId: 'personal-finance', name: 'Personal Finance', icon: 'PiggyBank', isExpansion: true },
  { id: 'office-productivity', sectorId: 'office-productivity', name: 'Office & Productivity', icon: 'Briefcase', isExpansion: true },
  { id: 'education', sectorId: 'education', name: 'Education', icon: 'GraduationCap', isExpansion: true },
  { id: 'travel-tourism', sectorId: 'travel-tourism', name: 'Travel & Tourism', icon: 'Plane', isExpansion: true },
  { id: 'vehicle-transport', sectorId: 'vehicle-transport', name: 'Vehicle & Transport', icon: 'Car', isExpansion: true },
  { id: 'health-wellness', sectorId: 'health-wellness', name: 'Health & Wellness', icon: 'HeartPulse', isExpansion: true },
  { id: 'fitness-sports', sectorId: 'fitness-sports', name: 'Fitness & Sports', icon: 'Dumbbell', isExpansion: true },
  { id: 'family-children', sectorId: 'family-children', name: 'Family & Children', icon: 'Users', isExpansion: true },
  { id: 'events-celebrations', sectorId: 'events-celebrations', name: 'Events & Celebrations', icon: 'PartyPopper', isExpansion: true },
  { id: 'communication-writing', sectorId: 'communication-writing', name: 'Communication & Writing', icon: 'MessageSquare', isExpansion: true },
  { id: 'digital-technology', sectorId: 'digital-technology', name: 'Digital & Technology', icon: 'Cpu', isExpansion: true },
  { id: 'security-privacy', sectorId: 'security-privacy', name: 'Security & Privacy', icon: 'ShieldCheck', isExpansion: true },
  { id: 'environment-sustainability', sectorId: 'environment-sustainability', name: 'Environment & Sustainability', icon: 'Leaf', isExpansion: true },
  { id: 'small-business-retail', sectorId: 'small-business-retail', name: 'Small Business & Retail', icon: 'Store', isExpansion: true },
  { id: 'agriculture-farming', sectorId: 'agriculture-farming', name: 'Agriculture & Farming', icon: 'Sprout', isExpansion: true },
  { id: 'construction-maintenance', sectorId: 'construction-maintenance', name: 'Construction & Maintenance', icon: 'Hammer', isExpansion: true }
]);

export const SUBCATEGORIES = Object.freeze([
  // 7 Core v1.0 subcategories
  { id: 'core-calculators', sectorId: 'calculators', name: 'Core Calculators', icon: 'Calculator', isExpansion: false },
  { id: 'core-finance', sectorId: 'finance', name: 'Core Finance', icon: 'Wallet', isExpansion: false },
  { id: 'core-text', sectorId: 'text', name: 'Core Text Utilities', icon: 'FileText', isExpansion: false },
  { id: 'core-generators', sectorId: 'generators', name: 'Core Generators', icon: 'QrCode', isExpansion: false },
  { id: 'core-developer', sectorId: 'developer', name: 'Core Developer Tools', icon: 'Braces', isExpansion: false },
  { id: 'core-conversion', sectorId: 'conversion', name: 'Core Converters', icon: 'Scale', isExpansion: false },
  { id: 'core-productivity', sectorId: 'productivity', name: 'Core Productivity', icon: 'CheckSquare', isExpansion: false },
  // 20 New Everyday-Life subcategories
  ...NEW_EXPANSION_SUBCATEGORIES,
  // Document & Business Generators subcategory
  { id: 'document-generators', sectorId: 'small-business-retail', name: 'Document & Business Generators', icon: 'FileSpreadsheet', isExpansion: false },
  // 15 Expansion Groups (200 Additional Utilities -> 1,400 Total Scale)
  { id: 'doc-writing', sectorId: 'communication-writing', name: 'Documentation & Writing', icon: 'FileText', isExpansion: false },
  { id: 'pdf-tools', sectorId: 'small-business-retail', name: 'PDF Tools', icon: 'FileSpreadsheet', isExpansion: false },
  { id: 'file-conversion', sectorId: 'conversion', name: 'File Conversion', icon: 'ArrowLeftRight', isExpansion: false },
  { id: 'image-tools', sectorId: 'design-color', name: 'Image Tools', icon: 'Image', isExpansion: false },
  { id: 'audio-video', sectorId: 'media-audio-video', name: 'Audio & Video', icon: 'Film', isExpansion: false },
  { id: 'text-content', sectorId: 'text', name: 'Text & Content', icon: 'Type', isExpansion: false },
  { id: 'developer-data', sectorId: 'developer', name: 'Developer & Data', icon: 'Code2', isExpansion: false },
  { id: 'spreadsheet-office', sectorId: 'office-productivity', name: 'Spreadsheet & Office', icon: 'Table', isExpansion: false },
  { id: 'email-communication', sectorId: 'communication-writing', name: 'Email & Communication', icon: 'Mail', isExpansion: false },
  { id: 'business-documentation', sectorId: 'small-business-retail', name: 'Business Documentation', icon: 'Briefcase', isExpansion: false },
  { id: 'file-management', sectorId: 'digital-technology', name: 'File Management', icon: 'FolderOpen', isExpansion: false },
  { id: 'web-internet', sectorId: 'marketing-seo', name: 'Web & Internet', icon: 'Globe', isExpansion: false },
  { id: 'design-branding', sectorId: 'design-color', name: 'Design & Branding', icon: 'Palette', isExpansion: false },
  { id: 'forms-collection', sectorId: 'data-analytics', name: 'Forms & Data Collection', icon: 'ClipboardCheck', isExpansion: false },
  { id: 'education-research', sectorId: 'education', name: 'Education & Research', icon: 'FlaskConical', isExpansion: false },
  // 13 Specialized subcategories (one primary subcategory per specialized sector)
  { id: 'real-estate-analytics', sectorId: 'real-estate-property', name: 'Property & Mortgage', icon: 'Building2', isExpansion: false },
  { id: 'legal-timers', sectorId: 'legal-compliance', name: 'Legal & Compliance', icon: 'Scale', isExpansion: false },
  { id: 'marketing-metrics', sectorId: 'marketing-seo', name: 'Marketing & SEO', icon: 'TrendingUp', isExpansion: false },
  { id: 'ecommerce-pricing', sectorId: 'ecommerce-operations', name: 'E-Commerce Pricing', icon: 'Package', isExpansion: false },
  { id: 'design-systems', sectorId: 'design-color', name: 'Design & Typography', icon: 'Palette', isExpansion: false },
  { id: 'media-encoding', sectorId: 'media-audio-video', name: 'Audio & Video', icon: 'Film', isExpansion: false },
  { id: 'statistics-testing', sectorId: 'data-analytics', name: 'Statistics & Testing', icon: 'BarChart3', isExpansion: false },
  { id: 'physics-chemistry', sectorId: 'science-engineering', name: 'Physics & Engineering', icon: 'Atom', isExpansion: false },
  { id: 'people-operations', sectorId: 'hr-recruiting', name: 'People Operations', icon: 'UserCheck', isExpansion: false },
  { id: 'freight-routing', sectorId: 'logistics-supply-chain', name: 'Freight & Warehousing', icon: 'Truck', isExpansion: false },
  { id: 'consulting-billing', sectorId: 'freelance-consulting', name: 'Consulting & Billing', icon: 'Laptop', isExpansion: false },
  { id: 'community-programs', sectorId: 'nonprofit-community', name: 'Community Programs', icon: 'HeartHandshake', isExpansion: false },
  { id: 'maker-crafts', sectorId: 'hobbies-crafts', name: 'Maker & Crafts', icon: 'Scissors', isExpansion: false }
]);
