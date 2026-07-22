import { IconPlay, IconPause, IconReset } from './icons';

export type SimStatus = 'running' | 'paused' | 'finished';
const SPEEDS = [1, 2, 5, 10] as const;
export type Speed = (typeof SPEEDS)[number];

type Props = {
  status: SimStatus;
  speed: Speed;
  onPlayPause: () => void;
  onSpeed: (s: Speed) => void;
  onReset: () => void;
};

// Task 2: kontrol tampil & interaktif secara visual; dihubungkan ke engine di Task 8.
export function SimulationControls({ status, speed, onPlayPause, onSpeed, onReset }: Props) {
  const running = status === 'running';
  const statusLabel = { running: 'Running', paused: 'Paused', finished: 'Finished' }[status];
  return (
    <div className="controls">
      <div className="controls__group">
        <button
          className="btn btn--primary"
          onClick={onPlayPause}
          disabled={status === 'finished'}
          aria-label={running ? 'Pause simulasi' : 'Play simulasi'}
        >
          {running ? <IconPause /> : <IconPlay />}
          {running ? 'Pause' : 'Play'}
        </button>
        <button className="btn btn--icon" onClick={onReset} aria-label="Reset simulasi">
          <IconReset />
        </button>
      </div>

      <div className="controls__group">
        <span className="controls__label">Kecepatan</span>
        <div className="speed" role="group" aria-label="Kecepatan simulasi">
          {SPEEDS.map((s) => (
            <button key={s} aria-pressed={speed === s} onClick={() => onSpeed(s)}>{s}×</button>
          ))}
        </div>
      </div>

      <span className="header__spacer" />
      <span className={`status-tag status-tag--${status}`}>{statusLabel}</span>
    </div>
  );
}
