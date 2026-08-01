import { describe, it, expect } from 'vitest';
import { routesToGpx, parseGpx } from './gpx';

describe('routesToGpx', () => {
  it('emits a trkpt per LineString coordinate with lat/lon swapped from GeoJSON', () => {
    const gpx = routesToGpx([
      { route_name: 'UCC 100K', geometry: { type: 'LineString', coordinates: [[106.8, -6.2], [106.9, -6.1]] } },
    ]);
    expect(gpx).toContain('<gpx version="1.1"');
    expect(gpx).toContain('<name>UCC 100K</name>');
    expect(gpx).toContain('<trkpt lat="-6.2" lon="106.8">');
    expect(gpx).toContain('<trkpt lat="-6.1" lon="106.9">');
  });

  it('walks Feature/MultiLineString and escapes names', () => {
    const gpx = routesToGpx([
      {
        route_name: 'A & B <race>',
        geometry: {
          type: 'Feature', properties: null,
          geometry: { type: 'MultiLineString', coordinates: [[[1, 2]], [[3, 4]]] },
        },
      },
    ]);
    expect(gpx).toContain('<name>A &amp; B &lt;race&gt;</name>');
    expect((gpx.match(/<trkseg>/g) ?? []).length).toBe(2);
  });
});

describe('parseGpx', () => {
  it('reads trkpt points from a GPX track', () => {
    const xml = `<?xml version="1.0"?><gpx><trk><trkseg>
      <trkpt lat="46.3" lon="7.1"/><trkpt lat="46.4" lon="7.3"/></trkseg></trk></gpx>`;
    const { points, error } = parseGpx(xml);
    expect(error).toBeUndefined();
    expect(points).toEqual([{ lat: 46.3, lng: 7.1 }, { lat: 46.4, lng: 7.3 }]);
  });

  it('rejects a track with fewer than 2 valid points', () => {
    expect(parseGpx('<gpx><wpt lat="1" lon="1"/></gpx>').error).toMatch(/at least 2/);
  });

  it('flags non-GPX content', () => {
    expect(parseGpx('not xml at all <<<').error).toBeTruthy();
  });
});
