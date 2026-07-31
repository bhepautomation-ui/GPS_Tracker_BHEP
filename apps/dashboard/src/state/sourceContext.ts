import { createContext, useContext } from 'react';
import type { TrackerDataSource } from '../data/TrackerDataSource';

// The one shared data source (see App). Lets non-dashboard surfaces (public map)
// read the same simulation engine without going through DashboardProvider.
export const SourceContext = createContext<TrackerDataSource | null>(null);
export const useSharedSource = () => useContext(SourceContext);
