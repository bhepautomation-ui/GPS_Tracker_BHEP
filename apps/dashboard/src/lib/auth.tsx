import { createContext, useContext, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';

type AppUser = { id: string; full_name: string | null; role: string };
type AuthState = { session: Session | null; appUser: AppUser | null; loading: boolean };

const AuthContext = createContext<AuthState>({ session: null, appUser: null, loading: false });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ session: null, appUser: null, loading: supabase !== null });

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    let cancelled = false;
    const loadAppUser = async (session: Session | null) => {
      if (!session) {
        if (!cancelled) setState({ session: null, appUser: null, loading: false });
        return;
      }
      // Mark authenticated immediately so route guards don't bounce to /login while
      // the app_user profile fetch below is still in flight.
      if (!cancelled) setState((prev) => ({ session, appUser: prev.session?.user.id === session.user.id ? prev.appUser : null, loading: false }));
      const { data } = await client
        .from('app_user')
        .select('id, full_name, role')
        .eq('id', session.user.id)
        .single();
      if (!cancelled) setState({ session, appUser: data ?? null, loading: false });
    };

    client.auth.getSession().then(({ data }) => loadAppUser(data.session));
    const { data: subscription } = client.auth.onAuthStateChange((_event, session) => loadAppUser(session));

    return () => {
      cancelled = true;
      subscription.subscription.unsubscribe();
    };
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export async function signOut() {
  await supabase?.auth.signOut();
}
