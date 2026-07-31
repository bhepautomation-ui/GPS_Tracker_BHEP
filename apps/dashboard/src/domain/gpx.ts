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
