import { useEffect } from 'react';

export function useDocumentTitle(title?: string, description?: string) {
  useEffect(() => {
    const baseTitle = 'T.S Power Tools';
    document.title = title ? `${title} | ${baseTitle}` : `${baseTitle} | Powering Your Land. Empowering Your Future.`;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);
}
