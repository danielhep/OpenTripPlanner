import { CorridorFrequencyResult } from '../../hooks/useCorridorFrequencyQuery';
import {
  getFrequencyBinColor,
  getFrequencyBinIndex,
  getFrequencyBinLabel,
  normalizeThresholds,
} from './corridorFrequencyStyle';

interface CorridorFrequencyLegendProps {
  data: CorridorFrequencyResult | null;
  thresholds: number[];
}

export function CorridorFrequencyLegend({ data, thresholds }: CorridorFrequencyLegendProps) {
  const normalizedThresholds = normalizeThresholds(thresholds);
  const binCount = normalizedThresholds.length + 1;

  if (!data || data.corridorFrequency.length === 0) {
    return null;
  }

  const counts = Array.from({ length: binCount }, () => 0);
  data.corridorFrequency.forEach((segment) => {
    const binIndex = getFrequencyBinIndex(segment.numberOfTrips, normalizedThresholds);
    counts[binIndex] += 1;
  });

  return (
    <div className="corridor-legend">
      <div className="corridor-legend-title">Corridor Frequency</div>
      <div className="corridor-legend-subtitle">{data.corridorFrequency.length} segments</div>
      <div className="corridor-legend-list">
        {counts.map((count, index) => (
          <div className="corridor-legend-item" key={`corridor-legend-item-${index}`}>
            <span
              className="corridor-legend-swatch"
              style={{ backgroundColor: getFrequencyBinColor(index, binCount) }}
            />
            <span className="corridor-legend-label">{getFrequencyBinLabel(index, normalizedThresholds)}</span>
            <span className="corridor-legend-count">{count}</span>
          </div>
        ))}
      </div>
      <div className="corridor-legend-footer">
        <div className="corridor-legend-unit">trips in selected time window</div>
        {normalizedThresholds.length > 0 && (
          <div className="corridor-legend-thresholds">Thresholds: {normalizedThresholds.join(', ')}</div>
        )}
      </div>
    </div>
  );
}
