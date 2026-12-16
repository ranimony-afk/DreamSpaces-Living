import { useEffect, useState } from 'react';
import { fetchContentItem } from './queries.js';

export function useContentItem(type, slug) {
  const [result, setResult] = useState({ key: '', item: null, loading: true });
  const key = `${type}:${slug}`;

  useEffect(() => {
    let active = true;
    fetchContentItem(type, slug)
      .then((item) => {
        if (active) setResult({ key, item, loading: false });
      })
      .catch(() => {
        if (active) setResult({ key, item: null, loading: false });
      });
    return () => {
      active = false;
    };
  }, [key, slug, type]);

  return result.key === key ? result : { key, item: null, loading: true };
}
