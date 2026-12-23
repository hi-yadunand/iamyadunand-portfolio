// Compose locally so project details go directly through the visitor's email app.
// No details are stored by the site or sent to an external form service.
export function buildProjectEmail(data) {
  const value = (name, fallback = 'Not specified') => String(data.get(name) || '').trim() || fallback;
  const name = value('name');
  const services = data.getAll('services').join(', ') || 'Let’s discuss';
  const subject = `Project enquiry — ${name.replace(/[\r\n]+/g, ' ')}`;
  const body = [
    'Hi Yadunand,',
    '',
    value('message', ''),
    '',
    `Name: ${name}`,
    `Email: ${value('email')}`,
    `Company: ${value('company')}`,
    `Services: ${services}`,
    `Budget: ${value('budget', 'Let’s discuss')}`,
    `Deadline: ${value('deadline', 'Flexible')}`,
  ].join('\r\n');
  return `mailto:yadunandpavithran05@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function celebrateDraft(button) {
  if (!button?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      button.querySelector('.contact-form__burst')) return;

  const burst = document.createElement('span');
  burst.className = 'contact-form__burst';
  burst.setAttribute('aria-hidden', 'true');
  button.append(burst);

  // Fan out from the top edge so the label and send instructions stay legible.
  const flights = Array.from({ length: 12 }, (_, i) => {
    const particle = document.createElement('span');
    burst.append(particle);
    const direction = (i - 5.5) / 5.5;
    const x = direction * 84;
    const height = 58 - 32 * direction ** 2 + (i % 3 - 1) * 12;
    return particle.animate([
      { transform: `translate(${x * .35}px, 0) scale(0)`, easing: 'cubic-bezier(.12,.7,.3,1)' },
      { transform: `translate(${x}px, -${height}px) rotate(${x}deg)`, opacity: 1, offset: .55 },
      { transform: `translate(${x * 1.12}px, ${12 - height}px) rotate(${x * 2}deg) scale(.35)`, opacity: 0 },
    ], { duration: 560 + (i % 4) * 35, fill: 'both' }).finished;
  });
  Promise.allSettled(flights).then(() => burst.remove());
}

const form = typeof document !== 'undefined' && document.querySelector('[data-contact-form]');

if (form) {
  const status = form.querySelector('[data-form-status]');
  const message = form.querySelector('#contact-message');
  // Grow the message box with its text so the underline sits under the words.
  function fitMessage() {
    if (!message) return;
    message.style.height = 'auto';
    message.style.height = `${message.scrollHeight}px`;
  }
  if (message) {
    message.addEventListener('input', fitMessage);
    window.addEventListener('resize', fitMessage);
    fitMessage();
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const formData = new FormData(form);
    const href = buildProjectEmail(formData);
    try {
      window.location.assign(href);
      status.textContent = 'Continue in your email app to send your message. If nothing opens, email me directly using the address beside the form.';
    } catch {
      try { window.posthog?.logger?.warn('contact form mailto handoff failed'); } catch {}
      status.textContent = 'Please email me directly at yadunandpavithran05@gmail.com. Your details are still here to copy.';
      return;
    }
    // Details only; the visitor's name, email and message are never sent as event properties.
    try {
      window.posthog?.capture('contact_form_submitted', {
        services: formData.getAll('services'),
        budget: String(formData.get('budget') || '') || null,
        has_company: !!String(formData.get('company') || '').trim(),
        has_deadline: !!String(formData.get('deadline') || '').trim(),
        message_length: String(formData.get('message') || '').trim().length,
      });
      window.posthog?.logger?.info('contact form draft handed off to email app', { has_company: !!String(formData.get('company') || '').trim() });
    } catch {}
    celebrateDraft(form.querySelector('[type="submit"]'));
  });
}
