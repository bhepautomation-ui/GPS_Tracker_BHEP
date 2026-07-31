import { IconPlay, IconPause, IconReset, IconSiren, IconRoute } from './icons';
import { useDashboard } from '../state/dashboardContext';
import type { SimulationSpeed } from '../domain/types';

const SPEEDS: SimulationSpeed[] = [1, 2, 5, 10];

export function SimulationControls() {
  const { isSimulation, status, speed, selectedBib, actions } = useDashboard();
  if (!isSimulation) return (
    <div className="controls">
      <span className="controls__label">Race Control</span>
      <span className="pill"><span className="sdot sdot--fresh" /> Live data connected</span>
      <span className="header__spacer" />
      <span className="status-tag status-tag--paused">Realtime</span>
    </div>
  );
  const running = status === 'running';
  const statusLabel = { stopped: 'Idle', running: 'Running', paused: 'Paused', finished: 'Finished' }[status];
  const statusMod = status === 'running' ? 'running' : status === 'paused' ? 'paused' : 'finished';
  const confirmReset = () => {
    if (window.confirm('Reset the simulation to its initial state? All simulated positions and incidents will be restored.')) {
      actions.reset();
    }
  };
  const confirmEmergency = () => {
    if (!selectedBib) return;
    if (window.confirm(`Trigger an emergency for tracker ${selectedBib}?`)) {
      actions.triggerIncident('emergency', selectedBib);
    }
  };

  return (
    <div className="controls">
      <div className="controls__group">
        <button
          className="btn btn--primary"
          onClick={() => (running ? actions.pause() : actions.play())}
          disabled={status === 'finished'}
          aria-label={running ? 'Pause simulation' : 'Play simulation'}
        >
          {running ? <IconPause /> : <IconPlay />}
          {running ? 'Pause' : 'Play'}
        </button>
        <button className="btn btn--icon" onClick={confirmReset} aria-label="Reset simulation">
          <IconReset />
        </button>
      </div>

      <div className="controls__group">
        <span className="controls__label">Speed</span>
        <div className="speed" role="group" aria-label="Simulation speed">
          {SPEEDS.map((s) => (
            <button key={s} aria-pressed={speed === s} onClick={() => actions.setSpeed(s)}>{s}×</button>
          ))}
        </div>
      </div>

      <span className="header__sep" />
      <div className="controls__group">
        <span className="controls__label">Incidents</span>
        <button
          className="btn btn--danger"
          disabled={!selectedBib}
          onClick={() => selectedBib && actions.triggerIncident('off_route', selectedBib)}
          title={selectedBib ? undefined : 'Select a tracker first'}
        >
          <IconRoute /> Off-route
        </button>
        <button
          className="btn btn--danger"
          disabled={!selectedBib}
          onClick={confirmEmergency}
          title={selectedBib ? undefined : 'Select a tracker first'}
        >
          <IconSiren /> Emergency
        </button>
      </div>

      <span className="header__spacer" />
      <span className={`status-tag status-tag--${statusMod}`}>{statusLabel}</span>
    </div>
  );
}
