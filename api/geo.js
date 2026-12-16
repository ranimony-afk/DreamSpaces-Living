import { getVercelIpCountry, methodNotAllowed, sendJson } from '../server/formUtils.js';

export default function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
  const detected = getVercelIpCountry(req);
  return sendJson(res, 200, { country: detected === 'IN' ? 'IN' : 'INTL' });
}
