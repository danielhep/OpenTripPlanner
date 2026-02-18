import { FormEvent, useState } from 'react';
import { CorridorFrequencyVariables, useCorridorFrequencyQuery } from '../../hooks/useCorridorFrequencyQuery';

function getTodayDate(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

function timeToSeconds(timeStr: string): number | undefined {
  if (!timeStr) return undefined;
  const [hours, minutes] = timeStr.split(':').map(Number);
  if (isNaN(hours) || isNaN(minutes)) return undefined;
  return hours * 3600 + minutes * 60;
}

interface CorridorFrequencyPanelProps {
  onDataLoaded: (data: ReturnType<typeof useCorridorFrequencyQuery>['data']) => void;
}

export function CorridorFrequencyPanel({ onDataLoaded }: CorridorFrequencyPanelProps) {
  const [date, setDate] = useState(getTodayDate());
  const [fromTime, setFromTime] = useState('');
  const [toTime, setToTime] = useState('');
  const [agencies, setAgencies] = useState('');
  const [feeds, setFeeds] = useState('');
  const [routes, setRoutes] = useState('');

  const { loading, error, fetch, clear } = useCorridorFrequencyQuery();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const variables: CorridorFrequencyVariables = {
      date,
      fromTime: timeToSeconds(fromTime),
      toTime: timeToSeconds(toTime),
      agencies: agencies
        ? agencies
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined,
      feeds: feeds
        ? feeds
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined,
      routes: routes
        ? routes
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined,
    };

    const result = await fetch(variables);
    onDataLoaded(result);
  };

  const handleClear = () => {
    clear();
    onDataLoaded(null);
  };

  return (
    <div className="corridor-frequency-panel">
      <div className="panel-header">
        <h4 className="panel-header-title-simple">Corridor Frequency</h4>
      </div>

      <form onSubmit={handleSubmit} className="corridor-form">
        <div className="corridor-form-row">
          <label className="corridor-label">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="corridor-input"
            required
          />
        </div>

        <div className="corridor-form-row corridor-time-row">
          <div className="corridor-time-field">
            <label className="corridor-label">From</label>
            <input
              type="time"
              value={fromTime}
              onChange={(e) => setFromTime(e.target.value)}
              className="corridor-input corridor-input-time"
            />
          </div>
          <div className="corridor-time-field">
            <label className="corridor-label">To</label>
            <input
              type="time"
              value={toTime}
              onChange={(e) => setToTime(e.target.value)}
              className="corridor-input corridor-input-time"
            />
          </div>
        </div>

        <div className="corridor-form-row">
          <label className="corridor-label">Agencies</label>
          <input
            type="text"
            value={agencies}
            onChange={(e) => setAgencies(e.target.value)}
            placeholder="Comma-separated IDs"
            className="corridor-input corridor-input-wide"
          />
        </div>

        <div className="corridor-form-row">
          <label className="corridor-label">Feeds</label>
          <input
            type="text"
            value={feeds}
            onChange={(e) => setFeeds(e.target.value)}
            placeholder="Comma-separated IDs"
            className="corridor-input corridor-input-wide"
          />
        </div>

        <div className="corridor-form-row">
          <label className="corridor-label">Routes</label>
          <input
            type="text"
            value={routes}
            onChange={(e) => setRoutes(e.target.value)}
            placeholder="Comma-separated IDs"
            className="corridor-input corridor-input-wide"
          />
        </div>

        <div className="corridor-buttons">
          <button type="submit" disabled={loading || !date} className="corridor-btn corridor-btn-primary">
            {loading ? 'Loading...' : 'Load Corridors'}
          </button>
          <button type="button" onClick={handleClear} className="corridor-btn corridor-btn-secondary">
            Clear
          </button>
        </div>
      </form>

      {error !== null && (
        <div className="corridor-error">
          <p>Error loading corridor data</p>
          <pre className="corridor-error-details">{String(error)}</pre>
        </div>
      )}
    </div>
  );
}
