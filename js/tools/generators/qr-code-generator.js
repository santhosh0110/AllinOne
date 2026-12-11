import * as QRCodeMod from '../../../assets/vendor/qrcode.esm.js';
import { buildQrPayload } from '../../logic/generators.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText, downloadDataUrl, downloadText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

const QRCode = QRCodeMod.default || QRCodeMod;

export function initTool() {
  mountToolShell('qr-code-generator', {
    exampleText: 'Select URL and enter https://everydaykit.example, or choose Wi-Fi to share guest network credentials cleanly.',
    steps: [
      'Pick a QR content type: URL, Plain Text, Email, Phone, or Wi-Fi.',
      'Fill in the required fields and click Generate QR Code.',
      'Preview the QR code and download it as PNG or SVG.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const typeSel = el('select', { id: 'qr-type', class: 'select' }, [
    el('option', { value: 'url', textContent: 'Website URL' }),
    el('option', { value: 'upi', textContent: 'UPI Payment (upi://pay)' }),
    el('option', { value: 'vcard', textContent: 'Contact vCard (.vcf)' }),
    el('option', { value: 'wifi', textContent: 'Wi-Fi Network' }),
    el('option', { value: 'email', textContent: 'Email (mailto:)' }),
    el('option', { value: 'phone', textContent: 'Phone (tel:)' }),
    el('option', { value: 'sms', textContent: 'SMS Message' }),
    el('option', { value: 'geo', textContent: 'Geo Coordinates (Map)' }),
    el('option', { value: 'event', textContent: 'Calendar Event (iCal)' }),
    el('option', { value: 'text', textContent: 'Plain Text' })
  ]);

  const ecSel = el('select', { id: 'qr-ec', class: 'select', 'aria-label': 'Error correction level' }, [
    el('option', { value: 'M', selected: true, textContent: 'Error Correction: M (15%)' }),
    el('option', { value: 'L', textContent: 'Error Correction: L (7%)' }),
    el('option', { value: 'Q', textContent: 'Error Correction: Q (25%)' }),
    el('option', { value: 'H', textContent: 'Error Correction: H (30% High)' })
  ]);

  const fgSel = el('select', { id: 'qr-fg', class: 'select', 'aria-label': 'QR foreground color' }, [
    el('option', { value: '#0F172A', selected: true, textContent: 'Color: Midnight Slate' }),
    el('option', { value: '#4F46E5', textContent: 'Color: Indigo' }),
    el('option', { value: '#047857', textContent: 'Color: Emerald' }),
    el('option', { value: '#991B1B', textContent: 'Color: Crimson' })
  ]);

  const bgSel = el('select', { id: 'qr-bg', class: 'select', 'aria-label': 'QR background color' }, [
    el('option', { value: '#FFFFFF', selected: true, textContent: 'BG: Crisp White' }),
    el('option', { value: '#FFFBEB', textContent: 'BG: Warm Cream' }),
    el('option', { value: '#F0F9FF', textContent: 'BG: Ice Blue' })
  ]);

  const sizeSel = el('select', { id: 'qr-size', class: 'select', 'aria-label': 'PNG export resolution' }, [
    el('option', { value: '260', selected: true, textContent: 'PNG Size: 260 px (Web)' }),
    el('option', { value: '512', textContent: 'PNG Size: 512 px (HD)' }),
    el('option', { value: '1024', textContent: 'PNG Size: 1024 px (Print)' })
  ]);

  const fieldsHost = el('div', { class: 'tool-form-grid' });
  const errorBanner = createErrorBanner();
  const previewBox = el('div', { class: 'qr-preview-box', 'aria-live': 'polite' });
  let currentPngDataUrl = '';
  let currentSvgString = '';
  let currentPayload = '';

  const inputs = {};

  function renderFields() {
    clearEl(fieldsHost);
    const t = typeSel.value;

    if (t === 'url') {
      inputs.url = el('input', { id: 'qr-url', type: 'url', class: 'input', value: 'https://everydaykit.example', placeholder: 'https://example.com' });
      fieldsHost.appendChild(el('div', { class: 'form-group col-span-full' }, [
        el('label', { for: 'qr-url', class: 'form-label', textContent: 'URL' }),
        inputs.url
      ]));
    } else if (t === 'text') {
      inputs.text = el('textarea', { id: 'qr-text', class: 'textarea', placeholder: 'Enter any plain text...' });
      fieldsHost.appendChild(el('div', { class: 'form-group col-span-full' }, [
        el('label', { for: 'qr-text', class: 'form-label', textContent: 'Plain Text' }),
        inputs.text
      ]));
    } else if (t === 'email') {
      inputs.email = el('input', { id: 'qr-email', type: 'email', class: 'input', placeholder: 'name@example.com' });
      inputs.subject = el('input', { id: 'qr-subj', type: 'text', class: 'input', placeholder: 'Optional subject' });
      inputs.body = el('input', { id: 'qr-body', type: 'text', class: 'input', placeholder: 'Optional message' });
      fieldsHost.append(
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-email', class: 'form-label', textContent: 'Email Address' }), inputs.email]),
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-subj', class: 'form-label', textContent: 'Subject (Optional)' }), inputs.subject]),
        el('div', { class: 'form-group col-span-full' }, [el('label', { for: 'qr-body', class: 'form-label', textContent: 'Body (Optional)' }), inputs.body])
      );
    } else if (t === 'phone') {
      inputs.phone = el('input', { id: 'qr-phone', type: 'tel', class: 'input', placeholder: '+1 555 010 9988' });
      fieldsHost.appendChild(el('div', { class: 'form-group col-span-full' }, [
        el('label', { for: 'qr-phone', class: 'form-label', textContent: 'Phone Number' }),
        inputs.phone
      ]));
    } else if (t === 'wifi') {
      inputs.ssid = el('input', { id: 'qr-ssid', type: 'text', class: 'input', placeholder: 'Network name (SSID)' });
      inputs.password = el('input', { id: 'qr-wpass', type: 'text', class: 'input', placeholder: 'Wi-Fi password' });
      inputs.encryption = el('select', { id: 'qr-enc', class: 'select' }, [
        el('option', { value: 'WPA', textContent: 'WPA / WPA2 / WPA3' }),
        el('option', { value: 'WEP', textContent: 'WEP' }),
        el('option', { value: 'nopass', textContent: 'No Password (Open)' })
      ]);
      inputs.hidden = el('input', { id: 'qr-hidden', type: 'checkbox' });
      fieldsHost.append(
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-ssid', class: 'form-label', textContent: 'Network SSID' }), inputs.ssid]),
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-wpass', class: 'form-label', textContent: 'Password' }), inputs.password]),
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-enc', class: 'form-label', textContent: 'Security' }), inputs.encryption]),
        el('div', { class: 'form-group' }, [
          el('span', { class: 'form-label', textContent: 'Visibility' }),
          el('label', { class: 'checkbox-row' }, [inputs.hidden, el('span', { textContent: 'Hidden network' })])
        ])
      );
    } else if (t === 'upi') {
      inputs.vpa = el('input', { id: 'qr-vpa', type: 'text', class: 'input', placeholder: 'merchant@upi' });
      inputs.payeeName = el('input', { id: 'qr-pn', type: 'text', class: 'input', placeholder: 'Store or Payee Name' });
      inputs.amount = el('input', { id: 'qr-am', type: 'number', step: '0.01', class: 'input', placeholder: 'Optional fixed amount' });
      inputs.note = el('input', { id: 'qr-tn', type: 'text', class: 'input', placeholder: 'Invoice # or payment note' });
      fieldsHost.append(
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-vpa', class: 'form-label', textContent: 'UPI ID (VPA)' }), inputs.vpa]),
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-pn', class: 'form-label', textContent: 'Payee Name' }), inputs.payeeName]),
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-am', class: 'form-label', textContent: 'Amount (INR)' }), inputs.amount]),
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-tn', class: 'form-label', textContent: 'Payment Note' }), inputs.note])
      );
    } else if (t === 'vcard') {
      inputs.fullName = el('input', { id: 'qr-fn', type: 'text', class: 'input', placeholder: 'Full Name' });
      inputs.org = el('input', { id: 'qr-org', type: 'text', class: 'input', placeholder: 'Company / Role' });
      inputs.phone = el('input', { id: 'qr-vtel', type: 'tel', class: 'input', placeholder: '+1 555 010 9988' });
      inputs.email = el('input', { id: 'qr-vemail', type: 'email', class: 'input', placeholder: 'name@company.com' });
      inputs.url = el('input', { id: 'qr-vurl', type: 'url', class: 'input', placeholder: 'https://company.com' });
      fieldsHost.append(
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-fn', class: 'form-label', textContent: 'Full Name' }), inputs.fullName]),
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-org', class: 'form-label', textContent: 'Organization' }), inputs.org]),
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-vtel', class: 'form-label', textContent: 'Phone' }), inputs.phone]),
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-vemail', class: 'form-label', textContent: 'Email' }), inputs.email]),
        el('div', { class: 'form-group col-span-full' }, [el('label', { for: 'qr-vurl', class: 'form-label', textContent: 'Website' }), inputs.url])
      );
    } else if (t === 'sms') {
      inputs.phone = el('input', { id: 'qr-sphone', type: 'tel', class: 'input', placeholder: '+1 555 010 9988' });
      inputs.message = el('input', { id: 'qr-smsg', type: 'text', class: 'input', placeholder: 'Pre-filled SMS message' });
      fieldsHost.append(
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-sphone', class: 'form-label', textContent: 'Phone Number' }), inputs.phone]),
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-smsg', class: 'form-label', textContent: 'Message' }), inputs.message])
      );
    } else if (t === 'geo') {
      inputs.latitude = el('input', { id: 'qr-lat', type: 'number', step: 'any', class: 'input', value: '12.9716' });
      inputs.longitude = el('input', { id: 'qr-lng', type: 'number', step: 'any', class: 'input', value: '77.5946' });
      inputs.label = el('input', { id: 'qr-glabel', type: 'text', class: 'input', placeholder: 'Optional place label' });
      fieldsHost.append(
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-lat', class: 'form-label', textContent: 'Latitude' }), inputs.latitude]),
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-lng', class: 'form-label', textContent: 'Longitude' }), inputs.longitude]),
        el('div', { class: 'form-group col-span-full' }, [el('label', { for: 'qr-glabel', class: 'form-label', textContent: 'Place Name (Optional)' }), inputs.label])
      );
    } else if (t === 'event') {
      inputs.summary = el('input', { id: 'qr-esum', type: 'text', class: 'input', placeholder: 'Product Launch Sync' });
      inputs.location = el('input', { id: 'qr-eloc', type: 'text', class: 'input', placeholder: 'Room A or Google Meet' });
      inputs.start = el('input', { id: 'qr-estart', type: 'datetime-local', class: 'input', value: '2026-12-20T10:00' });
      inputs.end = el('input', { id: 'qr-eend', type: 'datetime-local', class: 'input', value: '2026-12-20T11:00' });
      fieldsHost.append(
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-esum', class: 'form-label', textContent: 'Event Title' }), inputs.summary]),
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-eloc', class: 'form-label', textContent: 'Location' }), inputs.location]),
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-estart', class: 'form-label', textContent: 'Start' }), inputs.start]),
        el('div', { class: 'form-group' }, [el('label', { for: 'qr-eend', class: 'form-label', textContent: 'End' }), inputs.end])
      );
    }
  }

  async function generate() {
    setErrorBanner(errorBanner, '');
    try {
      const t = typeSel.value;
      const fields = {};
      if (t === 'url') fields.url = inputs.url.value;
      else if (t === 'text') fields.text = inputs.text.value;
      else if (t === 'email') {
        fields.email = inputs.email.value;
        fields.subject = inputs.subject.value;
        fields.body = inputs.body.value;
      } else if (t === 'phone') {
        fields.phone = inputs.phone.value;
      } else if (t === 'wifi') {
        fields.ssid = inputs.ssid.value;
        fields.password = inputs.password.value;
        fields.encryption = inputs.encryption.value;
        fields.hidden = inputs.hidden.checked;
      } else if (t === 'upi') {
        fields.vpa = inputs.vpa.value;
        fields.payeeName = inputs.payeeName.value;
        fields.amount = inputs.amount.value;
        fields.note = inputs.note.value;
      } else if (t === 'vcard') {
        fields.fullName = inputs.fullName.value;
        fields.org = inputs.org.value;
        fields.phone = inputs.phone.value;
        fields.email = inputs.email.value;
        fields.url = inputs.url.value;
      } else if (t === 'sms') {
        fields.phone = inputs.phone.value;
        fields.message = inputs.message.value;
      } else if (t === 'geo') {
        fields.latitude = inputs.latitude.value;
        fields.longitude = inputs.longitude.value;
        fields.label = inputs.label.value;
      } else if (t === 'event') {
        fields.summary = inputs.summary.value;
        fields.location = inputs.location.value;
        fields.start = inputs.start.value;
        fields.end = inputs.end.value;
      }

      const payload = buildQrPayload(t, fields);
      currentPayload = payload;
      const qrOpts = {
        width: Number(sizeSel.value) || 260,
        margin: 2,
        errorCorrectionLevel: ecSel.value || 'M',
        color: { dark: fgSel.value || '#0F172A', light: bgSel.value || '#FFFFFF' }
      };
      currentPngDataUrl = await QRCode.toDataURL(payload, qrOpts);
      currentSvgString = await QRCode.toString(payload, { type: 'svg', margin: 2, errorCorrectionLevel: ecSel.value || 'M', color: qrOpts.color });

      clearEl(previewBox);
      previewBox.appendChild(
        el('img', {
          src: currentPngDataUrl,
          alt: `QR Code for ${t}`,
          width: '240',
          height: '240'
        })
      );
    } catch (err) {
      setErrorBanner(errorBanner, err.message || 'Could not generate QR code.');
    }
  }

  typeSel.addEventListener('change', () => {
    renderFields();
    setErrorBanner(errorBanner, '');
  });

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-form-grid tool-form-grid--3' }, [
        el('div', { class: 'form-group' }, [
          el('label', { for: 'qr-type', class: 'form-label', textContent: 'QR Content Type' }),
          typeSel
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'qr-ec', class: 'form-label', textContent: 'Error Correction' }),
          ecSel
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'qr-fg', class: 'form-label', textContent: 'QR Color Style' }),
          fgSel
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'qr-bg', class: 'form-label', textContent: 'Background' }),
          bgSel
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'qr-size', class: 'form-label', textContent: 'Export Resolution' }),
          sizeSel
        ])
      ]),
      fieldsHost,
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: generate }, 'Generate QR Code'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => { if (currentPngDataUrl) downloadDataUrl('everydaykit-qr.png', currentPngDataUrl); }
        }, [icon('Download', { size: 16 }), 'Download PNG']),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => { if (currentSvgString) downloadText('everydaykit-qr.svg', currentSvgString, 'image/svg+xml;charset=utf-8'); }
        }, [icon('Download', { size: 16 }), 'Download SVG']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => copyText(currentPayload, 'QR payload copied')
        }, [icon('Copy', { size: 16 }), 'Copy Payload']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            renderFields();
            clearEl(previewBox);
            currentPngDataUrl = '';
            currentSvgString = '';
            currentPayload = '';
            setErrorBanner(errorBanner, '');
          }
        }, [icon('RotateCcw', { size: 16 }), 'Clear'])
      ]),
      previewBox
    ])
  );

  renderFields();
  generate();
}
