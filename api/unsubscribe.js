import { createAdminClient } from '../server/supabaseAdmin.js';
import { isUuid, redirect, sendJson } from '../server/formUtils.js';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  try {
    const token = typeof req.query?.token === 'string' ? req.query.token : '';
    if (!isUuid(token)) {
      if (req.method === 'GET') return redirect(res, '/?newsletter=invalid#newsletter');
      return sendJson(res, 400, { error: 'This unsubscribe link is invalid.' });
    }

    const supabase = createAdminClient();
    const { error } = await supabase.from('newsletter_subscribers').delete().eq('token', token);
    if (error) throw error;

    if (req.method === 'POST')
      return sendJson(res, 200, { message: 'You have been unsubscribed.' });
    return redirect(res, '/?newsletter=unsubscribed#newsletter');
  } catch (error) {
    console.error('Newsletter unsubscribe failed:', error?.name || 'Unexpected error');
    return sendJson(res, 500, { error: 'We could not unsubscribe you. Please try again later.' });
  }
}
