import { useEffect, useState } from 'react';

const NARROW = '(max-width: 1023px)';
const saved = (key: string) => (typeof localStorage === 'undefined' ? null : localStorage.getItem(key));

/** The computer side panel: open or collapsed, remembered. In a narrow window it starts collapsed and is remembered separately. */
export function usePanel(key: string) {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(NARROW).matches);
  const [wideClosed, setWideClosed] = useState(() => saved(key) === 'collapsed');
  const [narrowOpen, setNarrowOpen] = useState(() => saved(key + '-narrow') === 'open');
  useEffect(() => {
    const m = window.matchMedia(NARROW), on = () => setNarrow(m.matches);
    on(); m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  const collapsed = narrow ? !narrowOpen : wideClosed;
  const toggle = () => {
    localStorage.setItem(narrow ? key + '-narrow' : key, collapsed ? 'open' : 'collapsed');
    if (narrow) setNarrowOpen(collapsed); else setWideClosed(!collapsed);
  };
  return { collapsed, toggle };
}
