// Demo driver vertical slice: kirim titik GPS bergerak start→finish ke gateway TCP.
// Pakai: node scripts/simulate.mjs [steps] [intervalMs]
// Rute demo (seed.sql): LINESTRING(106.8100 -6.2600 → 106.8300 -6.2500).
import net from 'node:net';

const PORT = Number(process.env.INGESTION_TCP_PORT ?? 5055);
const STEPS = Number(process.argv[2] ?? 30);
const INTERVAL = Number(process.argv[3] ?? 1000);
const START = { lat: -6.26, lon: 106.81 };
const END = { lat: -6.25, lon: 106.83 };
const DEVICES = ['DEMO-101', 'DEMO-102', 'DEMO-103'];
const DEVICE_TOKEN = process.env.SIM_DEVICE_TOKEN;

const sock = net.createConnection(PORT, '127.0.0.1', () => {
  console.log(`connected :${PORT} — ${STEPS} langkah @ ${INTERVAL}ms`);
  let step = 0;
  const timer = setInterval(() => {
    const f = step / STEPS; // 0..1 progres di sepanjang rute
    DEVICES.forEach((imei, i) => {
      // offset kecil per device biar tak menumpuk (< radius start 50m) + laju beda
      const p = Math.min(1, f * (1 + i * 0.06));
      const lat = START.lat + (END.lat - START.lat) * p + i * 0.0002;
      const lon = START.lon + (END.lon - START.lon) * p;
      sock.write(JSON.stringify({
        imei, token: DEVICE_TOKEN, lat: +lat.toFixed(6), lon: +lon.toFixed(6),
        id: `${imei}-${step}`, speed: 18 + i, battery: 90 - step, ts: new Date().toISOString(),
      }) + '\n');
    });
    if (++step > STEPS) { clearInterval(timer); sock.end(); console.log('selesai'); }
  }, INTERVAL);
});
sock.on('error', (e) => { console.error('conn error:', e.message); process.exit(1); });
