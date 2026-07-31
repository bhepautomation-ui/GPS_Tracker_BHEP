// Read a design token where a concrete colour string is required (e.g. Leaflet, which sets an SVG
// attribute and cannot resolve var(--…)). Falls back to the brand accent when styles aren't loaded.
export function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export const accentColor = () => cssVar('--accent', '#b42318'); // Signal Red
