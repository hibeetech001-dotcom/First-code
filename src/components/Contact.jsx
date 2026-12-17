import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CircleAlert,
  CircleCheck,
  Copy,
  Info,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { lecturerData } from '../data/lecturerData';
import {
  buildMailtoUrl,
  submitContactForm,
} from '../services/contactService';
import {
  isNonEmpty,
  isValidEmail,
  isValidHttpUrl,
  isValidPhone,
  toTelHref,
} from '../utils/helpers';
import {
  CONTACT_FIELDS,
  CONTACT_LIMITS,
  formatContactDraft,
  initialContactValues,
  validateContactField,
  validateContactForm,
} from '../utils/validation';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

const baseFieldClasses =
  'w-full rounded-xl border bg-white px-4 text-[0.9375rem] text-ink placeholder:text-muted transition focus:outline-none focus:ring-2';

function fieldClasses(hasError, extra = '') {
  return `${baseFieldClasses} ${extra} ${
    hasError
      ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
      : 'border-line hover:border-navy-800/25 focus:border-royal-600 focus:ring-royal-600/20'
  }`;
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-start gap-1.5 text-xs font-medium leading-relaxed text-red-700"
    >
      <CircleAlert size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

export default function Contact() {
  const { personal, contact } = lecturerData;

  const [values, setValues] = useState(initialContactValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState({ type: 'idle' });
  const [copied, setCopied] = useState(null);
  const copyTimerRef = useRef(null);

  useEffect(
    () => () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    },
    [],
  );

  const emailIsValid = isValidEmail(personal.email);
  const phoneIsValid = isValidPhone(personal.phone);
  const linkedInIsValid = isValidHttpUrl(personal.linkedIn);

  /* ---------- Contact details shown on the left ---------- */
  const contactDetails = [];

  if (isNonEmpty(personal.email)) {
    contactDetails.push({
      label: 'Professional Email',
      value: personal.email.trim(),
      icon: Mail,
      href: emailIsValid ? `mailto:${personal.email.trim()}` : '',
      hint: emailIsValid
        ? ''
        : 'Placeholder — the direct email link activates once a valid address replaces EMAIL_ADDRESS.',
    });
  }

  if (isNonEmpty(personal.phone)) {
    contactDetails.push({
      label: 'Phone',
      value: personal.phone.trim(),
      icon: Phone,
      href: phoneIsValid ? toTelHref(personal.phone) : '',
      hint: phoneIsValid
        ? ''
        : 'Placeholder — replace PHONE_NUMBER with a valid number to enable calling.',
    });
  }

  const addressLines = [
    personal.department,
    personal.university,
    personal.address,
  ].filter(isNonEmpty);

  if (addressLines.length > 0) {
    contactDetails.push({
      label: 'Institutional Address',
      lines: addressLines,
      icon: MapPin,
    });
  }

  if (linkedInIsValid) {
    contactDetails.push({
      label: 'LinkedIn',
      value: 'View LinkedIn profile',
      mark: 'in',
      href: personal.linkedIn.trim(),
      external: true,
    });
  }

  /* ---------- Form handlers ---------- */
  const errorVisible = (field) =>
    (touched[field] || submitted) && errors[field] ? errors[field] : '';

  const handleChange = (field) => (event) => {
    const { value } = event.target;
    setValues((previous) => ({ ...previous, [field]: value }));

    if (errors[field]) {
      setErrors((previous) => ({
        ...previous,
        [field]: validateContactField(field, value),
      }));
    }

    if (status.type === 'error') {
      setStatus({ type: 'idle' });
    }
  };

  const handleBlur = (field) => () => {
    setTouched((previous) => ({ ...previous, [field]: true }));
    setErrors((previous) => ({
      ...previous,
      [field]: validateContactField(field, values[field]),
    }));
  };

  const trimmedValues = {
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    subject: values.subject.trim(),
    message: values.message.trim(),
  };

  const mailtoUrl = buildMailtoUrl({
    to: personal.email,
    ...trimmedValues,
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitted(true);
    setCopied(null);

    const nextErrors = validateContactForm(values);
    setErrors(nextErrors);

    const firstInvalid = CONTACT_FIELDS.find((field) => nextErrors[field]);
    if (firstInvalid) {
      if (status.type !== 'idle') setStatus({ type: 'idle' });
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setStatus({ type: 'submitting' });
    const result = await submitContactForm(trimmedValues);

    if (result.status === 'success') {
      setStatus({
        type: 'success',
        message:
          'Thank you — your message has been sent. A reply will follow as soon as possible.',
      });
      setValues(initialContactValues);
      setErrors({});
      setTouched({});
      setSubmitted(false);
      return;
    }

    if (result.status === 'not_configured') {
      setStatus({ type: 'not_configured' });
      return;
    }

    setStatus({
      type: 'error',
      message:
        result.message ||
        'Your message could not be sent. Please try again or use the direct contact details.',
    });
  };

  const handleCopy = async () => {
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(formatContactDraft(trimmedValues));
      setCopied('copied');
    } catch {
      setCopied('error');
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(null), 2600);
  };

  const submitting = status.type === 'submitting';
  const nameError = errorVisible('fullName');
  const emailError = errorVisible('email');
  const subjectError = errorVisible('subject');
  const messageError = errorVisible('message');

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="section-dark relative isolate overflow-hidden bg-navy-900 py-20 text-white sm:py-24 lg:py-28"
    >
      {/* Background layers */}
      <div aria-hidden="true" className="contact-glow absolute inset-0" />
      <div
        aria-hidden="true"
        className="bg-blueprint absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 bottom-0 h-[30rem] w-[30rem] rounded-full border border-white/[0.06]"
      />

      <div className="container-page relative">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* Contact information */}
          <div className="lg:col-span-5">
            <Reveal>
              <SectionHeader
                id="contact-title"
                index="10"
                eyebrow="Contact"
                title="Let’s start a conversation"
                description={contact.intro}
                dark
              />
            </Reveal>

            {emailIsValid ? (
              <Reveal delay={80}>
                <a
                  href={`mailto:${personal.email.trim()}`}
                  className="mt-8 inline-flex h-12 items-center gap-2.5 rounded-xl bg-gold-400 px-5 text-sm font-semibold text-navy-900 shadow-[0_16px_32px_-16px_rgba(197,161,90,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-gold-300"
                >
                  <Mail size={17} aria-hidden="true" />
                  Email Me
                </a>
              </Reveal>
            ) : null}

            <Reveal delay={120}>
              <ul className="mt-10 space-y-6">
                {contactDetails.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.label} className="flex items-start gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-gold-300">
                        {item.mark ? (
                          <span
                            aria-hidden="true"
                            className="font-sans text-sm font-bold tracking-tight"
                          >
                            {item.mark}
                          </span>
                        ) : (
                          <Icon size={18} aria-hidden="true" />
                        )}
                      </span>

                      <div className="min-w-0 pt-0.5">
                        <p className="font-sans text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-royal-100/60">
                          {item.label}
                        </p>

                        {item.lines ? (
                          <div className="mt-1.5 space-y-1">
                            {item.lines.map((line, index) => (
                              <p
                                key={`${line}-${index}`}
                                className={
                                  index === 0
                                    ? 'text-[0.95rem] font-semibold leading-relaxed text-white'
                                    : 'text-[0.9rem] leading-relaxed text-royal-100/80'
                                }
                              >
                                {line}
                              </p>
                            ))}
                          </div>
                        ) : item.href ? (
                          <a
                            href={item.href}
                            {...(item.external
                              ? { target: '_blank', rel: 'noopener noreferrer' }
                              : {})}
                            className="mt-1.5 inline-flex items-start gap-1.5 break-all text-[0.95rem] font-semibold leading-relaxed text-white underline-offset-4 transition-colors hover:text-gold-300 hover:underline"
                          >
                            <span>{item.value}</span>
                            {item.external ? (
                              <>
                                <ArrowUpRight
                                  size={15}
                                  aria-hidden="true"
                                  className="mt-1 shrink-0"
                                />
                                <span className="sr-only">
                                  (opens in a new tab)
                                </span>
                              </>
                            ) : null}
                          </a>
                        ) : (
                          <p className="mt-1.5 break-all text-[0.95rem] font-semibold leading-relaxed text-white/90">
                            {item.value}
                          </p>
                        )}

                        {item.hint ? (
                          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-royal-100/55">
                            {item.hint}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          </div>

          {/* Contact form */}
          <Reveal delay={130} className="lg:col-span-7">
            <div className="rounded-2xl bg-white p-6 text-ink shadow-[0_34px_80px_-34px_rgba(0,0,0,0.6)] sm:p-8">
              <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
                <div>
                  <h3 className="font-display text-[1.55rem] font-semibold leading-tight text-navy-800">
                    Send a message
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    Fields marked with{' '}
                    <span className="font-semibold text-royal-700">*</span> are
                    required.
                  </p>
                </div>
                <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-700 sm:flex">
                  <Mail size={19} aria-hidden="true" />
                </span>
              </div>

              <form
                noValidate
                onSubmit={handleSubmit}
                aria-busy={submitting}
                className="mt-6 space-y-5"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  {/* Full name */}
                  <div>
                    <label
                      htmlFor="fullName"
                      className="mb-1.5 block text-sm font-semibold text-navy-800"
                    >
                      Full Name{' '}
                      <span aria-hidden="true" className="text-royal-700">
                        *
                      </span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      value={values.fullName}
                      onChange={handleChange('fullName')}
                      onBlur={handleBlur('fullName')}
                      placeholder="Your full name"
                      aria-invalid={nameError ? 'true' : undefined}
                      aria-describedby={nameError ? 'fullName-error' : undefined}
                      className={fieldClasses(nameError, 'h-12')}
                    />
                    <FieldError id="fullName-error" message={nameError} />
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 block text-sm font-semibold text-navy-800"
                    >
                      Email Address{' '}
                      <span aria-hidden="true" className="text-royal-700">
                        *
                      </span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      spellCheck="false"
                      required
                      value={values.email}
                      onChange={handleChange('email')}
                      onBlur={handleBlur('email')}
                      placeholder="you@example.com"
                      aria-invalid={emailError ? 'true' : undefined}
                      aria-describedby={emailError ? 'email-error' : undefined}
                      className={fieldClasses(emailError, 'h-12')}
                    />
                    <FieldError id="email-error" message={emailError} />
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label
                    htmlFor="subject"
                    className="mb-1.5 block text-sm font-semibold text-navy-800"
                  >
                    Subject{' '}
                    <span aria-hidden="true" className="text-royal-700">
                      *
                    </span>
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    required
                    value={values.subject}
                    onChange={handleChange('subject')}
                    onBlur={handleBlur('subject')}
                    placeholder="How can I help?"
                    aria-invalid={subjectError ? 'true' : undefined}
                    aria-describedby={subjectError ? 'subject-error' : undefined}
                    className={fieldClasses(subjectError, 'h-12')}
                  />
                  <FieldError id="subject-error" message={subjectError} />
                </div>

                {/* Message */}
                <div>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <label
                      htmlFor="message"
                      className="block text-sm font-semibold text-navy-800"
                    >
                      Message{' '}
                      <span aria-hidden="true" className="text-royal-700">
                        *
                      </span>
                    </label>
                    <span
                      id="message-count"
                      className={`text-xs tabular-nums ${
                        values.message.length > CONTACT_LIMITS.message.max
                          ? 'font-semibold text-red-700'
                          : 'text-muted'
                      }`}
                    >
                      {values.message.length} / {CONTACT_LIMITS.message.max}
                    </span>
                  </div>
                  <textarea
                    id="message"
                    name="message"
                    rows={6}
                    required
                    value={values.message}
                    onChange={handleChange('message')}
                    onBlur={handleBlur('message')}
                    placeholder="Share details about your enquiry…"
                    aria-invalid={messageError ? 'true' : undefined}
                    aria-describedby={
                      messageError
                        ? 'message-error message-count'
                        : 'message-count'
                    }
                    className={fieldClasses(
                      messageError,
                      'min-h-[9.5rem] resize-y py-3 leading-relaxed',
                    )}
                  />
                  <FieldError id="message-error" message={messageError} />
                </div>

                {/* Status messages */}
                {status.type === 'success' ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm leading-relaxed text-emerald-900"
                  >
                    <CircleCheck
                      size={18}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-emerald-600"
                    />
                    <p>{status.message}</p>
                  </div>
                ) : null}

                {status.type === 'error' ? (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm leading-relaxed text-red-800"
                  >
                    <CircleAlert
                      size={18}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-red-600"
                    />
                    <div>
                      <p className="font-semibold">Message not sent</p>
                      <p className="mt-0.5">{status.message}</p>
                    </div>
                  </div>
                ) : null}

                {status.type === 'not_configured' ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-xl border border-gold-200 bg-gold-50 p-4 sm:p-5"
                  >
                    <div className="flex items-start gap-3">
                      <Info
                        size={18}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-gold-700"
                      />
                      <div>
                        <p className="text-sm font-semibold text-navy-800">
                          Email delivery isn’t configured yet
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-muted">
                          Your message passed validation, but this form is not
                          connected to an email service yet. Nothing has been
                          sent. Copy your message to send it yourself, or use
                          the contact details on this page.
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 sm:pl-8">
                      {emailIsValid ? (
                        <a
                          href={mailtoUrl}
                          className="inline-flex h-11 items-center gap-2 rounded-lg bg-navy-800 px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
                        >
                          <Mail size={15} aria-hidden="true" />
                          Open email draft
                        </a>
                      ) : null}

                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-navy-800 transition-colors hover:border-royal-600 hover:text-royal-700"
                      >
                        {copied === 'copied' ? (
                          <Check
                            size={15}
                            aria-hidden="true"
                            className="text-emerald-600"
                          />
                        ) : (
                          <Copy size={15} aria-hidden="true" />
                        )}
                        {copied === 'copied' ? 'Copied to clipboard' : 'Copy message'}
                      </button>
                    </div>

                    {copied === 'error' ? (
                      <p
                        role="alert"
                        className="mt-2.5 text-xs font-medium text-red-700 sm:pl-8"
                      >
                        Copying is unavailable in this browser. Please select
                        your message above and copy it manually.
                      </p>
                    ) : null}
                  </div>
                ) : null}

                <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-navy-800 px-6 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(20,43,74,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                  >
                    {submitting ? (
                      <>
                        <LoaderCircle
                          size={17}
                          aria-hidden="true"
                          className="animate-spin"
                        />
                        Sending…
                      </>
                    ) : (
                      <>
                        <Send size={16} aria-hidden="true" />
                        Send Message
                      </>
                    )}
                  </button>

                  <p className="text-xs leading-relaxed text-muted sm:max-w-[16rem] sm:text-right">
                    Your details are used only to respond to your enquiry.
                  </p>
                </div>
              </form>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
