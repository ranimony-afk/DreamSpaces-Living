export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.statusCode = 405;
    return res.end('Method not allowed');
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) {
    res.statusCode = 200;
    return res.end(JSON.stringify({ configured: false, items: [] }));
  }
  try {
    const url = new URL('https://graph.instagram.com/me/media');
    url.searchParams.set(
      'fields',
      'id,caption,media_type,media_url,permalink,thumbnail_url,timestamp',
    );
    url.searchParams.set('limit', '8');
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error('Instagram API returned a non-success response.');
    const payload = await response.json();
    const items = (payload.data || [])
      .filter((item) => ['IMAGE', 'CAROUSEL_ALBUM', 'VIDEO'].includes(item.media_type))
      .map((item) => ({
        id: item.id,
        image: item.media_type === 'VIDEO' ? item.thumbnail_url || item.media_url : item.media_url,
        url: item.permalink,
        alt: String(item.caption || 'DreamSpaces Living on Instagram').slice(0, 300),
      }))
      .filter((item) => item.image && item.url)
      .slice(0, 8);
    res.statusCode = 200;
    return res.end(JSON.stringify({ configured: true, items }));
  } catch (error) {
    console.error('Instagram feed unavailable:', error?.name || 'API error');
    res.statusCode = 200;
    return res.end(JSON.stringify({ configured: true, items: [], fallback: true }));
  }
}
