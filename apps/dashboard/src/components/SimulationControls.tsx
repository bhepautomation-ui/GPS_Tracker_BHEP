import { IconPlay, IconPause, IconReset, IconSiren, IconRoute } from './icons';
import { useDashboard } from '../state/dashboardContext';
import type { SimulationSpeed } from '../domain/types';

const SPEEDS: SimulationSpeed[] = [1, 2, 5, 10];

export function SimulationControls() {
  const { status, speed, selectedBib, actions } = useDashboard();
  const running = status === 'running';
  const statusLabel = { stopped: 'Idle', running: 'Running', paused: 'Paused', finished: 'Finished' }[status];
  const statusMod = status === 'running' ? 'running' : status === 'paused' ? 'paused' : 'finished';

  return (
    <div className="controls">
      <div className="controls__group">
        <button
          className="btn btn--primary"
          onClick={() => (running ? actions.pause() : actions.play())}
          disabled={status === 'finished'}
          aria-label={running ? 'Pause simulasi' : 'Play simulasi'}
        >
          {running ? <IconPause /> : <IconPlay />}
          {running ? 'Pause' : 'Play'}
        </button>
        <button className="btn btn--icon" onClick={actions.reset} aria-label="Reset simulasi">
          <IconReset />
        </button>
      </div>

      <div className="controls__group">
        <span className="controls__label">Kecepatan</span>
        <div className="speed" role="group" aria-label="Kecepatan simulasi">
          {SPEEDS.map((s) => (
            <button key={s} aria-pressed={speed === s} onClick={() => actions.setSpeed(s)}>{s}×</button>
          ))}
        </div>
      </div>

      <span className="header__sep" />
      <div className="controls__group">
        <span className="controls__label">Insiden</span>
        <button
          className="btn btn--danger"
          disabled={!selectedBib}
          onClick={() => selectedBib && actions.triggerIncident('off_route', selectedBib)}
          title={selectedBib ? undefined : 'Pilih tracker dulu'}
        >
          <IconRoute /> Off-route
        </button>
        <button
          className="btn btn--danger"
          disabled={!selectedBib}
          onClick={() => selectedBib && actions.triggerIncident('emergency', selectedBib)}
          title={selectedBib ? undefined : 'Pilih tracker dulu'}
        >
          <IconSiren /> Emergency
        </button>
      </div>

      <span className="header__spacer" />
      <span className={`status-tag status-tag--${statusMod}`}>{statusLabel}</span>
    </div>
  );
}
