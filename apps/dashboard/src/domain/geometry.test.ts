import { describe, it, expect } from 'vitest';
import { interpolateAlongPolyline, distancePointToPolylineMeters, routeLengthMeters } from './geometry';
import type { Coordinate } from './types';

const route: Coordinate[] = [
  { lat: -6.26, lng: 106.81 },
  { lat: -6.255, lng: 106.82 },
  { lat: -6.25, lng: 106.83 },
];

describe('interpolateAlongPolyline', () => {
  it('progress 0 → titik awal, 1 → titik akhir', () => {
    expect(interpolateAlongPolyline(route, 0)).toEqual(route[0]);
    expect(interpolateAlongPolyline(route, 1)).toEqual(route[2]);
  });
  it('progress 0.5 → dekat titik tengah rute', () => {
    const mid = interpolateAlongPolyline(route, 0.5);
    expect(mid.lat).toBeCloseTo(-6.255, 3);
    expect(mid.lng).toBeCloseTo(106.82, 3);
  });
  it('clamp di luar [0,1]', () => {
    expect(interpolateAlongPolyline(route, -1)).toEqual(route[0]);
    expect(interpolateAlongPolyline(route, 2)).toEqual(route[2]);
  });
});

describe('distancePointToPolylineMeters (off-route 100 m)', () => {
  it('titik tepat di rute ≈ 0 m', () => {
    expect(distancePointToPolylineMeters(route[1], route)).toBeLessThan(1);
  });
  it('~33 m dari start → di bawah threshold', () => {
    const d = distancePointToPolylineMeters({ lat: -6.26 + 0.0003, lng: 106.81 }, route);
    expect(d).toBeGreaterThan(10);
    expect(d).toBeLessThan(100);
  });
  it('~220 m dari start → di atas threshold', () => {
    const d = distancePointToPolylineMeters({ lat: -6.26 + 0.002, lng: 106.81 }, route);
    expect(d).toBeGreaterThan(100);
  });
});

describe('routeLengthMeters', () => {
  it('positif dan masuk akal (~2–3 km)', () => {
    const len = routeLengthMeters(route);
    expect(len).toBeGreaterThan(2000);
    expect(len).toBeLessThan(3500);
  });
});
