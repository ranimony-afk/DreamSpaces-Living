import { createAdminClient } from '../server/supabaseAdmin.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.statusCode = 405;
    return res.end('Method not allowed');
  }

  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  try {
    const client = createAdminClient();
    const { error } = await client.from('products').select('id').limit(1);
    if (error) throw error;

    res.statusCode = 200;
    if (req.method === 'HEAD') return res.end();
    return res.end(JSON.stringify({ status: 'ok', supabase: 'connected' }));
  } catch {
    res.statusCode = 503;
    if (req.method === 'HEAD') return res.end();
    return res.end(JSON.stringify({ status: 'error', supabase: 'unavailable' }));
  }
}
