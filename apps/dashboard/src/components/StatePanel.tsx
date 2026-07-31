import { IconInbox, IconWarning } from './icons';

export type ViewState = 'normal' | 'loading' | 'empty' | 'error' | 'paused';

type Props = { state: Exclude<ViewState, 'normal'>; message?: string };

// Placeholder terpusat untuk state non-normal (loading/empty/error/paused).
export function StatePanel({ state, message }: Props) {
  if (state === 'loading') {
    return <div className="state"><div className="spinner" /><h3>Loading simulation…</h3><p>{message ?? 'Preparing trackers and routes.'}</p></div>;
  }
  if (state === 'empty') {
    return <div className="state"><IconInbox /><h3>No trackers yet</h3><p>{message ?? 'Press Play to start the 25-tracker simulation.'}</p></div>;
  }
  if (state === 'error') {
    return <div className="state"><IconWarning /><h3>Something went wrong</h3><p>{message ?? 'The simulation stopped unexpectedly. Try Reset.'}</p></div>;
  }
  // paused
  return <div className="state"><h3>Paused</h3><p>{message ?? 'The simulation is paused. Press Play to continue.'}</p></div>;
}
