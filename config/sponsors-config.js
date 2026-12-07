/**
 * EverydayKit 2.0 — Company Sponsors Configuration.
 * Add approved company sponsor entries to SPONSORS as partners join.
 * Currently empty (`[]`) — the Sponsors screen accurately reports 0 active company sponsors.
 */
export const SPONSORS = Object.freeze([]);

export const SPONSOR_TIERS = Object.freeze([
  {
    id: 'gold-partner',
    name: 'Gold Platform Sponsor',
    badge: 'Open Slot',
    icon: 'Award',
    description: 'Featured company logo, link, and short privacy-respecting note on the Sponsors screen and platform showcase.',
    benefits: [
      'Featured placement at the top of the Sponsors directory',
      'Company link & short mission blurb (strictly no third-party tracking scripts)',
      'Supports free infrastructure for all 550+ browser-local utilities'
    ]
  },
  {
    id: 'silver-supporter',
    name: 'Silver Ecosystem Supporter',
    badge: 'Open Slot',
    icon: 'Building2',
    description: 'Recognized partner card supporting ongoing security audits, open-source WebAssembly/PDF engines, and mobile testing.',
    benefits: [
      'Clean partner card inside the Company Sponsors grid',
      'Direct verified HTTPS link to your company page',
      'Zero paywalls — tools remain 100% free for everyone'
    ]
  },
  {
    id: 'sector-patron',
    name: 'Category / Sector Patron',
    badge: 'Open Slot',
    icon: 'Layers',
    description: 'Support expansion of a dedicated utility sector (PDF Tools, Developer Utilities, Document Generators, or Science & Engineering).',
    benefits: [
      'Sponsor recognition associated with an active EverydayKit category',
      'Supports building remaining roadmap tools toward the 1,400-tool catalog',
      'Privacy-safe static metadata (zero cookies or behavioral ads)'
    ]
  }
]);
