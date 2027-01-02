import emailjs from '@emailjs/browser';
import { NAMES } from '../config/names';

export const RECIPIENT_EMAIL = 'Hardikupadhyayooo@gmail.com';
export const EMAIL_SUBJECT = `${NAMES.recipientNick} answered your special question ❤️`;
export const SOURCE_PAGE = 'Final Surprise';
export const MAX_MESSAGE_LENGTH = 1000;
const THROTTLE_COOLDOWN_MS = 15000;
const LAST_SENT_KEY = 'a_little_journey_last_answer_ts';

function sanitizeEnvValue(value) {
  return String(value || '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

function isMissingOrPlaceholder(value) {
  const clean = sanitizeEnvValue(value);
  return !clean || /^YOUR_ACTUAL_|^your_.*_here$/i.test(clean);
}

export function getEmailJsConfig() {
  const serviceId = sanitizeEnvValue(import.meta.env.VITE_EMAILJS_SERVICE_ID);
  const templateId = sanitizeEnvValue(import.meta.env.VITE_EMAILJS_TEMPLATE_ID);
  const publicKey = sanitizeEnvValue(import.meta.env.VITE_EMAILJS_PUBLIC_KEY);

  const missingKeys = [];
  if (isMissingOrPlaceholder(serviceId)) missingKeys.push('VITE_EMAILJS_SERVICE_ID');
  if (isMissingOrPlaceholder(templateId)) missingKeys.push('VITE_EMAILJS_TEMPLATE_ID');
  if (isMissingOrPlaceholder(publicKey)) missingKeys.push('VITE_EMAILJS_PUBLIC_KEY');

  return {
    serviceId,
    templateId,
    publicKey,
    missingKeys,
    configured: missingKeys.length === 0,
  };
}

export function generateSubmissionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `ANS-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  }
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `ANS-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

function getLastSentTimestamp() {
  try {
    const raw = sessionStorage.getItem(LAST_SENT_KEY);
    const num = Number(raw);
    return Number.isFinite(num) ? num : 0;
  } catch {
    return 0;
  }
}

function recordSentTimestamp(ts) {
  try {
    sessionStorage.setItem(LAST_SENT_KEY, String(ts));
  } catch {
    // Session storage unavailable — ignore safely
  }
}

export function formatSubmissionTimestamp(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'long',
      timeStyle: 'medium',
      timeZone: 'Asia/Kolkata',
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

/**
 * Validates and delivers the recipient's final answer directly through EmailJS (@emailjs/browser).
 * Never fakes success: resolves `{ ok: true }` ONLY when EmailJS confirms HTTP 200 acceptance.
 */
export async function sendAnswerNotification({ answer, message = '', honeypot = '' }) {
  // Honeypot guard against automated spam bots
  if (String(honeypot).trim() !== '') {
    return { ok: false, reason: 'HONEYPOT' };
  }

  // Validate selected answer
  if (answer !== 'YES' && answer !== 'NO') {
    return { ok: false, reason: 'INVALID_ANSWER' };
  }

  // Basic throttle to prevent accidental rapid duplicate sends
  const now = Date.now();
  const lastSent = getLastSentTimestamp();
  if (lastSent && now - lastSent < THROTTLE_COOLDOWN_MS) {
    return {
      ok: false,
      reason: 'THROTTLED',
      retryAfterSec: Math.ceil((THROTTLE_COOLDOWN_MS - (now - lastSent)) / 1000),
    };
  }

  const { serviceId, templateId, publicKey, missingKeys, configured } = getEmailJsConfig();
  if (!configured) {
    return { ok: false, reason: 'NOT_CONFIGURED', missingKeys };
  }

  const cleanMessage = String(message || '').trim().slice(0, MAX_MESSAGE_LENGTH);
  const nowDate = new Date(now);
  const submissionId = generateSubmissionId();
  const submittedAt = formatSubmissionTimestamp(nowDate);
  const answerLabel = answer === 'YES' ? 'Haan! ❤️' : 'Nahi... 🙈';

  const templateParams = {
    to_email: RECIPIENT_EMAIL,
    subject: EMAIL_SUBJECT,
    selected_answer: answer,
    answer_label: answerLabel,
    personal_message: cleanMessage || '(Koi extra message nahi likha)',
    submitted_at: submittedAt,
    submitted_at_iso: nowDate.toISOString(),
    submission_id: submissionId,
    source_page: SOURCE_PAGE,
  };

  try {
    const response = await emailjs.send(serviceId, templateId, templateParams, {
      publicKey,
    });

    if (response && response.status === 200) {
      recordSentTimestamp(now);
      return {
        ok: true,
        status: response.status,
        submissionId,
        submittedAt,
        answer,
      };
    }

    if (import.meta.env.DEV) {
      console.warn('EmailJS send rejected:', response?.status, response?.text);
    }
    return { ok: false, reason: 'SEND_FAILED', status: response?.status };
  } catch (err) {
    if (import.meta.env.DEV) {
      console.warn('EmailJS send error:', err?.status, err?.text || err?.message);
    }
    return { ok: false, reason: 'SEND_FAILED', status: err?.status };
  }
}
