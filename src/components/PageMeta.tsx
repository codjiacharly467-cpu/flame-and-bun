import { useEffect } from 'react';

interface PageMetaProps {
  title: string;
  description: string;
  noIndex?: boolean;
}

function upsertMeta(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export const PageMeta: React.FC<PageMetaProps> = ({ title, description, noIndex = false }) => {
  useEffect(() => {
    document.title = title;
    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
    if (noIndex) {
      upsertMeta('meta[name="robots"]', 'name', 'robots', 'noindex, nofollow');
    } else {
      const robotsEl = document.querySelector('meta[name="robots"]');
      if (robotsEl) robotsEl.remove();
    }
  }, [title, description, noIndex]);

  return null;
};
