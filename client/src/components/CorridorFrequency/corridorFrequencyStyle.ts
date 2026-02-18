const MIN_HUE = 210;
const MAX_HUE = 10;
const SATURATION = 78;
const LIGHTNESS = 47;

export function normalizeThresholds(thresholds: number[]): number[] {
  return [...new Set(thresholds.filter((value) => Number.isFinite(value) && value >= 0))].sort((a, b) => a - b);
}

export function getFrequencyBinIndex(numberOfTrips: number, thresholds: number[]): number {
  for (let i = 0; i < thresholds.length; i++) {
    if (numberOfTrips < thresholds[i]) {
      return i;
    }
  }
  return thresholds.length;
}

export function getFrequencyBinColor(binIndex: number, binCount: number): string {
  if (binCount <= 1) {
    return `hsl(${MIN_HUE}, ${SATURATION}%, ${LIGHTNESS}%)`;
  }
  const ratio = Math.min(Math.max(binIndex, 0), binCount - 1) / (binCount - 1);
  const hue = Math.round(MIN_HUE + (MAX_HUE - MIN_HUE) * ratio);
  return `hsl(${hue}, ${SATURATION}%, ${LIGHTNESS}%)`;
}

export function getFrequencyBinLabel(binIndex: number, thresholds: number[]): string {
  if (thresholds.length === 0) {
    return 'All frequencies';
  }
  if (binIndex === 0) {
    return `< ${thresholds[0]}`;
  }
  if (binIndex === thresholds.length) {
    return `>= ${thresholds[thresholds.length - 1]}`;
  }
  return `${thresholds[binIndex - 1]} - ${thresholds[binIndex] - 1}`;
}
