// Minimal client-side router: keeps the demo a single SPA (no hard reloads),
// so one shared SimulationEngine stays alive across every surface.
import { useEffect, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function navigate(path: string) {
  if (path === window.location.pathname + window.location.search + window.location.hash) return;
  window.history.pushState({}, '', path);
  emit();
  const hash = path.split('#')[1];
  if (hash) window.setTimeout(() => document.getElementById(hash)?.scrollIntoView({ block: 'start' }), 0);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener('popstate', cb);
  return () => { listeners.delete(cb); window.removeEventListener('popstate', cb); };
}

/** Current pathname, re-rendering on navigate() and browser back/forward. */
export function useRoutePath(): string {
  return useSyncExternalStore(subscribe, () => window.location.pathname, () => '/');
}

/** Intercept plain left-clicks on internal <a href="/..."> so they route without reload. */
export function useLinkInterceptor() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0
        || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as HTMLElement | null)?.closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      // Only same-origin path links; leave hashes, new-tab, downloads, external to the browser.
      if (!href || !href.startsWith('/') || anchor.getAttribute('target') === '_blank'
        || anchor.hasAttribute('download')) return;
      event.preventDefault();
      navigate(href);
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
}
