import type { Route, TrackerSnapshot } from './types';

// Organizer Overview summary, derived from the shared frame + route (demo — no backend).
export type ReadinessFlag = { label: string; ok: boolean; detail: string };
export type OrganizerSummary = {
  participants: number;
  byCategory: { name: string; count: number }[];
  routes: number;
  checkpoints: number;
  devicesAssigned: number;
  devicesTotal: number;
  readiness: ReadinessFlag[];
};

export function organizerSummary(trackers: TrackerSnapshot[], route: Route | null): OrganizerSummary {
  const byCategory = Array.from(
    trackers.reduce((map, t) => map.set(t.categoryName, (map.get(t.categoryName) ?? 0) + 1), new Map<string, number>()),
    ([name, count]) => ({ name, count }),
  );
  const devicesAssigned = trackers.filter((t) => Boolean(t.deviceModel)).length;
  const devicesTotal = trackers.length;
  const routePublished = Boolean(route && route.points.length >= 2);

  const readiness: ReadinessFlag[] = [
    { label: 'Route published', ok: routePublished,
      detail: routePublished ? `${route!.checkpoints.length} checkpoints` : 'No active route version' },
    { label: 'Devices assigned', ok: devicesAssigned === devicesTotal && devicesTotal > 0,
      detail: `${devicesAssigned}/${devicesTotal} participants` },
    { label: 'Participants registered', ok: devicesTotal > 0,
      detail: `${devicesTotal} participants` },
  ];

  return {
    participants: trackers.length,
    byCategory,
    routes: route ? 1 : 0,
    checkpoints: route?.checkpoints.length ?? 0,
    devicesAssigned,
    devicesTotal,
    readiness,
  };
}
