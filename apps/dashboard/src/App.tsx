import { useEffect, useRef } from 'react';
import { PublicTrackingPage } from './components/PublicTrackingPage';
import { ParticipantFrame } from './components/ParticipantFrame';
import { OrganizerWorkspace } from './components/OrganizerWorkspace';
import { LandingPage } from './components/LandingPage';
import { AccessPage } from './components/AccessPage';
import { SiteNav } from './components/SiteNav';
import { RaceControl } from './components/RaceControl';
import { TrackersPage } from './components/TrackersPage';
import { StatePanel } from './components/StatePanel';
import { useRoutePath, useLinkInterceptor, navigate } from './router';
import { createDefaultSource } from './data/defaultSource';
import { SourceContext } from './state/sourceContext';
import { AuthProvider, useAuth } from './lib/auth';
import type { TrackerDataSource } from './data/TrackerDataSource';

export default function App() {
  useLinkInterceptor();
  const path = useRoutePath();
  // One shared data source for the whole session — survives view switches so the
  // simulation keeps its virtual time and running state across surfaces.
  const sourceRef = useRef<TrackerDataSource>();
  if (!sourceRef.current) sourceRef.current = createDefaultSource();

  return (
    <AuthProvider>
      <SourceContext.Provider value={sourceRef.current}>
        <Route path={path} source={sourceRef.current} />
      </SourceContext.Provider>
    </AuthProvider>
  );
}

function Route({ path, source }: { path: string; source: TrackerDataSource }) {
  if (path.startsWith('/login')) return <AccessPage mode="login" />;
  if (path.startsWith('/signup')) return <AccessPage mode="signup" />;
  if (path.startsWith('/workspace') || path.startsWith('/organizer')) return <OrganizerWorkspace />;
  if (path.startsWith('/dashboard')) return <StaffOnly><RaceControl source={source} /></StaffOnly>;
  if (path.startsWith('/events/')) return <PublicTrackingPage eventSlug={path.split('/')[2] ?? ''} />;
  return (
    <div className="shell">
      <SiteNav />
      <div className="shell__body">
        <Surface path={path} />
      </div>
    </div>
  );
}

function Surface({ path }: { path: string }) {
  if (path.startsWith('/events')) return <PublicTrackingPage directory />;
  if (path.startsWith('/public')) return <PublicTrackingPage />;
  if (path.startsWith('/trackers')) return <TrackersPage />;
  // Not linked from the desktop nav: participants use the mobile app and sign in there.
  // The route stays reachable so the demo can show an emergency reaching Race Control.
  if (path.startsWith('/participant')) return <ParticipantFrame />;
  if (!path.startsWith('/dashboard')) return <LandingPage />;
  return <LandingPage />;
}

function StaffOnly({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();

  useEffect(() => {
    if (!loading && !session) navigate('/login');
  }, [loading, session]);

  if (loading || !session) return <StatePanel state="loading" message="Checking your session…" />;
  return <>{children}</>;
}
