import { DONATION_CONFIG } from '../config/donation-config.js';
import { copyText } from './utils/clipboard.js';
import { el, clearEl } from './utils/dom.js';
import { icon } from './utils/icons.js';

export function buildUpiUri({ upiId, payeeName, amount, note }) {
  const params = new URLSearchParams();
  params.set('pa', upiId);
  params.set('pn', payeeName);
  if (amount && Number(amount) > 0) {
    params.set('am', Number(amount).toFixed(2));
  }
  params.set('cu', 'INR');
  if (note) params.set('tn', note);
  return `upi://pay?${params.toString()}`;
}

export function isSafeExternalUrl(url, allowedProtocols = ['https:']) {
  try {
    const parsed = new URL(url);
    return allowedProtocols.includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function initSupportPage() {
  const chipsHost = document.getElementById('donation-amount-chips');
  const customInput = document.getElementById('donation-custom-amount');
  const methodsHost = document.getElementById('donation-methods-host');
  const selectedLabel = document.getElementById('donation-selected-label');
  const placeholderBanner = document.getElementById('donation-placeholder-notice');
  if (!chipsHost || !methodsHost) return;

  let selectedAmount = 50;

  const hasPlaceholder =
    (DONATION_CONFIG.upi.enabled && DONATION_CONFIG.upi.isPlaceholder) ||
    (DONATION_CONFIG.buyMeACoffee.enabled && DONATION_CONFIG.buyMeACoffee.isPlaceholder) ||
    (DONATION_CONFIG.razorpay.enabled && DONATION_CONFIG.razorpay.isPlaceholder);

  if (placeholderBanner) {
    placeholderBanner.hidden = !hasPlaceholder;
  }

  function renderChips() {
    clearEl(chipsHost);
    DONATION_CONFIG.suggestedAmounts.forEach((amt) => {
      chipsHost.appendChild(
        el('button', {
          type: 'button',
          class: 'chip',
          'aria-pressed': selectedAmount === amt ? 'true' : 'false',
          textContent: `${DONATION_CONFIG.currencySymbol}${amt}`,
          onClick: () => {
            selectedAmount = amt;
            if (customInput) customInput.value = '';
            renderChips();
            renderMethods();
          }
        })
      );
    });
  }

  function renderMethods() {
    clearEl(methodsHost);
    const validAmount = Number(selectedAmount) > 0 ? Number(selectedAmount) : null;
    if (selectedLabel) {
      selectedLabel.textContent = validAmount
        ? `Selected voluntary contribution: ${DONATION_CONFIG.currencySymbol}${validAmount}`
        : 'Choose a suggested or custom amount (optional)';
    }

    // 1. UPI Donation Card
    if (DONATION_CONFIG.upi.enabled) {
      const upiUri = buildUpiUri({
        upiId: DONATION_CONFIG.upi.upiId,
        payeeName: DONATION_CONFIG.upi.payeeName,
        amount: validAmount,
        note: DONATION_CONFIG.upi.note
      });

      const upiBtn = isSafeExternalUrl(upiUri, ['upi:'])
        ? el('a', {
          href: upiUri,
          class: 'btn btn-primary btn-sm'
        }, [icon('Smartphone', { size: 16 }), 'Open UPI App'])
        : null;

      methodsHost.appendChild(
        el('article', { class: 'card prose-card' }, [
          el('h3', { class: 'tool-card-title', textContent: 'UPI Donation (India)' }),
          el('p', {
            class: 'tool-card-desc',
            textContent: `UPI ID: ${DONATION_CONFIG.upi.upiId} · Payee: ${DONATION_CONFIG.upi.payeeName}`
          }),
          el('div', { class: 'tool-action-bar' }, [
            upiBtn,
            el('button', {
              type: 'button',
              class: 'btn btn-secondary btn-sm',
              onClick: () => copyText(DONATION_CONFIG.upi.upiId, 'UPI ID copied')
            }, [icon('Copy', { size: 15 }), 'Copy UPI ID'])
          ])
        ])
      );
    }

    // 2. Buy Me a Coffee
    if (DONATION_CONFIG.buyMeACoffee.enabled && isSafeExternalUrl(DONATION_CONFIG.buyMeACoffee.url, ['https:'])) {
      methodsHost.appendChild(
        el('article', { class: 'card prose-card' }, [
          el('h3', { class: 'tool-card-title', textContent: 'Buy Me a Coffee' }),
          el('p', {
            class: 'tool-card-desc',
            textContent: 'Support ongoing hosting and maintenance globally via Buy Me a Coffee.'
          }),
          el('div', { class: 'tool-action-bar' }, [
            el('a', {
              href: DONATION_CONFIG.buyMeACoffee.url,
              target: '_blank',
              rel: 'noopener noreferrer',
              class: 'btn btn-secondary btn-sm'
            }, [icon('Coffee', { size: 16 }), 'Visit Buy Me a Coffee', icon('ExternalLink', { size: 14 })])
          ])
        ])
      );
    }

    // 3. Razorpay Payment Link
    if (DONATION_CONFIG.razorpay.enabled && isSafeExternalUrl(DONATION_CONFIG.razorpay.paymentLinkUrl, ['https:'])) {
      methodsHost.appendChild(
        el('article', { class: 'card prose-card' }, [
          el('h3', { class: 'tool-card-title', textContent: 'Razorpay Payment Link' }),
          el('p', {
            class: 'tool-card-desc',
            textContent: 'Optional one-time payment via Razorpay hosted checkout. EverydayKit never collects card details directly.'
          }),
          el('div', { class: 'tool-action-bar' }, [
            el('a', {
              href: DONATION_CONFIG.razorpay.paymentLinkUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
              class: 'btn btn-secondary btn-sm'
            }, [icon('Heart', { size: 16 }), 'Donate via Razorpay', icon('ExternalLink', { size: 14 })])
          ])
        ])
      );
    }
  }

  if (customInput) {
    customInput.addEventListener('input', () => {
      const val = Number(customInput.value);
      selectedAmount = Number.isFinite(val) && val > 0 ? val : 0;
      renderChips();
      renderMethods();
    });
  }

  renderChips();
  renderMethods();
}
