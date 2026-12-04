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
    el('option', { value: 'text', textContent: 'Plain Text' }),
    el('option', { value: 'email', textContent: 'Email (mailto:)' }),
    el('option', { value: 'phone', textContent: 'Phone (tel:)' }),
    el('option', { value: 'wifi', textContent: 'Wi-Fi Network' })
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
      }

      const payload = buildQrPayload(t, fields);
      currentPayload = payload;
      currentPngDataUrl = await QRCode.toDataURL(payload, { width: 260, margin: 2 });
      currentSvgString = await QRCode.toString(payload, { type: 'svg', margin: 2 });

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
      el('div', { class: 'form-group' }, [
        el('label', { for: 'qr-type', class: 'form-label', textContent: 'QR Content Type' }),
        typeSel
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
