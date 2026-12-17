import { isValidEmail } from './helpers';

export const CONTACT_FIELDS = ['fullName', 'email', 'subject', 'message'];

export const CONTACT_LIMITS = {
  fullName: { min: 2, max: 100 },
  subject: { min: 3, max: 150 },
  message: { min: 10, max: 3000 },
};

export const initialContactValues = {
  fullName: '',
  email: '',
  subject: '',
  message: '',
};

export function validateContactField(field, rawValue) {
  const value = typeof rawValue === 'string' ? rawValue.trim() : '';

  switch (field) {
    case 'fullName': {
      if (!value) return 'Please enter your full name.';
      if (value.length < CONTACT_LIMITS.fullName.min) {
        return 'Your name must be at least 2 characters.';
      }
      if (value.length > CONTACT_LIMITS.fullName.max) {
        return 'Your name must be 100 characters or fewer.';
      }
      return '';
    }
    case 'email': {
      if (!value) return 'Please enter your email address.';
      if (!isValidEmail(value)) {
        return 'Enter a valid email address, for example name@example.com.';
      }
      return '';
    }
    case 'subject': {
      if (!value) return 'Please enter a subject.';
      if (value.length < CONTACT_LIMITS.subject.min) {
        return 'Your subject must be at least 3 characters.';
      }
      if (value.length > CONTACT_LIMITS.subject.max) {
        return 'Your subject must be 150 characters or fewer.';
      }
      return '';
    }
    case 'message': {
      if (!value) return 'Please enter a message.';
      if (value.length < CONTACT_LIMITS.message.min) {
        return 'Your message must be at least 10 characters.';
      }
      if (value.length > CONTACT_LIMITS.message.max) {
        return 'Your message must be 3,000 characters or fewer.';
      }
      return '';
    }
    default:
      return '';
  }
}

export function validateContactForm(values) {
  const errors = {};
  for (const field of CONTACT_FIELDS) {
    const message = validateContactField(field, values[field]);
    if (message) errors[field] = message;
  }
  return errors;
}

export function formatContactDraft(values) {
  const subject = values.subject.trim();
  const message = values.message.trim();
  return [
    `Name: ${values.fullName.trim()}`,
    `Email: ${values.email.trim()}`,
    '',
    `Subject: ${subject}`,
    '',
    message,
  ].join('\n');
}
