import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ElevationChart } from './ElevationChart';
import { demoRoute } from '../simulation/defaultScenario';

describe('ElevationChart', () => {
  it('renders an elevation profile with a checkpoint tick per checkpoint', () => {
    const { container, getByRole } = render(<ElevationChart route={demoRoute} />);
    expect(getByRole('img')).toHaveAttribute('aria-label', expect.stringMatching(/elevation/i));
    expect(container.querySelectorAll('path.elevation__line')).toHaveLength(1);
    expect(container.querySelectorAll('line.elevation__cp')).toHaveLength(demoRoute.checkpoints.length);
    expect(container.querySelector('.elevation__marker')).toBeNull();
  });

  it('draws a position marker when markerKm is given', () => {
    const { container } = render(<ElevationChart route={demoRoute} markerKm={120} markerLabel="#6 Team Kestrel" />);
    expect(container.querySelector('line.elevation__marker')).not.toBeNull();
    expect(container.querySelector('circle.elevation__dot')).not.toBeNull();
  });
});
