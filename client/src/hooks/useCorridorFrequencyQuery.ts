import { useCallback, useMemo, useState } from 'react';
import { request } from 'graphql-request';

const GTFS_API_URL = (() => {
  const endpoint = import.meta.env.VITE_GTFS_API_URL;
  try {
    new URL(endpoint);
    return endpoint;
  } catch (_) {
    return `${window.location.origin}${endpoint}`;
  }
})();

export interface CorridorStop {
  gtfsId: string;
  name: string | null;
  lat: number;
  lon: number;
}

export interface CorridorRoute {
  gtfsId: string;
  shortName: string | null;
  longName: string | null;
}

export interface CorridorSegment {
  fromStop: CorridorStop;
  toStop: CorridorStop;
  numberOfTrips: number;
  routes: CorridorRoute[];
  shape: Array<{ lat: number; lon: number }> | null;
}

export interface CorridorFrequencyResult {
  corridorFrequency: CorridorSegment[];
}

export interface CorridorFrequencyVariables {
  date: string;
  fromTime?: number;
  toTime?: number;
  agencies?: string[];
  feeds?: string[];
  routes?: string[];
}

const corridorFrequencyQuery = `
  query corridorFrequency(
    $date: String!
    $fromTime: Int
    $toTime: Int
    $agencies: [String!]
    $feeds: [String!]
    $routes: [String!]
  ) {
    corridorFrequency(
      date: $date
      fromTime: $fromTime
      toTime: $toTime
      agencies: $agencies
      feeds: $feeds
      routes: $routes
    ) {
      fromStop {
        gtfsId
        name
        lat
        lon
      }
      toStop {
        gtfsId
        name
        lat
        lon
      }
      numberOfTrips
      routes {
        gtfsId
        shortName
        longName
      }
      shape {
        lat
        lon
      }
    }
  }
`;

async function fetchCorridorFrequency(variables: CorridorFrequencyVariables): Promise<CorridorFrequencyResult> {
  const prunedVariables: Record<string, unknown> = { date: variables.date };
  if (variables.fromTime !== undefined) prunedVariables.fromTime = variables.fromTime;
  if (variables.toTime !== undefined) prunedVariables.toTime = variables.toTime;
  if (variables.agencies && variables.agencies.length > 0) prunedVariables.agencies = variables.agencies;
  if (variables.feeds && variables.feeds.length > 0) prunedVariables.feeds = variables.feeds;
  if (variables.routes && variables.routes.length > 0) prunedVariables.routes = variables.routes;

  return request(GTFS_API_URL, corridorFrequencyQuery, prunedVariables);
}

export function useCorridorFrequencyQuery() {
  const [data, setData] = useState<CorridorFrequencyResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const fetch = useCallback(async (variables: CorridorFrequencyVariables) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchCorridorFrequency(variables);
      setData(result);
      return result;
    } catch (e) {
      console.error('Error fetching corridor frequency:', e);
      setError(e);
      setData(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  return { data, loading, error, fetch, clear };
}

export function useCorridorFrequencyStats(data: CorridorFrequencyResult | null) {
  return useMemo(() => {
    if (!data?.corridorFrequency || data.corridorFrequency.length === 0) {
      return { minTrips: 0, maxTrips: 0, segmentCount: 0 };
    }

    let min = Infinity;
    let max = 0;
    data.corridorFrequency.forEach((segment) => {
      const tripCount = segment.numberOfTrips;
      if (tripCount < min) min = tripCount;
      if (tripCount > max) max = tripCount;
    });

    return {
      minTrips: min === Infinity ? 0 : min,
      maxTrips: max,
      segmentCount: data.corridorFrequency.length,
    };
  }, [data]);
}
