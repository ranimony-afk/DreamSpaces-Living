import { createHmac, randomUUID } from 'node:crypto';

export function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export function redirect(res, url) {
  res.statusCode = 303;
  res.setHeader('Location', url);
  res.setHeader('Cache-Control', 'no-store');
  res.end();
}

export function methodNotAllowed(res, allowed) {
  res.setHeader('Allow', allowed.join(', '));
  sendJson(res, 405, { error: 'Method not allowed.' });
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    if (Array.isArray(req.body)) throw inputError('Please submit a valid form.');
    if (JSON.stringify(req.body).length > 12_000) throw inputError('Request is too large.');
    return req.body;
  }
  const raw =
    typeof req.body === 'string'
      ? req.body
      : Buffer.isBuffer(req.body)
        ? req.body.toString('utf8')
        : await readRequest(req);
  if (raw.length > 12_000) throw inputError('Request is too large.');
  try {
    const body = JSON.parse(raw || '{}');
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
    return body;
  } catch {
    throw inputError('Please submit a valid form.');
  }
}

function inputError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

async function readRequest(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk.toString();
    if (raw.length > 12_000) throw inputError('Request is too large.');
  }
  return raw;
}

export function isHoneypotFilled(value) {
  return typeof value === 'string' ? value.trim().length > 0 : Boolean(value);
}

export function validateEmail(value) {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

export function isUuid(value) {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
  );
}

export function getSiteUrl() {
  const configured =
    process.env.VITE_SITE_URL ||
    process.env.SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '');
  if (!configured) throw new Error('VITE_SITE_URL is missing.');
  const url = new URL(configured);
  if (!['https:', 'http:'].includes(url.protocol))
    throw new Error('VITE_SITE_URL must use HTTP or HTTPS.');
  if (process.env.NODE_ENV === 'production' && url.protocol !== 'https:') {
    throw new Error('VITE_SITE_URL must use HTTPS in production.');
  }
  return url.origin;
}

export function getVercelIpCountry(req) {
  const value = req.headers['x-vercel-ip-country'];
  const country = (Array.isArray(value) ? value[0] : value)?.trim().toUpperCase();
  return country && /^[A-Z]{2}$/.test(country) ? country : null;
}

export function requestIpHash(req) {
  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0])?.trim() ||
    req.headers['x-real-ip'] ||
    req.socket?.remoteAddress ||
    'unknown';
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error('Supabase server credentials are missing.');
  return createHmac('sha256', secret).update(ip).digest('hex');
}

export async function checkRateLimit(supabase, req, scope, maxHits, windowSeconds) {
  const { data, error } = await supabase.rpc('consume_form_rate_limit', {
    p_scope: scope,
    p_subject_hash: requestIpHash(req),
    p_max_hits: maxHits,
    p_window_seconds: windowSeconds,
  });
  if (error) throw error;
  return data === true;
}

export function uuidToken() {
  return randomUUID();
}
