import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { navigate } from '../router';
import { TrackerPanel } from '../components/TrackerPanel';
import { DashboardProvider } from '../state/DashboardProvider';
import { SimulationEngine } from '../simulation/engine';
import { buildScenario } from '../simulation/defaultScenario';
import type { TrackerDataSource } from '../data/TrackerDataSource';

// Leaflet butuh layout nyata yang tak ada di jsdom → mock chainable minimal.
vi.mock('leaflet', () => {
  const chain: Record<string, unknown> = {};
  const self = () => chain;
  Object.assign(chain, {
    setView: self, addTo: self, bindPopup: self, setLatLng: self, remove: self, on: self, fitBounds: self,
    getLatLng: () => ({ lat: 0, lng: 0 }),
  });
  Object.assign(chain, { setStyle: self, remove: self, clearLayers: self });
  return {
    default: { map: () => chain, tileLayer: () => chain, layerGroup: () => chain, circleMarker: () => chain, polyline: () => chain, marker: () => chain, divIcon: () => chain, latLngBounds: () => chain },
  };
});

describe('Dashboard shell', () => {
  it('menampilkan landing page dengan CTA menuju demo Race Control', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(screen.getByRole('heading', { name: /Effortless live tracking/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore the demo/i })).toHaveAttribute('href', '/dashboard');
  });

  it('render tanpa .env dan menampilkan keenam area', () => {
    window.history.pushState({}, '', '/dashboard');
    render(<App />);
    // Header — simulation mode is explicitly labelled (no demo data posing as live)
    expect(screen.getByText('GPS Tracker')).toBeInTheDocument();
    expect(screen.getByText('SIMULATION')).toBeInTheDocument();
    // Simulation controls
    expect(screen.getByRole('button', { name: /Play/i })).toBeInTheDocument();
    // Tracker panel
    expect(screen.getByRole('heading', { name: 'Tracker' })).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'Tracker list' })).toBeInTheDocument();
    // Map workspace
    expect(screen.getAllByText(/Meridian Divide/i).length).toBeGreaterThan(0);
    // Alert panel
    expect(screen.getByRole('heading', { name: 'Alerts' })).toBeInTheDocument();
    // KPI bar
    expect(screen.getByText('Online')).toBeInTheDocument();
  });

  it('navigasi landing → dashboard di sisi klien tanpa reload', async () => {
    window.history.pushState({}, '', '/');
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: /Explore the demo/i }));
    expect(window.location.pathname).toBe('/dashboard');
    expect(screen.getByRole('button', { name: /Play/i })).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });

  it('fasad signup: isi valid → loading → mendarat di /dashboard', () => {
    vi.useFakeTimers();
    window.history.pushState({}, '', '/signup');
    render(<App />);
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Jane Operator' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'jane@bhep.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(screen.getByRole('button', { name: /Creating account/i })).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(700); });
    expect(window.location.pathname).toBe('/dashboard');
    vi.useRealTimers();
    window.history.pushState({}, '', '/');
  });

  it('fasad login: submit kosong menampilkan error validasi, tak berpindah', () => {
    window.history.pushState({}, '', '/login');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
    window.history.pushState({}, '', '/');
  });

  it('public map demo membaca engine bersama (privasi + GPX, tanpa backend)', () => {
    window.history.pushState({}, '', '/public');
    render(<App />);
    expect(screen.getByRole('heading', { name: /Meridian Divide/i })).toBeInTheDocument();
    expect(screen.getByText(/delayed and rounded/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Download route \(GPX\)/i })).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });

  it('darurat peserta muncul sebagai alert kritis di Race Control (satu engine, lintas-view)', () => {
    window.history.pushState({}, '', '/participant');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Emergency · Medical help/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm emergency/i }));
    expect(screen.getByText(/Emergency sent/i)).toBeInTheDocument();
    // Same shared engine → navigating to Race Control shows the alert it produced.
    act(() => { navigate('/dashboard'); });
    expect(screen.getByText(/darurat medis/i)).toBeInTheDocument();
    act(() => { navigate('/'); });
  });

  it('organizer gate: staff sign-in fasad sebelum workspace', async () => {
    sessionStorage.removeItem('org-staff');
    window.history.pushState({}, '', '/organizer');
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Staff sign in' })).toBeInTheDocument();
    await user.type(screen.getByLabelText('Email'), 'staff@bhep.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByRole('heading', { name: 'Event overview' })).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });

  it('organizer workspace: overview tiles + navigasi ke Participants', async () => {
    window.history.pushState({}, '', '/organizer');
    sessionStorage.setItem('org-staff', '1');
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Event overview' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Readiness' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Participants' }));
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Device' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Readiness' }));
    expect(screen.getByRole('heading', { name: /Readiness/ })).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });

  it('organizer registry: tambah peserta + register device', async () => {
    window.history.pushState({}, '', '/organizer');
    sessionStorage.setItem('org-staff', '1');
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Participants' }));
    await user.type(screen.getByLabelText('Start number'), '999');
    await user.type(screen.getByLabelText('Name'), 'Test Rider');
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByText('Test Rider')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Device Fleet' }));
    await user.type(screen.getByLabelText('IMEI'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Register device' }));
    expect(screen.getByText(/IMEI must be 14/i)).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });

  it('Route Studio: edit waypoints dan publish versi baru', async () => {
    window.history.pushState({}, '', '/organizer');
    sessionStorage.setItem('org-staff', '1');
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Route Studio' }));
    expect(screen.getByRole('heading', { name: 'Route Studio' })).toBeInTheDocument();
    expect(screen.getByText(/14 waypoints/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete waypoint 1' }));
    expect(screen.getByText(/13 waypoints/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Publish version' }));
    expect(screen.getByText('v2')).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });

  it('toggle Leaderboard menampilkan tabel ranking', async () => {
    window.history.pushState({}, '', '/dashboard');
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Leaderboard' }));
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'To leader' })).toBeInTheDocument();
    expect(screen.getAllByRole('row').length).toBeGreaterThan(1);
    window.history.pushState({}, '', '/');
  });

  it('dapat memilih dan menutup detail tracker dengan keyboard', async () => {
    window.history.pushState({}, '', '/dashboard');
    const user = userEvent.setup();
    render(<App />);
    const tracker = screen.getAllByRole('button').find((b) => b.classList.contains('trow'))!;
    tracker.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('complementary', { name: /Tracker details/i })).toBeInTheDocument();
    const close = screen.getByRole('button', { name: 'Close tracker details' });
    close.focus();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('complementary', { name: /Tracker details/i })).not.toBeInTheDocument();
  });

  it('merender daftar 160 tracker untuk batas kapasitas demo', () => {
    const scenario = buildScenario();
    const base = scenario.trackers;
    scenario.trackers = Array.from({ length: 160 }, (_, index) => ({
      ...base[index % base.length],
      id: `ui-load-${index + 1}`,
      bib: String(1000 + index),
      name: `UI Load Rider ${index + 1}`,
    }));
    const frame = new SimulationEngine(scenario).getFrame();
    const source: TrackerDataSource = {
      mode: 'simulation',
      start: vi.fn(), pause: vi.fn(), setSpeed: vi.fn(), reset: vi.fn(), triggerIncident: vi.fn(),
      transitionAlert: vi.fn(async () => undefined),
      assignAlertToSelf: vi.fn(async () => undefined),
      verifyCheckpoint: vi.fn(async () => undefined),
      subscribe: (receive) => { receive(frame); return () => undefined; },
      dispose: vi.fn(),
    };

    render(<DashboardProvider createSource={() => source}><TrackerPanel /></DashboardProvider>);

    expect(screen.getByText('160/160')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /UI Load Rider/i })).toHaveLength(160);
  });
});
