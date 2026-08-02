// Build a Leaflet popup as a DOM element with textContent so untrusted values (participant name,
// BIB, route/checkpoint names from the DB or CSV import) can never inject HTML. Passing an
// HTMLElement to bindPopup avoids Leaflet's innerHTML path (stored-XSS fix, review P0-04).
export function popupContent(title: string, ...lines: string[]): HTMLElement {
  const root = document.createElement('div');
  const strong = document.createElement('strong');
  strong.textContent = title;
  root.appendChild(strong);
  for (const line of lines) {
    root.appendChild(document.createElement('br'));
    const span = document.createElement('span');
    span.textContent = line;
    root.appendChild(span);
  }
  return root;
}
