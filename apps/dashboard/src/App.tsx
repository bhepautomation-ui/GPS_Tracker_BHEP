import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { supabase, isSupabaseConfigured } from './lib/supabase';

// Antasari Place, Jakarta (start-finish Jakarta UCC) — perkiraan koordinat.
const JAKARTA_UCC: [number, number] = [-6.2607, 106.8149];

type Row = { tracker_id: string; latitude: number; longitude: number };

export default function App() {
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markers = useRef<Map<string, L.CircleMarker>>(new Map());
  const names = useRef<Map<string, string>>(new Map());
  const [count, setCount] = useState(0);

  // Init peta (sekali).
  useEffect(() => {
    if (!mapEl.current || mapRef.current) return;
    const map = L.map(mapEl.current, { zoomControl: true }).setView(JAKARTA_UCC, 14);
    L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      { attribution: '&copy; OpenStreetMap &copy; CARTO', maxZoom: 19 },
    ).addTo(map);
    L.circleMarker(JAKARTA_UCC, {
      radius: 6, color: '#8b90a0', fillColor: '#8b90a0', fillOpacity: 0.7,
    }).addTo(map).bindPopup('Antasari Place — Start/Finish');
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  // Realtime marker tracker.
  useEffect(() => {
    const client = supabase;
    const map = mapRef.current;
    if (!client || !map) return;

    const upsert = ({ tracker_id, latitude, longitude }: Row) => {
      if (latitude == null || longitude == null) return;
      const pos: [number, number] = [latitude, longitude];
      let m = markers.current.get(tracker_id);
      if (m) {
        m.setLatLng(pos);
      } else {
        m = L.circleMarker(pos, {
          radius: 7, color: '#22d3ee', fillColor: '#22d3ee', fillOpacity: 0.9, weight: 2,
        }).addTo(map);
        m.bindPopup(names.current.get(tracker_id) ?? tracker_id);
        markers.current.set(tracker_id, m);
        setCount(markers.current.size);
      }
    };

    let channel: ReturnType<typeof client.channel> | null = null;

    (async () => {
      // Label BIB/nama tracker.
      const { data: trackers } = await client.from('tracker').select('id, bib, display_name');
      trackers?.forEach((t) =>
        names.current.set(t.id, `BIB ${t.bib ?? '—'} · ${t.display_name}`));

      // Posisi awal: titik terakhir per tracker.
      const { data: initial } = await client
        .from('location_update')
        .select('tracker_id, latitude, longitude, recorded_at')
        .order('recorded_at', { ascending: false })
        .limit(500);
      const seen = new Set<string>();
      initial?.forEach((r) => {
        if (seen.has(r.tracker_id)) return; // hanya terbaru per tracker
        seen.add(r.tracker_id);
        upsert(r as Row);
      });

      // Live: setiap location_update baru → gerakkan marker.
      channel = client
        .channel('location-updates')
        .on('postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'location_update' },
          (payload) => upsert(payload.new as Row))
        .subscribe();
    })();

    return () => { if (channel) client.removeChannel(channel); };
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
        <span className="count-pill">{count} tracker aktif</span>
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
            <em>TODO: subscribe tabel <code>operational_alert</code>.</em>
          </p>
        </aside>
      </div>
    </div>
  );
}
