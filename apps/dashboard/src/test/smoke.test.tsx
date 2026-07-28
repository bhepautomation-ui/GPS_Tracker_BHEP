import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';

// Leaflet butuh layout nyata yang tak ada di jsdom → mock chainable minimal.
vi.mock('leaflet', () => {
  const chain: Record<string, unknown> = {};
  const self = () => chain;
  Object.assign(chain, {
    setView: self, addTo: self, bindPopup: self, setLatLng: self, remove: self, on: self,
  });
  Object.assign(chain, { setStyle: self, remove: self });
  return {
    default: { map: () => chain, tileLayer: () => chain, circleMarker: () => chain, polyline: () => chain },
  };
});

describe('Dashboard shell', () => {
  it('render tanpa .env dan menampilkan keenam area', () => {
    render(<App />);
    // Header
    expect(screen.getByText('GPS Tracker')).toBeInTheDocument();
    // Simulation controls
    expect(screen.getByRole('button', { name: /Play/i })).toBeInTheDocument();
    // Tracker panel
    expect(screen.getByRole('heading', { name: 'Tracker' })).toBeInTheDocument();
    // Map workspace
    expect(screen.getByText(/Demo Loop UCC/i)).toBeInTheDocument();
    // Alert panel
    expect(screen.getByRole('heading', { name: 'Peringatan' })).toBeInTheDocument();
    // KPI bar
    expect(screen.getByText('Online')).toBeInTheDocument();
  });
});
