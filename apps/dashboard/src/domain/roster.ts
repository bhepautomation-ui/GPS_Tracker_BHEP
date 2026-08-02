import type { TrackerSnapshot } from './types';

// Local (demo, no backend) organizer roster + device inventory with the same guard rules the real
// RPCs would enforce: unique start numbers, unique IMEIs, one active device per participant.
export type RosterEntry = { startNo: number; name: string; category: string };
export type Device = { imei: string; model: string; assignedTo: number | null };

export function seedRoster(trackers: TrackerSnapshot[]): { roster: RosterEntry[]; devices: Device[] } {
  const roster: RosterEntry[] = [];
  const devices: Device[] = [];
  for (const t of [...trackers].sort((a, b) => (a.startNo ?? 0) - (b.startNo ?? 0))) {
    const startNo = t.startNo ?? (Number(t.bib) || 0);
    roster.push({ startNo, name: t.name, category: t.categoryName });
    devices.push({ imei: `86${String(100000000000 + startNo * 7919).slice(0, 13)}`, model: t.deviceModel ?? 'Unknown', assignedTo: startNo });
  }
  return { roster, devices };
}

export function addParticipant(roster: RosterEntry[], entry: RosterEntry): { roster: RosterEntry[]; error?: string } {
  if (!entry.name.trim()) return { roster, error: 'Name is required.' };
  if (!Number.isInteger(entry.startNo) || entry.startNo <= 0) return { roster, error: 'Start number must be a positive integer.' };
  if (roster.some((r) => r.startNo === entry.startNo)) return { roster, error: `Start number ${entry.startNo} is already used.` };
  return { roster: [...roster, entry] };
}

// Parse "startNo,name,category" lines. Returns valid rows and per-line errors.
export function parseParticipantsCsv(text: string): { rows: RosterEntry[]; errors: string[] } {
  const rows: RosterEntry[] = [];
  const errors: string[] = [];
  const seen = new Set<number>();
  text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((line, i) => {
    if (i === 0 && /start\s*(no|number|#)/i.test(line)) return; // header
    const [rawNo, name, category] = line.split(',').map((c) => c?.trim() ?? '');
    const startNo = Number(rawNo);
    if (!Number.isInteger(startNo) || startNo <= 0 || !name) { errors.push(`Skipped: "${line}"`); return; }
    if (seen.has(startNo)) { errors.push(`Duplicate start #${startNo} in file`); return; }
    seen.add(startNo);
    rows.push({ startNo, name, category: category || 'Solo' });
  });
  return { rows, errors };
}

export function addDevice(devices: Device[], device: { imei: string; model: string }): { devices: Device[]; error?: string } {
  const imei = device.imei.trim();
  if (!/^\d{14,16}$/.test(imei)) return { devices, error: 'IMEI must be 14–16 digits.' };
  if (devices.some((d) => d.imei === imei)) return { devices, error: `IMEI ${imei} already exists.` };
  return { devices: [...devices, { imei, model: device.model.trim() || 'Unknown', assignedTo: null }] };
}

export function assignDevice(devices: Device[], imei: string, startNo: number): { devices: Device[]; error?: string } {
  const device = devices.find((d) => d.imei === imei);
  if (!device) return { devices, error: 'Device not found.' };
  if (device.assignedTo != null && device.assignedTo !== startNo) return { devices, error: 'Device is already assigned to another participant.' };
  if (devices.some((d) => d.assignedTo === startNo && d.imei !== imei)) return { devices, error: 'Participant already has an active device.' };
  return { devices: devices.map((d) => (d.imei === imei ? { ...d, assignedTo: startNo } : d)) };
}

export function unassignDevice(devices: Device[], imei: string): Device[] {
  return devices.map((d) => (d.imei === imei ? { ...d, assignedTo: null } : d));
}

// Import participant rows against an existing roster; returns how many were actually added.
export function importParticipants(roster: RosterEntry[], rows: RosterEntry[]): { roster: RosterEntry[]; added: number; rejected: number } {
  let next = roster, added = 0;
  for (const row of rows) {
    const result = addParticipant(next, row);
    if (result.error) continue;
    next = result.roster; added++;
  }
  return { roster: next, added, rejected: rows.length - added };
}
