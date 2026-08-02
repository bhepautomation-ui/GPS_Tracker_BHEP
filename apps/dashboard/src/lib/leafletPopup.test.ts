import { describe, it, expect } from 'vitest';
import { popupContent } from './leafletPopup';

describe('popupContent (stored-XSS guard)', () => {
  it('renders untrusted text without injecting HTML', () => {
    const el = popupContent('<img src=x onerror="alert(1)">', 'Solo <b>x</b>');
    // The malicious markup is inert text, not real elements.
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('b')).toBeNull();
    expect(el.textContent).toContain('<img src=x onerror="alert(1)">');
    expect(el.textContent).toContain('Solo <b>x</b>');
  });

  it('keeps the title in a <strong> and lines separated', () => {
    const el = popupContent('BIB 12', 'Rider', 'On track');
    expect(el.querySelector('strong')?.textContent).toBe('BIB 12');
    expect(el.querySelectorAll('br')).toHaveLength(2);
  });
});
