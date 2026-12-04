import { SITE_CONFIG } from '../../config/site-config.js';
import { copyText } from '../utils/clipboard.js';
import { createErrorBanner, setErrorBanner } from '../components/tool-shell.js';

export function initContactPage() {
  const form = document.getElementById('contact-form');
  const nameIn = document.getElementById('contact-name');
  const topicSel = document.getElementById('contact-topic');
  const msgIn = document.getElementById('contact-message');
  const copyBtn = document.getElementById('contact-copy-btn');
  const feedbackHost = document.getElementById('contact-feedback-host');
  if (!form || !msgIn) return;

  const errorBanner = createErrorBanner();
  if (feedbackHost) feedbackHost.appendChild(errorBanner);

  function buildMessageBody() {
    const sender = (nameIn ? nameIn.value : '').trim() || 'Anonymous User';
    const topic = topicSel ? topicSel.value : 'Feedback';
    const msg = msgIn.value.trim();
    if (!msg) throw new Error('Please write a message before sending or copying.');
    return {
      subject: `[EverydayKit ${topic}] Message from ${sender}`,
      body: `Topic: ${topic}\nFrom: ${sender}\n\n${msg}`
    };
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    setErrorBanner(errorBanner, '');
    try {
      const { subject, body } = buildMessageBody();
      const mailto = `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
    }
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      setErrorBanner(errorBanner, '');
      try {
        const { subject, body } = buildMessageBody();
        copyText(`To: ${SITE_CONFIG.contactEmail}\nSubject: ${subject}\n\n${body}`, 'Message copied to clipboard');
      } catch (err) {
        setErrorBanner(errorBanner, err.message);
      }
    });
  }
}
