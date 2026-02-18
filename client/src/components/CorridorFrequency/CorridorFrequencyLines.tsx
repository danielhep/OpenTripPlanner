import { Source, Layer, Popup } from 'react-map-gl/maplibre';
import { useMemo, useState } from 'react';
import type { LngLat } from 'react-map-gl/maplibre';
import { CorridorFrequencyResult, CorridorRoute } from '../../hooks/useCorridorFrequencyQuery';

interface CorridorFrequencyLinesProps {
  data: CorridorFrequencyResult | null;
}

interface CorridorFeature {
  id: string;
  fromStopName: string;
  toStopName: string;
  fromStopId: string;
  toStopId: string;
  numberOfTrips: number;
  routes: CorridorRoute[];
  coordinates: [number, number][];
  color: string;
}

function getFrequencyColor(normalizedValue: number): string {
  const r = Math.round(231 + (52 - 231) * normalizedValue);
  const g = Math.round(76 + (152 - 76) * (1 - normalizedValue));
  const b = Math.round(60 + (219 - 60) * (1 - normalizedValue));
  return `rgb(${r}, ${g}, ${b})`;
}

function generateGeoJSON(segments: CorridorFeature[]) {
  return {
    type: 'FeatureCollection' as const,
    features: segments.map((segment) => ({
      type: 'Feature' as const,
      properties: {
        id: segment.id,
        fromStopName: segment.fromStopName,
        toStopName: segment.toStopName,
        fromStopId: segment.fromStopId,
        toStopId: segment.toStopId,
        numberOfTrips: segment.numberOfTrips,
        routes: JSON.stringify(segment.routes),
        color: segment.color,
      },
      geometry: {
        type: 'LineString' as const,
        coordinates: segment.coordinates,
      },
    })),
  };
}

export function CorridorFrequencyLines({ data }: CorridorFrequencyLinesProps) {
  const [popupInfo, setPopupInfo] = useState<{
    coordinates: LngLat;
    properties: Record<string, unknown>;
  } | null>(null);

  const { segments, geojson } = useMemo(() => {
    if (!data?.corridorFrequency) {
      return { segments: [], geojson: null };
    }

    const corridorSegments: CorridorFeature[] = [];
    let min = Infinity;
    let max = 0;

    data.corridorFrequency.forEach((segment, index) => {
      const tripCount = segment.numberOfTrips;
      if (tripCount < min) min = tripCount;
      if (tripCount > max) max = tripCount;

      const coordinates: [number, number][] = segment.shape?.map((coord) => [coord.lon, coord.lat]) || [];

      if (segment.fromStop && segment.toStop) {
        corridorSegments.push({
          id: `corridor-${index}`,
          fromStopName: segment.fromStop.name || segment.fromStop.gtfsId,
          toStopName: segment.toStop.name || segment.toStop.gtfsId,
          fromStopId: segment.fromStop.gtfsId,
          toStopId: segment.toStop.gtfsId,
          numberOfTrips: tripCount,
          routes: segment.routes,
          coordinates,
          color: '#ccc',
        });
      }
    });

    const range = max - min || 1;
    corridorSegments.forEach((seg) => {
      const normalized = (seg.numberOfTrips - min) / range;
      seg.color = getFrequencyColor(normalized);
    });

    const gjson = generateGeoJSON(corridorSegments);

    return {
      segments: corridorSegments,
      geojson: gjson,
    };
  }, [data]);

  if (!geojson || segments.length === 0) {
    return null;
  }

  return (
    <>
      <Source id="corridor-segments" type="geojson" data={geojson}>
        <Layer
          id="corridor-lines-bg"
          type="line"
          paint={{
            'line-color': '#333',
            'line-width': 5,
            'line-blur': 1,
          }}
          layout={{
            'line-join': 'round',
            'line-cap': 'round',
          }}
        />
        <Layer
          id="corridor-lines"
          type="line"
          paint={{
            'line-color': ['get', 'color'],
            'line-width': 3,
          }}
          layout={{
            'line-join': 'round',
            'line-cap': 'round',
          }}
        />
      </Source>

      <Source id="corridor-interactive" type="geojson" data={geojson} generateId={true}>
        <Layer
          id="corridor-interactive-layer"
          type="line"
          paint={{
            'line-color': 'transparent',
            'line-width': 10,
          }}
          layout={{
            'line-join': 'round',
            'line-cap': 'round',
          }}
        />
      </Source>

      {popupInfo && (
        <Popup
          longitude={popupInfo.coordinates.lng}
          latitude={popupInfo.coordinates.lat}
          onClose={() => setPopupInfo(null)}
          closeButton={true}
          closeOnClick={false}
          className="corridor-popup"
        >
          <div className="corridor-popup-content">
            <h5 className="corridor-popup-title">
              {popupInfo.properties.fromStopName as string} → {popupInfo.properties.toStopName as string}
            </h5>
            <div className="corridor-popup-detail">
              <strong>Trips:</strong> {popupInfo.properties.numberOfTrips as number}
            </div>
            <div className="corridor-popup-routes">
              <strong>Routes:</strong>
              <ul className="corridor-routes-list">
                {(JSON.parse(popupInfo.properties.routes as string) as CorridorRoute[]).map((route, i) => (
                  <li key={i}>
                    {route.shortName ? `${route.shortName} - ` : ''}
                    {route.longName || route.gtfsId}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Popup>
      )}
    </>
  );
}
