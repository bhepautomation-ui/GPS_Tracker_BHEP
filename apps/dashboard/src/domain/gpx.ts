import type { Coordinate } from './types';

// Convert public event route GeoJSON into a GPX 1.1 document (one <trk> per route).
// GeoJSON coordinates are [lon, lat, ...]; GPX trkpt uses lat/lon attributes.
type Position = [number, number, ...number[]];
type RouteInput = { route_name: string; geometry: GeoJSON.GeoJSON };

function collectLines(geo: GeoJSON.GeoJSON | null | undefined, out: Position[][]): void {
  if (!geo || typeof geo !== 'object') return;
  switch (geo.type) {
    case 'FeatureCollection': geo.features.forEach((f) => collectLines(f, out)); break;
    case 'Feature': collectLines(geo.geometry, out); break;
    case 'GeometryCollection': geo.geometries.forEach((g) => collectLines(g, out)); break;
    case 'LineString': out.push(geo.coordinates as Position[]); break;
    case 'MultiLineString': (geo.coordinates as Position[][]).forEach((line) => out.push(line)); break;
    default: break; // points/polygons have no track meaning for a route export
  }
}

const escapeXml = (value: string) =>
  value.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c] as string));

export function routesToGpx(routes: RouteInput[]): string {
  const tracks = routes.map((route) => {
    const lines: Position[][] = [];
    collectLines(route.geometry, lines);
    const segments = lines
      .map((line) => `<trkseg>${line.map(([lon, lat]) => `<trkpt lat="${lat}" lon="${lon}"></trkpt>`).join('')}</trkseg>`)
      .join('');
    return `<trk><name>${escapeXml(route.route_name)}</name>${segments}</trk>`;
  }).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<gpx version="1.1" creator="GPS Tracker BHEP" xmlns="http://www.topografix.com/GPX/1/1">${tracks}</gpx>`;
}

// Parse a GPX document into route waypoints (trkpt / rtept / wpt). Client-side, no library.
export function parseGpx(xml: string): { points: Coordinate[]; error?: string } {
  try {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    if (doc.querySelector('parsererror')) return { points: [], error: 'File is not valid GPX/XML.' };
    const points: Coordinate[] = [];
    for (const node of Array.from(doc.querySelectorAll('trkpt, rtept, wpt'))) {
      const lat = Number(node.getAttribute('lat'));
      const lng = Number(node.getAttribute('lon'));
      if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        points.push({ lat, lng });
      }
    }
    if (points.length < 2) return { points, error: 'GPX needs at least 2 valid track points.' };
    return { points };
  } catch {
    return { points: [], error: 'Could not read the GPX file.' };
  }
}
