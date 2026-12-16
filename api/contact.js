import { Resend } from 'resend';
import { createAdminClient } from '../server/supabaseAdmin.js';
import {
  checkRateLimit,
  isHoneypotFilled,
  readJsonBody,
  sendJson,
  validateEmail,
} from '../server/formUtils.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  try {
    const body = await readJsonBody(req);
    if (isHoneypotFilled(body.website)) {
      return sendJson(res, 202, { message: 'Thank you. Your message has been received.' });
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = validateEmail(body.email);
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (
      !name ||
      name.length > 100 ||
      [...name].some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)
    ) {
      return sendJson(res, 400, {
        error: 'Enter your name (up to 100 characters).',
        field: 'name',
      });
    }
    if (!email)
      return sendJson(res, 400, { error: 'Enter a valid email address.', field: 'email' });
    if (message.length < 2 || message.length > 5000 || message.includes('\u0000')) {
      return sendJson(res, 400, {
        error: 'Your note must be between 2 and 5,000 characters.',
        field: 'message',
      });
    }

    const requiredEnv = [
      'SUPABASE_URL',
      'SUPABASE_SERVICE_ROLE_KEY',
      'RESEND_API_KEY',
      'RESEND_FROM_EMAIL',
      'CONTACT_TO_EMAIL',
    ];
    if (requiredEnv.some((key) => !process.env[key])) {
      return sendJson(res, 503, {
        error: 'The contact form is temporarily unavailable. Please try again later.',
      });
    }

    const contactTo = validateEmail(process.env.CONTACT_TO_EMAIL);
    if (!contactTo) {
      return sendJson(res, 503, {
        error: 'The contact form is temporarily unavailable. Please try again later.',
      });
    }

    const supabase = createAdminClient();
    if (!(await checkRateLimit(supabase, req, 'contact', 3, 600))) {
      return sendJson(res, 429, {
        error: 'Too many messages from this connection. Please wait a few minutes and try again.',
      });
    }

    const { error: saveError } = await supabase.from('contact_messages').insert({
      name,
      email,
      subject: 'Website contact form',
      message,
    });
    if (saveError) throw saveError;

    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error: emailError } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: contactTo,
      replyTo: email,
      subject: `DreamSpaces Living contact message from ${name}`,
      text: `From: ${name}\nEmail: ${email}\n\n${message}`,
    });

    if (emailError) {
      console.error('Contact notification email failed:', emailError.name || 'Resend error');
      return sendJson(res, 202, {
        message: 'Your note was saved, but our email alert is delayed. We will still review it.',
      });
    }

    return sendJson(res, 201, { message: 'Thank you. Your note has been sent.' });
  } catch (error) {
    if (error?.statusCode === 400) return sendJson(res, 400, { error: error.message });
    console.error('Contact submission failed:', error?.name || 'Unexpected error');
    return sendJson(res, 500, { error: 'We could not send your note. Please try again later.' });
  }
}
