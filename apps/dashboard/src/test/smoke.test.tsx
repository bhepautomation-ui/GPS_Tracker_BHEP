import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { navigate } from '../router';
import { supabase } from '../lib/supabase';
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

// Supabase fake: mockable auth + a single app_user row, so tests control sign-in state
// directly instead of going through the network.
vi.mock('../lib/supabase', () => {
  let currentSession: unknown = null;
  const listeners: Array<(event: string, session: unknown) => void> = [];
  const appUserRow = { id: 'staff-1', full_name: 'Test Staff', role: 'operator' };

  const supabase = {
    auth: {
      getSession: vi.fn(async () => ({ data: { session: currentSession } })),
      onAuthStateChange: vi.fn((cb: (event: string, session: unknown) => void) => {
        listeners.push(cb);
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      }),
      signInWithPassword: vi.fn(async () => ({ data: {}, error: null })),
      signUp: vi.fn(async () => ({ data: { session: null }, error: null })),
      signOut: vi.fn(async () => {
        currentSession = null;
        listeners.forEach((cb) => cb('SIGNED_OUT', null));
      }),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(async () => ({ data: appUserRow })),
        })),
      })),
    })),
    __setSession: (session: unknown) => {
      currentSession = session;
      listeners.forEach((cb) => cb('SIGNED_IN', session));
    },
    __reset: () => {
      currentSession = null;
      listeners.length = 0;
    },
  };

  return { supabase, isSupabaseConfigured: true };
});

const mockSupabase = supabase as unknown as {
  __setSession: (session: unknown) => void;
  __reset: () => void;
  auth: {
    signInWithPassword: ReturnType<typeof vi.fn>;
    signUp: ReturnType<typeof vi.fn>;
  };
};
const STAFF_SESSION = { user: { id: 'staff-1', email: 'staff@bhep.com' } };

beforeEach(() => {
  mockSupabase.__reset();
});

describe('Dashboard shell', () => {
  it('menampilkan landing page dengan CTA menuju demo Race Control', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(screen.getByRole('heading', { name: /Effortless live tracking/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore the demo/i })).toHaveAttribute('href', '/dashboard');
  });

  it('public navbar hanya menampilkan 4 menu utama dan menyembunyikan internal workspace', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    expect(within(nav).getByText('Features')).toBeInTheDocument();
    expect(within(nav).getByText('GPS Trackers')).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Live Events' })).toBeInTheDocument();
    expect(within(nav).getByText('Sign up / Log in')).toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: /Race Control/i })).toBeNull();
    expect(within(nav).queryByRole('link', { name: /Organizer/i })).toBeNull();
  });

  it('public dropdowns expose feature and GPS tracker menu items', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    fireEvent.click(within(nav).getByText('Features'));
    expect(within(nav).getByRole('link', { name: 'SafeMap' })).toHaveAttribute('href', '/#safemap');
    expect(within(nav).getByRole('link', { name: 'Leaderboard' })).toHaveAttribute('href', '/#leaderboard');
    expect(within(nav).getByRole('link', { name: 'Tracking Map' })).toHaveAttribute('href', '/#tracking-map');
    fireEvent.click(within(nav).getByText('GPS Trackers'));
    expect(within(nav).getByRole('link', { name: 'Rent Trackers' })).toHaveAttribute('href', '/trackers#rent-trackers');
    expect(within(nav).getByRole('link', { name: 'Purchase Trackers' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Equipment' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'M2M SIM Card' })).toBeInTheDocument();
  });

  it('render tanpa .env dan menampilkan keenam area', async () => {
    mockSupabase.__setSession(STAFF_SESSION);
    window.history.pushState({}, '', '/dashboard');
    render(<App />);
    // Header — simulation mode is explicitly labelled (no demo data posing as live)
    const banner = await screen.findByRole('banner');
    expect(within(banner).getByText('Race Control')).toBeInTheDocument();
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

  it('GPS Trackers dan Live Events route menampilkan skeleton publik baru', () => {
    window.history.pushState({}, '', '/trackers');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Tracker fleets for live event operations.' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'M2M SIM Card' })).toBeInTheDocument();
    act(() => { navigate('/events'); });
    expect(screen.getByRole('heading', { name: 'Live Now' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Starting in the next seven days' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Munich Milan Gravel 2026' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Open tracking/i }).length).toBeGreaterThan(0);
  });

  it('public live event detail menampilkan map, controls, dan popup participant', async () => {
    window.history.pushState({}, '', '/events/munich-milan-gravel-2026');
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByLabelText('Munich Milan Gravel 2026 public live tracking map')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Live' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Windy' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Leaderboard' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Select Elements' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: /participant details/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open Laurensjan Steinfort participant popup' }));
    expect(screen.getByRole('dialog', { name: 'Laurensjan Steinfort participant details' })).toBeInTheDocument();
    expect(screen.getByText('Distance On Track:')).toBeInTheDocument();
    expect(screen.getByText('606.93 km (79.2%)')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open Christopher Kraus participant popup' }));
    expect(screen.getByRole('dialog', { name: 'Christopher Kraus participant details' })).toBeInTheDocument();
    expect(screen.getByText('584.15 km (76.2%)')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close participant popup' }));
    expect(screen.queryByRole('dialog', { name: /participant details/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Windy' }));
    expect(screen.getByText('Windy.com')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Change Layer' })).toBeInTheDocument();
    expect(screen.getByLabelText('Windy forecast timeline')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Leaderboard' }));
    expect(screen.getByLabelText('Live leaderboard')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Participant' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Replay' }));
    expect(screen.getByRole('complementary', { name: 'Replay controls' })).toBeInTheDocument();
    expect(screen.getByText('Global Controls')).toBeInTheDocument();
    expect(screen.getByText('Show All Markers')).toBeInTheDocument();
    expect(screen.getByLabelText('Replay timeline')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Analytics' }));
    expect(screen.getByLabelText('Analytics dashboard')).toBeInTheDocument();
    expect(screen.getByText('Public event stats')).toBeInTheDocument();
    expect(screen.getByText('Participants Overview')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '#Photo' }));
    expect(screen.getByLabelText('Event photo feed')).toBeInTheDocument();
    expect(screen.getByText('Social feed')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Load more' })).toBeInTheDocument();
    act(() => { navigate('/events/rhino-cup-i'); });
    expect(screen.getByText('Rhino Cup I')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Leaderboard' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Windy' })).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });

  it('navigasi landing → dashboard di sisi klien tanpa reload', async () => {
    mockSupabase.__setSession(STAFF_SESSION);
    window.history.pushState({}, '', '/');
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: /Explore the demo/i }));
    expect(window.location.pathname).toBe('/dashboard');
    expect(await screen.findByRole('button', { name: /Play/i })).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });

  it('signup: isi valid → Supabase signUp → mendarat di /workspace', async () => {
    window.history.pushState({}, '', '/signup');
    // Real Supabase notifies onAuthStateChange listeners as part of signUp() before its
    // promise resolves — mirror that here rather than just returning a session in the payload.
    mockSupabase.auth.signUp.mockImplementationOnce(async () => {
      mockSupabase.__setSession(STAFF_SESSION);
      return { data: { session: STAFF_SESSION }, error: null };
    });
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('Full name'), 'Jane Operator');
    await user.type(screen.getByLabelText('Email'), 'jane@bhep.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    await waitFor(() => expect(window.location.pathname).toBe('/workspace'));
    window.history.pushState({}, '', '/');
  });

  it('login: submit kosong menampilkan error validasi, tak berpindah', () => {
    window.history.pushState({}, '', '/login');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
    window.history.pushState({}, '', '/');
  });

  it('login: kredensial salah menampilkan pesan error dari Supabase', async () => {
    window.history.pushState({}, '', '/login');
    mockSupabase.auth.signInWithPassword.mockResolvedValueOnce({ data: {}, error: { message: 'Invalid login credentials' } });
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('Email'), 'staff@bhep.com');
    await user.type(screen.getByLabelText('Password'), 'wrongpassword');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Invalid login credentials')).toBeInTheDocument();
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

  it('darurat peserta muncul sebagai alert kritis di Race Control (satu engine, lintas-view)', async () => {
    mockSupabase.__setSession(STAFF_SESSION);
    window.history.pushState({}, '', '/participant');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Emergency · Medical help/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm emergency/i }));
    expect(screen.getByText(/Emergency sent/i)).toBeInTheDocument();
    // Same shared engine → navigating to Race Control shows the alert it produced.
    act(() => { navigate('/dashboard'); });
    expect(await screen.findByText(/darurat medis/i)).toBeInTheDocument();
    act(() => { navigate('/'); });
  });

  it('organizer gate: redirect ke /login saat belum sign in, tampilkan workspace setelah sign in', async () => {
    window.history.pushState({}, '', '/workspace');
    render(<App />);
    await waitFor(() => expect(window.location.pathname).toBe('/login'));

    act(() => { mockSupabase.__setSession(STAFF_SESSION); });
    act(() => { navigate('/workspace'); });
    expect(await screen.findByRole('heading', { name: 'Tracking Maps' })).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });

  it('workspace menu: Tracking Maps, Trackers, Support, dan + Create Map', async () => {
    mockSupabase.__setSession(STAFF_SESSION);
    window.history.pushState({}, '', '/workspace');
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByRole('button', { name: 'Tracking Maps' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trackers' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Support' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+ Create Map' })).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'Current usage' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Trackers' }));
    await user.click(screen.getByRole('menuitem', { name: 'Management' }));
    expect(screen.getAllByRole('table').length).toBeGreaterThan(0);
    expect(screen.getByRole('columnheader', { name: 'Device' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Support' }));
    expect(screen.getByRole('heading', { name: 'Docs' })).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });

  it('workspace Tracking Maps: search/filter list dan Map membuka Event Settings lalu Race Control', async () => {
    mockSupabase.__setSession(STAFF_SESSION);
    window.history.pushState({}, '', '/workspace');
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByLabelText('Meridian Divide Demo Event tracking map')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Search events'), 'Jakarta');
    expect(screen.getByLabelText('Jakarta UCC Night Segment tracking map')).toBeInTheDocument();
    expect(screen.queryByLabelText('Meridian Divide Demo Event tracking map')).toBeNull();
    await user.clear(screen.getByLabelText('Search events'));
    await user.click(screen.getByRole('button', { name: 'Filter tracking maps' }));
    await user.click(screen.getByRole('menuitemradio', { name: 'Finished' }));
    expect(screen.getByLabelText('Ridge Archive Review tracking map')).toBeInTheDocument();
    expect(screen.queryByLabelText('Jakarta UCC Night Segment tracking map')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Filter tracking maps' }));
    await user.click(screen.getByRole('menuitemradio', { name: 'All' }));
    const row = screen.getByLabelText('Meridian Divide Demo Event tracking map');
    await user.click(within(row).getByRole('button', { name: 'Map' }));
    expect(screen.getByLabelText('Create map setup sections')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Map' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('complementary', { name: 'Map layer settings' })).toBeInTheDocument();
    expect(screen.getByText('Tracks and Lines')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add Track/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Elevation chart')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Race Control' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Race Control' }));
    expect(screen.getByRole('button', { name: /Play/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back to Event Settings' })).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });

  it('workspace Trackers submenu menampilkan Message Template dan SIM Cards admin views', async () => {
    mockSupabase.__setSession(STAFF_SESSION);
    window.history.pushState({}, '', '/workspace');
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole('button', { name: 'Trackers' }));
    await user.click(screen.getByRole('menuitem', { name: 'Message Template' }));
    expect(screen.getByRole('heading', { name: 'Public templates:' })).toBeInTheDocument();
    expect(screen.getByText('Activate Crash Alert')).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader', { name: 'Tracker Types' }).length).toBeGreaterThanOrEqual(2);
    await user.click(screen.getByRole('button', { name: 'Trackers' }));
    await user.click(screen.getByRole('menuitem', { name: 'Simcard' }));
    expect(screen.getByRole('heading', { name: 'SIM-Cards' })).toBeInTheDocument();
    expect(screen.getByText('No SIM Cards subscribed!')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'ICCID' })).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });

  it('organizer registry: tambah peserta + register device', async () => {
    mockSupabase.__setSession(STAFF_SESSION);
    window.history.pushState({}, '', '/workspace');
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole('button', { name: 'Trackers' }));
    await user.click(screen.getByRole('menuitem', { name: 'Management' }));
    await user.type(screen.getByLabelText('Start number'), '999');
    await user.type(screen.getByLabelText('Name'), 'Test Rider');
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByText('Test Rider')).toBeInTheDocument();
    await user.type(screen.getByLabelText('IMEI'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Register device' }));
    expect(screen.getByText(/IMEI must be 14/i)).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });

  it('Map tab: route editing menyatu di panel kanan tanpa map kedua', async () => {
    mockSupabase.__setSession(STAFF_SESSION);
    window.history.pushState({}, '', '/workspace');
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole('button', { name: '+ Create Map' }));
    expect(screen.getByRole('dialog', { name: 'Create New Tracking Map' })).toBeInTheDocument();
    const singleMap = screen.getByLabelText('Single Map map type');
    expect(within(singleMap).getByText('€25.00 excl. VAT')).toBeInTheDocument();
    expect(screen.getByLabelText('Safemap map type')).toBeInTheDocument();
    await user.click(within(singleMap).getByRole('button', { name: 'Create Free Trial' }));
    expect(screen.queryByRole('dialog', { name: 'Create New Tracking Map' })).not.toBeInTheDocument();
    const createSetupNav = screen.getByLabelText('Create map setup sections');
    expect(screen.getByRole('heading', { name: 'Create your own live tracking' })).toBeInTheDocument();
    expect(within(createSetupNav).getByRole('button', { name: 'Basic' })).toHaveAttribute('aria-current', 'page');
    expect(within(createSetupNav).getByRole('button', { name: 'Visualisation' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Visualisation' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Route Studio' })).not.toBeInTheDocument();
    expect(screen.getByText('Live tracking with GPS Tracker App right now')).toBeInTheDocument();
    expect(screen.getByLabelText(/Name/)).toHaveValue('');
    expect(screen.getByLabelText(/Location/)).toHaveValue('');
    expect(screen.getByLabelText(/Sport/)).toHaveValue('');
    await user.type(screen.getByLabelText(/Name/), 'BHEP Mountain Challenge');
    await user.type(screen.getByLabelText(/Location/), 'Bandung, Indonesia');
    await user.click(screen.getByRole('button', { name: 'Save basic setup' }));
    expect(screen.getByRole('status')).toHaveTextContent('This map is now visible in Tracking Maps');
    expect(screen.getByText('BHEP Mountain Challenge')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Checkout' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Add-Ons' })).toBeInTheDocument();
    expect(screen.getByText('Tracker Rental')).toBeInTheDocument();
    await user.click(within(createSetupNav).getByRole('button', { name: 'Map' }));
    expect(within(createSetupNav).getByRole('button', { name: 'Map' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('complementary', { name: 'Map layer settings' })).toBeInTheDocument();
    expect(screen.getByText('Tracks and Lines')).toBeInTheDocument();
    expect(screen.getByText('Import/Export')).toBeInTheDocument();
    expect(screen.getByLabelText('Map editor preview')).toBeInTheDocument();
    expect(screen.getByLabelText('Elevation chart')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Route Studio' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Create your own live tracking' })).not.toBeInTheDocument();
    expect(screen.getByText(/14 waypoints/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete waypoint 1' }));
    expect(screen.getByText(/13 waypoints/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Publish version' }));
    expect(screen.getByText('v2')).toBeInTheDocument();
    await user.click(within(createSetupNav).getByRole('button', { name: 'Visualisation' }));
    expect(screen.getByRole('heading', { name: 'Visualisation' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Route Studio' })).not.toBeInTheDocument();
    await user.click(within(createSetupNav).getByRole('button', { name: 'Prediction' }));
    expect(screen.getByRole('heading', { name: 'Prediction' })).toBeInTheDocument();
    await user.click(within(createSetupNav).getByRole('button', { name: 'Data API' }));
    expect(screen.getByRole('heading', { name: 'Data API', level: 2 })).toBeInTheDocument();
    await user.click(within(createSetupNav).getByRole('button', { name: 'Sponsor Logo' }));
    expect(screen.getByRole('heading', { name: 'Sponsor Logo', level: 2 })).toBeInTheDocument();
    await user.click(within(createSetupNav).getByRole('button', { name: 'Passcode/Keys' }));
    expect(screen.getByRole('heading', { name: 'Passcode/Keys' })).toBeInTheDocument();
    await user.click(within(createSetupNav).getByRole('button', { name: 'Analytics' }));
    expect(screen.getByRole('heading', { name: 'Analytics' })).toBeInTheDocument();
    await user.click(within(createSetupNav).getByRole('button', { name: 'Integrations' }));
    expect(screen.getByRole('heading', { name: 'Integrations' })).toBeInTheDocument();
    expect(screen.getByLabelText('RACE RESULT Event ID')).toBeInTheDocument();
    await user.click(within(createSetupNav).getByRole('button', { name: 'Basic' }));
    await user.click(screen.getByRole('button', { name: 'Open in Tracking Maps' }));
    const createdRow = screen.getByLabelText('BHEP Mountain Challenge tracking map');
    expect(createdRow).toBeInTheDocument();
    await user.click(within(createdRow).getByRole('button', { name: /^demo/i }));
    expect(screen.getByLabelText('Create map setup sections')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Create your own live tracking' })).toBeInTheDocument();
    expect(screen.getByText('BHEP Mountain Challenge')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Race Control' }));
    expect(screen.getByText(/BHEP Mountain Challenge · demo/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back to Event Settings' })).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });

  it('toggle Leaderboard menampilkan tabel ranking', async () => {
    mockSupabase.__setSession(STAFF_SESSION);
    window.history.pushState({}, '', '/dashboard');
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole('tab', { name: 'Leaderboard' }));
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'To leader' })).toBeInTheDocument();
    expect(screen.getAllByRole('row').length).toBeGreaterThan(1);
    window.history.pushState({}, '', '/');
  });

  it('dapat memilih dan menutup detail tracker dengan keyboard', async () => {
    mockSupabase.__setSession(STAFF_SESSION);
    window.history.pushState({}, '', '/dashboard');
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole('button', { name: /Play/i });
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
