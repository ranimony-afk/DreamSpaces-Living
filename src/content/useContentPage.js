import { useEffect, useMemo, useState } from 'react';
import { fetchContentPage } from './queries.js';

export function useContentPage(type, options = {}) {
  const { page = 0, pageSize = 12, category = '', style = '', space = '', country = '' } = options;
  const requestKey = useMemo(
    () => JSON.stringify([type, page, pageSize, category, style, space, country]),
    [type, page, pageSize, category, style, space, country],
  );
  const [result, setResult] = useState({ key: null, data: [], totalCount: 0, fallback: false });

  useEffect(() => {
    let active = true;
    fetchContentPage(type, { page, pageSize, category, style, space, country }).then((next) => {
      if (active) setResult({ ...next, key: requestKey });
    });
    return () => {
      active = false;
    };
  }, [type, page, pageSize, category, style, space, country, requestKey]);

  if (result.key !== requestKey) {
    return { data: [], totalCount: 0, loading: true, fallback: false, fallbackReason: null };
  }
  return { ...result, loading: false };
}
