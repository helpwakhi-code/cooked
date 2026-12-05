import { promises as fs } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const MAX_BODY_BYTES = 32 * 1024;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 8;
const attempts = new Map();

const SERVICE_CATEGORIES = new Set([
  'Corporate Law',
  'Litigation & Disputes',
  'Contract Drafting',
  'Legal Consultations',
  'Case Management',
  'General Enquiry',
]);

const DATA_DIR = path.resolve(process.cwd(), 'data');
const LEDGER = path.join(DATA_DIR, 'enquiries.ndjson');

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(body);
}

function clean(value, maxLength = 500) {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\r\n/g, '\n').slice(0, maxLength);
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function rateLimited(ip) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || now - entry.startedAt > WINDOW_MS) {
    attempts.set(ip, { startedAt: now, count: 1 });
    return false;
  }
  entry.count += 1;
  if (attempts.size > 5000) {
    for (const [key, value] of attempts) {
      if (now - value.startedAt > WINDOW_MS) attempts.delete(key);
    }
  }
  return entry.count > MAX_REQUESTS;
}

async function readBody(req) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > MAX_BODY_BYTES) {
      const error = new Error('Request body too large.');
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function validate(payload) {
  const fullName = clean(payload.fullName, 100);
  const email = clean(payload.email, 160).toLowerCase();
  const phone = clean(payload.phone, 40);
  const service = clean(payload.service, 60);
  const message = clean(payload.message, 4000);
  const errors = {};

  if (fullName.length < 2) errors.fullName = 'Please enter your full name.';
  if (!isEmail(email)) errors.email = 'Please enter a valid email address.';
  if (phone.replace(/[^\d+()\s.-]/g, '').length < 6) {
    errors.phone = 'Please enter a contact phone number.';
  }
  if (!SERVICE_CATEGORIES.has(service)) {
    errors.service = 'Please select a service category.';
  }
  if (message.length < 10) {
    errors.message = 'Please describe your enquiry in at least 10 characters.';
  }

  return {
    errors,
    record: { fullName, email, phone, service, message },
  };
}

export async function handleEnquiries(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    return;
  }

  const ip =
    (req.headers['x-forwarded-for'] && String(req.headers['x-forwarded-for']).split(',')[0].trim()) ||
    req.socket.remoteAddress ||
    'unknown';

  if (rateLimited(ip)) {
    sendJson(res, 429, {
      ok: false,
      error: 'Too many enquiries have been sent from this connection. Please try again later.',
    });
    return;
  }

  try {
    const raw = await readBody(req);
    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      sendJson(res, 400, { ok: false, error: 'Invalid request.' });
      return;
    }

    // Honeypot field: genuine visitors never see or fill this.
    if (typeof payload.website === 'string' && payload.website.trim() !== '') {
      sendJson(res, 200, { ok: true, reference: 'AR-RECEIVED' });
      return;
    }

    const { errors, record } = validate(payload);
    if (Object.keys(errors).length > 0) {
      sendJson(res, 422, { ok: false, error: 'Please check the highlighted fields.', fields: errors });
      return;
    }

    const id = crypto.randomUUID();
    const reference = `AR-${new Date().getFullYear()}-${id.slice(0, 6).toUpperCase()}`;
    const entry = {
      id,
      reference,
      receivedAt: new Date().toISOString(),
      ...record,
      sourcePage: clean(payload.sourcePage, 120) || 'cinematic',
      userAgent: clean(req.headers['user-agent'] || '', 300),
      ipHash: crypto.createHash('sha256').update(String(ip)).digest('hex').slice(0, 16),
    };

    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.appendFile(LEDGER, `${JSON.stringify(entry)}\n`, { encoding: 'utf8', mode: 0o600 });

    sendJson(res, 201, { ok: true, reference });
  } catch (error) {
    console.error('[enquiries]', error);
    const status = error && error.statusCode ? error.statusCode : 500;
    sendJson(res, status, {
      ok: false,
      error: 'Your enquiry could not be recorded. Please try again in a moment.',
    });
  }
}
