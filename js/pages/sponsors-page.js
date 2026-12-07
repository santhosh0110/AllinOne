import { SPONSORS, SPONSOR_TIERS } from '../../config/sponsors-config.js';
import { resolvePath } from '../router.js';
import { isSafeExternalUrl } from '../donations.js';
import { el, clearEl } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

export function initSponsorsPage() {
  const host = document.getElementById('sponsors-host');
  if (!host) return;
  clearEl(host);

  // 1. Active Company Sponsors Section (currently empty by configuration)
  const activeHeader = el('div', { class: 'section-header' }, [
    el('div', {}, [
      el('h2', { class: 'section-title', textContent: 'Active Company Sponsors' }),
      el('p', {
        class: 'section-subtitle',
        textContent: SPONSORS.length > 0
          ? `${SPONSORS.length} partner compan${SPONSORS.length === 1 ? 'y' : 'ies'} currently supporting EverydayKit.`
          : 'Currently there are no active company sponsors yet.'
      })
    ]),
    el('span', { class: 'badge mono-num', textContent: `${SPONSORS.length} Active` })
  ]);

  let activeContent;
  if (SPONSORS.length === 0) {
    activeContent = el('div', { class: 'empty-state', role: 'status' }, [
      el('div', { class: 'tool-icon-box mx-auto' }, icon('Building2', { size: 22 })),
      el('h3', { class: 'empty-state-title', textContent: 'No Company Sponsors Yet' }),
      el('p', {
        class: 'section-subtitle mx-auto',
        textContent: 'EverydayKit currently has no company sponsors. Your organization can be the first company featured here while helping keep all 550+ utilities 100% free and ad-tracker free.'
      }),
      el('div', { class: 'tool-action-bar justify-center mt-4' }, [
        el('a', { href: resolvePath('pages/contact.html'), class: 'btn btn-primary btn-sm' }, [
          icon('Mail', { size: 15 }),
          el('span', { textContent: 'Become Our First Company Sponsor' })
        ]),
        el('a', { href: resolvePath('pages/support.html'), class: 'btn btn-secondary btn-sm' }, [
          icon('Heart', { size: 15 }),
          el('span', { textContent: 'Individual Support' })
        ])
      ])
    ]);
  } else {
    activeContent = el('div', { class: 'grid grid-3' }, SPONSORS.map((company) => {
      const safeHref = isSafeExternalUrl(company.website, ['https:']) ? company.website : null;
      return el('article', { class: 'card tool-card' }, [
        el('div', { class: 'tool-card-top' }, [
          el('div', { class: 'tool-icon-box' }, icon('Building2', { size: 20 })),
          el('span', { class: 'badge badge-accent', textContent: company.tier || 'Sponsor' })
        ]),
        el('h3', { class: 'tool-card-title', textContent: company.name }),
        el('p', { class: 'tool-card-desc', textContent: company.description || '' }),
        safeHref
          ? el('div', { class: 'tool-card-meta' }, [
              el('a', {
                href: safeHref,
                target: '_blank',
                rel: 'noopener noreferrer',
                class: 'btn btn-secondary btn-sm'
              }, [el('span', { textContent: 'Visit Website' }), icon('ExternalLink', { size: 14 })])
            ])
          : null
      ]);
    }));
  }

  // 2. Open Company Sponsorship Tiers & How to Add a Company
  const tiersSection = el('div', { class: 'mt-6' }, [
    el('div', { class: 'section-header' }, [
      el('div', {}, [
        el('h2', { class: 'section-title', textContent: 'Open Sponsorship Tiers' }),
        el('p', {
          class: 'section-subtitle',
          textContent: 'Companies added via config/sponsors-config.js appear immediately in the Active Company Sponsors directory above.'
        })
      ])
    ]),
    el('div', { class: 'grid grid-3' }, SPONSOR_TIERS.map((tier) =>
      el('article', { class: 'card tool-card' }, [
        el('div', { class: 'tool-card-top' }, [
          el('div', { class: 'tool-icon-box' }, icon(tier.icon || 'Award', { size: 20 })),
          el('span', { class: 'badge', textContent: tier.badge })
        ]),
        el('h3', { class: 'tool-card-title', textContent: tier.name }),
        el('p', { class: 'tool-card-desc', textContent: tier.description }),
        el('ul', { class: 'prose-list' }, tier.benefits.map((b) => el('li', { textContent: b }))),
        el('div', { class: 'tool-card-meta' }, [
          el('a', { href: resolvePath('pages/contact.html'), class: 'btn btn-secondary btn-sm' }, [
            icon('Send', { size: 14 }),
            el('span', { textContent: 'Inquire to Sponsor' })
          ])
        ])
      ])
    ))
  ]);

  // 3. Privacy & Ethics Promise
  const policyCard = el('article', { class: 'card prose-card mt-6' }, [
    el('h2', { textContent: 'Privacy-First Sponsorship Standards' }),
    el('ul', { class: 'prose-list' }, [
      el('li', { textContent: 'Zero third-party ad pixels, cookies, retargeting tags, or external tracking scripts on EverydayKit.' }),
      el('li', { textContent: 'Every tool calculation and file operation remains 100% browser-local regardless of sponsorship status.' }),
      el('li', { textContent: 'No paywalls, locked features, or sponsored popups interrupting active workflows.' })
    ])
  ]);

  host.append(activeHeader, activeContent, tiersSection, policyCard);
}
