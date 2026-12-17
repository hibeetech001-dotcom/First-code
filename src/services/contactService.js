import { isValidEmail } from '../utils/helpers';

/**
 * Contact form delivery.
 *
 * Set VITE_CONTACT_ENDPOINT in a `.env` file to a JSON endpoint (for example a
 * Formspree form URL) to enable real delivery. The endpoint receives:
 *   POST { fullName, email, subject, message }
 * and should return a 2xx status on success.
 *
 * When no endpoint is configured, the form never pretends to send. Instead it
 * returns `{ status: 'not_configured' }` so the UI can offer an honest fallback
 * (an email draft or a copyable message).
 */
const CONTACT_ENDPOINT = (import.meta.env.VITE_CONTACT_ENDPOINT || '').trim();

export const isContactEndpointConfigured = /^https?:\/\//i.test(
  CONTACT_ENDPOINT,
);

export function buildMailtoUrl({ to, name, email, subject, message }) {
  const recipient = isValidEmail(to) ? to.trim() : '';
  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    '',
    message,
  ].join('\n');

  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export async function submitContactForm(values) {
  if (!isContactEndpointConfigured) {
    return { status: 'not_configured' };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(values),
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = '';
      try {
        const data = await response.json();
        detail = data?.error || data?.message || '';
      } catch {
        // The service returned a non-JSON error; use the generic message.
      }
      return {
        status: 'error',
        message:
          detail ||
          'The message service could not accept your message. Please try again shortly.',
      };
    }

    return { status: 'success' };
  } catch (error) {
    if (error?.name === 'AbortError') {
      return {
        status: 'error',
        message: 'The request timed out. Please check your connection and try again.',
      };
    }
    return {
      status: 'error',
      message:
        'Your message could not be sent because the service is unreachable. Please try again or use the direct contact details.',
    };
  } finally {
    window.clearTimeout(timeout);
  }
}
