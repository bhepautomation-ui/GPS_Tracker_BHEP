// Inline SVG icons (Lucide-style). No emoji. Inherit color via currentColor.
type P = { className?: string };
const S = ({ children, className = 'icon' }: { children: React.ReactNode; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">{children}</svg>
);

export const IconSatellite = (p: P) => (
  <S {...p}><path d="M13 7 9 3 5 7l4 4" /><path d="m17 11 4 4-4 4-4-4" /><path d="m8 12 4 4" /><path d="m16 8 3-3" /><path d="M9 21a6 6 0 0 0-6-6" /></S>
);
export const IconPlay = (p: P) => (<S {...p}><polygon points="6 3 20 12 6 21 6 3" /></S>);
export const IconPause = (p: P) => (<S {...p}><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></S>);
export const IconReset = (p: P) => (<S {...p}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></S>);
export const IconSearch = (p: P) => (<S {...p}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></S>);
export const IconPlus = (p: P) => (<S {...p}><path d="M12 5v14" /><path d="M5 12h14" /></S>);
export const IconChevronDown = (p: P) => (<S {...p}><path d="m6 9 6 6 6-6" /></S>);
export const IconMap = (p: P) => (<S {...p}><path d="M9 18 3 21V6l6-3 6 3 6-3v15l-6 3-6-3Z" /><path d="M9 3v15" /><path d="M15 6v15" /></S>);
export const IconList = (p: P) => (<S {...p}><path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3 6h.01" /><path d="M3 12h.01" /><path d="M3 18h.01" /></S>);
export const IconFilter = (p: P) => (<S {...p}><path d="M3 5h18" /><path d="M7 12h10" /><path d="M10 19h4" /></S>);
export const IconMore = (p: P) => (<S {...p}><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></S>);
export const IconEdit = (p: P) => (<S {...p}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></S>);
export const IconRunner = (p: P) => (<S {...p}><circle cx="13" cy="4" r="2" /><path d="M4 17l4-4 2-5 4 3 3 1" /><path d="M10 13l3 7" /><path d="M8 13l-2 7" /></S>);
export const IconWarning = (p: P) => (<S {...p}><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></S>);
export const IconPanel = (p: P) => (<S {...p}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M15 3v18" /></S>);
export const IconRadio = (p: P) => (<S {...p}><path d="M4.9 19.1a10 10 0 0 1 0-14.2" /><path d="M7.8 16.2a6 6 0 0 1 0-8.4" /><circle cx="12" cy="12" r="2" /><path d="M16.2 7.8a6 6 0 0 1 0 8.4" /><path d="M19.1 4.9a10 10 0 0 1 0 14.2" /></S>);
export const IconSiren = (p: P) => (<S {...p}><path d="M7 18v-6a5 5 0 0 1 10 0v6" /><path d="M5 21h14" /><path d="M12 2v1" /><path d="M4.6 5.6 5.3 6.3" /><path d="M19.4 5.6l-.7.7" /></S>);
export const IconOffline = (p: P) => (<S {...p}><path d="M12 20h.01" /><path d="M8.5 16.4a5 5 0 0 1 7 0" /><path d="m2 2 20 20" /><path d="M5 12.9a10 10 0 0 1 5.2-2.7" /><path d="M19 12.9a10 10 0 0 0-3-2.2" /></S>);
export const IconRoute = (p: P) => (<S {...p}><circle cx="6" cy="19" r="3" /><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" /><circle cx="18" cy="5" r="3" /></S>);
export const IconFlag = (p: P) => (<S {...p}><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><path d="M4 22v-7" /></S>);
export const IconInbox = (p: P) => (<S {...p}><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z" /></S>);
