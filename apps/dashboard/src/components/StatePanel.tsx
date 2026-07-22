import { IconInbox, IconWarning } from './icons';

export type ViewState = 'normal' | 'loading' | 'empty' | 'error' | 'paused';

type Props = { state: Exclude<ViewState, 'normal'>; message?: string };

// Placeholder terpusat untuk state non-normal (loading/empty/error/paused).
export function StatePanel({ state, message }: Props) {
  if (state === 'loading') {
    return <div className="state"><div className="spinner" /><h3>Memuat simulasi…</h3><p>{message ?? 'Menyiapkan tracker dan rute.'}</p></div>;
  }
  if (state === 'empty') {
    return <div className="state"><IconInbox /><h3>Belum ada tracker</h3><p>{message ?? 'Tekan Play untuk memulai simulasi 25 tracker.'}</p></div>;
  }
  if (state === 'error') {
    return <div className="state"><IconWarning /><h3>Terjadi kesalahan</h3><p>{message ?? 'Simulasi berhenti tak terduga. Coba Reset.'}</p></div>;
  }
  // paused
  return <div className="state"><h3>Dijeda</h3><p>{message ?? 'Simulasi dijeda. Tekan Play untuk melanjutkan.'}</p></div>;
}
