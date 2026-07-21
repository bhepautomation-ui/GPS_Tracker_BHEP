import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { isSupabaseConfigured } from './lib/supabase';

// Antasari Place, Jakarta (start-finish Jakarta UCC) — perkiraan koordinat.
const JAKARTA_UCC: [number, number] = [-6.2607, 106.8149];

export default function App() {
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapEl.current || mapRef.current) return;
    const map = L.map(mapEl.current, { zoomControl: true }).setView(JAKARTA_UCC, 13);
    // CartoDB dark tiles (OSM-compatible) — sesuai spec sleek dark mode.
    L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      { attribution: '&copy; OpenStreetMap &copy; CARTO', maxZoom: 19 },
    ).addTo(map);
    L.circleMarker(JAKARTA_UCC, {
      radius: 8, color: '#22d3ee', fillColor: '#22d3ee', fillOpacity: 0.9,
    }).addTo(map).bindPopup('Antasari Place — Start/Finish');
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  return (
    <div className="app">
      <header className="header">
        <span className="brand">GPS Tracker</span>
        <span className="event-ctx">Jakarta UCC · 25–30 Okt 2026 · Antasari Place</span>
        <span className="spacer" />
        <span className="rt-indicator">
          <span className={`dot ${isSupabaseConfigured ? 'on' : ''}`} />
          {isSupabaseConfigured ? 'Realtime terhubung' : 'Backend belum dikonfigurasi (.env)'}
        </span>
        <span className="count-pill">0/0 tracker online</span>
      </header>

      <div className="body">
        <aside className="sidebar">
          <p className="panel-title">Tracker</p>
          <p className="placeholder">
            Pencarian BIB/nama, filter kategori & status telemetri.<br />
            <em>TODO: subscribe tabel <code>tracker</code> + <code>participant_metrics</code>.</em>
          </p>
        </aside>

        <div className="map" ref={mapEl} />

        <aside className="alerts">
          <p className="panel-title">Peringatan Operasional</p>
          <p className="placeholder">
            Panel alert (Critical → Warning → Info), workflow New→Ack→In&nbsp;Progress→Resolved.<br />
            <span className="badge critical">Critical</span>{' '}
            <span className="badge warning">Warning</span><br />
            <em>TODO: subscribe tabel <code>operational_alert</code>.</em>
          </p>
        </aside>
      </div>
    </div>
  );
}
