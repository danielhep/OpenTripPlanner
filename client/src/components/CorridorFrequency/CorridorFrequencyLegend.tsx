import { useCorridorFrequencyStats } from '../../hooks/useCorridorFrequencyQuery';
import { CorridorFrequencyResult } from '../../hooks/useCorridorFrequencyQuery';

interface CorridorFrequencyLegendProps {
  data: CorridorFrequencyResult | null;
}

function getFrequencyColorAt(value: number): string {
  const r = Math.round(231 + (52 - 231) * value);
  const g = Math.round(76 + (152 - 76) * (1 - value));
  const b = Math.round(60 + (219 - 60) * (1 - value));
  return `rgb(${r}, ${g}, ${b})`;
}

export function CorridorFrequencyLegend({ data }: CorridorFrequencyLegendProps) {
  const { minTrips, maxTrips, segmentCount } = useCorridorFrequencyStats(data);

  if (!data || segmentCount === 0) {
    return null;
  }

  const gradientSteps = 10;
  const gradientColors: string[] = [];
  for (let i = 0; i <= gradientSteps; i++) {
    gradientColors.push(getFrequencyColorAt(i / gradientSteps));
  }

  return (
    <div className="corridor-legend">
      <div className="corridor-legend-title">Corridor Frequency</div>
      <div className="corridor-legend-subtitle">{segmentCount} segments</div>
      <div className="corridor-legend-gradient-container">
        <div
          className="corridor-legend-gradient"
          style={{
            background: `linear-gradient(to right, ${gradientColors.join(', ')})`,
          }}
        />
        <div className="corridor-legend-labels">
          <span className="corridor-legend-label">{minTrips}</span>
          <span className="corridor-legend-label">{maxTrips}</span>
        </div>
        <div className="corridor-legend-unit">trips</div>
      </div>
    </div>
  );
}
