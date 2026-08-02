import { describe, it, expect } from 'vitest';
import { addParticipant, parseParticipantsCsv, addDevice, assignDevice, unassignDevice, importParticipants } from './roster';
import type { Device, RosterEntry } from './roster';

const roster: RosterEntry[] = [{ startNo: 1, name: 'A', category: 'Solo' }];

describe('roster guards', () => {
  it('blocks duplicate start numbers', () => {
    expect(addParticipant(roster, { startNo: 1, name: 'B', category: 'Solo' }).error).toMatch(/already used/);
    expect(addParticipant(roster, { startNo: 2, name: 'B', category: 'Solo' }).roster).toHaveLength(2);
  });

  it('parses CSV, skips header and bad rows, dedupes', () => {
    const { rows, errors } = parseParticipantsCsv('start #,name,category\n5,Vera,Pairs\nx,bad,Solo\n5,Dup,Solo');
    expect(rows).toEqual([{ startNo: 5, name: 'Vera', category: 'Pairs' }]);
    expect(errors.length).toBe(2);
  });

  it('blocks duplicate IMEI and validates format', () => {
    const devices: Device[] = [{ imei: '860000000000001', model: 'X', assignedTo: null }];
    expect(addDevice(devices, { imei: 'abc', model: 'Y' }).error).toMatch(/14/);
    expect(addDevice(devices, { imei: '860000000000001', model: 'Y' }).error).toMatch(/already exists/);
    expect(addDevice(devices, { imei: '860000000000002', model: 'Y' }).devices).toHaveLength(2);
  });

  it('blocks assigning a taken device or a second device to one participant', () => {
    const devices: Device[] = [
      { imei: '860000000000001', model: 'X', assignedTo: 1 },
      { imei: '860000000000002', model: 'Y', assignedTo: null },
    ];
    expect(assignDevice(devices, '860000000000001', 2).error).toMatch(/already assigned/);
    expect(assignDevice(devices, '860000000000002', 1).error).toMatch(/already has/);
    expect(assignDevice(devices, '860000000000002', 3).devices.find((d) => d.imei === '860000000000002')!.assignedTo).toBe(3);
  });

  it('unassign clears the holder so the device can be reassigned', () => {
    const devices: Device[] = [{ imei: '860000000000001', model: 'X', assignedTo: 1 }];
    const freed = unassignDevice(devices, '860000000000001');
    expect(freed[0].assignedTo).toBeNull();
    expect(assignDevice(freed, '860000000000001', 2).devices[0].assignedTo).toBe(2);
  });

  it('importParticipants reports actual added vs rejected against existing roster', () => {
    const existing: RosterEntry[] = [{ startNo: 1, name: 'A', category: 'Solo' }];
    const res = importParticipants(existing, [
      { startNo: 1, name: 'Clash', category: 'Solo' },   // conflicts with existing → rejected
      { startNo: 2, name: 'New', category: 'Pairs' },
    ]);
    expect(res.added).toBe(1);
    expect(res.rejected).toBe(1);
    expect(res.roster).toHaveLength(2);
  });
});
