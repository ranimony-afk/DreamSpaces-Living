import { Resend } from 'resend';
import { createAdminClient } from '../server/supabaseAdmin.js';
import {
  checkRateLimit,
  getSiteUrl,
  isHoneypotFilled,
  readJsonBody,
  sendJson,
  validateEmail,
  uuidToken,
} from '../server/formUtils.js';

const genericMessage =
  'If this address can be subscribed, a confirmation link will arrive shortly. You will not be added until you confirm.';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  try {
    const body = await readJsonBody(req);
    if (isHoneypotFilled(body.website)) return sendJson(res, 202, { message: genericMessage });

    const email = validateEmail(body.email);
    if (!email) return sendJson(res, 400, { error: 'Enter a valid email address.' });

    const requiredEnv = [
      'SUPABASE_URL',
      'SUPABASE_SERVICE_ROLE_KEY',
      'RESEND_API_KEY',
      'RESEND_FROM_EMAIL',
      'SITE_URL',
    ];
    if (requiredEnv.some((key) => !process.env[key])) {
      return sendJson(res, 503, {
        error: 'Signups are temporarily unavailable. Please try again later.',
      });
    }

    const supabase = createAdminClient();
    if (!(await checkRateLimit(supabase, req, 'subscribe', 4, 600))) {
      return sendJson(res, 429, {
        error: 'Too many attempts. Please wait a few minutes and try again.',
      });
    }

    const siteUrl = getSiteUrl();

    const { data: existing, error: lookupError } = await supabase
      .from('newsletter_subscribers')
      .select('status')
      .eq('email', email)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (existing?.status === 'confirmed') return sendJson(res, 202, { message: genericMessage });

    const token = uuidToken();
    const { error: saveError } = await supabase
      .from('newsletter_subscribers')
      .upsert({ email, status: 'pending', token }, { onConflict: 'email' });
    if (saveError) throw saveError;

    const confirmationUrl = new URL('/api/confirm', siteUrl);
    confirmationUrl.searchParams.set('token', token);
    const unsubscribeUrl = new URL('/api/unsubscribe', siteUrl);
    unsubscribeUrl.searchParams.set('token', token);

    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error: emailError } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: email,
      subject: 'Confirm your DreamSpaces Living newsletter subscription',
      text: [
        'Please confirm your DreamSpaces Living newsletter subscription:',
        confirmationUrl.toString(),
        '',
        'If you did not request this, you can ignore this email.',
        `Unsubscribe: ${unsubscribeUrl.toString()}`,
      ].join('\n'),
      html: `<p>Please confirm your DreamSpaces Living newsletter subscription:</p><p><a href="${confirmationUrl}">Confirm subscription</a></p><p>If you did not request this, you can ignore this email.</p><p><a href="${unsubscribeUrl}">Unsubscribe</a></p>`,
      headers: {
        'List-Unsubscribe': `<${unsubscribeUrl}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    });
    if (emailError) {
      console.error('Newsletter confirmation email failed:', emailError.name || 'Resend error');
      return sendJson(res, 502, {
        error: 'We could not send the confirmation email. Please try again.',
      });
    }

    return sendJson(res, 202, { message: genericMessage });
  } catch (error) {
    if (error?.statusCode === 400) return sendJson(res, 400, { error: error.message });
    console.error('Newsletter signup failed:', error?.name || 'Unexpected error');
    return sendJson(res, 500, {
      error: 'We could not process your signup. Please try again later.',
    });
  }
}
