/**
 * Configurable donation & payment placeholders.
 * Replace placeholder values here before enabling live payments in production.
 * Never store private API secrets or bank credentials in client-side source files.
 */
export const DONATION_CONFIG = Object.freeze({
  currencySymbol: '₹',
  suggestedAmounts: Object.freeze([10, 50, 100, 250]),
  upi: Object.freeze({
    enabled: true,
    isPlaceholder: false,
    upiId: 'santhosh012000-1@oksbi',
    payeeName: 'EverydayKit Support',
    note: 'Voluntary Support for EverydayKit'
  }),
  buyMeACoffee: Object.freeze({
    enabled: true,
    isPlaceholder: false,
    url: 'https://buymeacoffee.com/santhosh01l'
  }),
  razorpay: Object.freeze({
    enabled: false,
    isPlaceholder: true,
    paymentLinkUrl: 'https://rzp.io/l/your-everydaykit-link'
  })
});
