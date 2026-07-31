import type { SimulationFrame, TrackerFilter } from '../domain/types';

export type DashboardState = {
  frame: SimulationFrame;
  selectedBib: string | null;
  filter: TrackerFilter;
  error: string | null;
};

export const EMPTY_FRAME: SimulationFrame = {
  status: 'stopped', speed: 1, virtualTimeMs: 0, trackers: [], alerts: [],
};

export const initialState: DashboardState = {
  frame: EMPTY_FRAME,
  selectedBib: null,
  filter: { query: '', categoryId: 'all', status: 'all' },
  error: null,
};

export type DashboardAction =
  | { type: 'FRAME'; frame: SimulationFrame }
  | { type: 'SELECT'; bib: string | null }
  | { type: 'SET_FILTER'; filter: Partial<TrackerFilter> }
  | { type: 'ERROR'; message: string | null }
  | { type: 'RESET_VIEW' };

export function dashboardReducer(state: DashboardState, action: DashboardAction): DashboardState {
  switch (action.type) {
    case 'FRAME':
      return { ...state, frame: action.frame, error: null };
    case 'SELECT':
      return { ...state, selectedBib: action.bib };
    case 'SET_FILTER':
      return { ...state, filter: { ...state.filter, ...action.filter } };
    case 'ERROR':
      return { ...state, error: action.message };
    case 'RESET_VIEW':
      return { ...state, selectedBib: null, filter: initialState.filter };
    default:
      return state;
  }
}
