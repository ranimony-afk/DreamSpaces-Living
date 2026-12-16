import { createAdminClient } from '../server/supabaseAdmin.js';
import { getSiteUrl, isUuid, redirect, sendJson } from '../server/formUtils.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  try {
    const siteUrl = getSiteUrl();
    const token = typeof req.query?.token === 'string' ? req.query.token : '';
    if (!isUuid(token)) return redirect(res, `${siteUrl}/?newsletter=invalid#newsletter`);

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('newsletter_subscribers')
      .update({ status: 'confirmed' })
      .eq('token', token)
      .eq('status', 'pending')
      .select('id')
      .maybeSingle();
    if (error) throw error;
    if (data) return redirect(res, `${siteUrl}/?newsletter=confirmed#newsletter`);

    // Make repeated clicks idempotent without revealing whether arbitrary tokens exist.
    const { data: existing, error: lookupError } = await supabase
      .from('newsletter_subscribers')
      .select('status')
      .eq('token', token)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (existing?.status === 'confirmed')
      return redirect(res, `${siteUrl}/?newsletter=confirmed#newsletter`);
    return redirect(res, `${siteUrl}/?newsletter=invalid#newsletter`);
  } catch (error) {
    console.error('Newsletter confirmation failed:', error?.name || 'Unexpected error');
    return sendJson(res, 500, {
      error: 'We could not confirm this signup. Please try again later.',
    });
  }
}
