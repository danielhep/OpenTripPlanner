import { Source, Layer, Popup, useMap } from 'react-map-gl/maplibre';
import { useEffect, useMemo, useState } from 'react';
import type { LngLat } from 'react-map-gl/maplibre';
import type { MapLayerMouseEvent } from 'maplibre-gl';
import { CorridorFrequencyResult, CorridorRoute } from '../../hooks/useCorridorFrequencyQuery';
import {
  getFrequencyBinColor,
  getFrequencyBinIndex,
  getFrequencyBinLabel,
  normalizeThresholds,
} from './corridorFrequencyStyle';

interface CorridorFrequencyLinesProps {
  data: CorridorFrequencyResult | null;
  thresholds: number[];
}

interface CorridorFeature {
  id: string;
  fromStopName: string;
  toStopName: string;
  fromStopId: string;
  toStopId: string;
  numberOfTrips: number;
  frequencyBinLabel: string;
  routes: CorridorRoute[];
  coordinates: [number, number][];
  color: string;
}

interface CorridorPopupInfo {
  coordinates: LngLat;
  fromStopName: string;
  toStopName: string;
  fromStopId: string;
  toStopId: string;
  numberOfTrips: number;
  frequencyBinLabel: string;
  routes: CorridorRoute[];
}

function parseRoutes(value: unknown): CorridorRoute[] {
  if (Array.isArray(value)) {
    return value as CorridorRoute[];
  }

  if (typeof value !== 'string') {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as CorridorRoute[]) : [];
  } catch {
    return [];
  }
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
        frequencyBinLabel: segment.frequencyBinLabel,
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

export function CorridorFrequencyLines({ data, thresholds }: CorridorFrequencyLinesProps) {
  const [popupInfo, setPopupInfo] = useState<CorridorPopupInfo | null>(null);
  const { current: mapRef } = useMap();

  const { segments, geojson } = useMemo(() => {
    if (!data?.corridorFrequency) {
      return { segments: [], geojson: null };
    }

    const normalizedThresholds = normalizeThresholds(thresholds);
    const binCount = normalizedThresholds.length + 1;
    const corridorSegments: CorridorFeature[] = [];

    data.corridorFrequency.forEach((segment, index) => {
      const tripCount = segment.numberOfTrips;
      const binIndex = getFrequencyBinIndex(tripCount, normalizedThresholds);

      const coordinates: [number, number][] = segment.shape?.map((coord) => [coord.lon, coord.lat]) || [];

      if (segment.fromStop && segment.toStop) {
        corridorSegments.push({
          id: `corridor-${index}`,
          fromStopName: segment.fromStop.name || segment.fromStop.gtfsId,
          toStopName: segment.toStop.name || segment.toStop.gtfsId,
          fromStopId: segment.fromStop.gtfsId,
          toStopId: segment.toStop.gtfsId,
          numberOfTrips: tripCount,
          frequencyBinLabel: getFrequencyBinLabel(binIndex, normalizedThresholds),
          routes: segment.routes,
          coordinates,
          color: getFrequencyBinColor(binIndex, binCount),
        });
      }
    });

    const gjson = generateGeoJSON(corridorSegments);

    return {
      segments: corridorSegments,
      geojson: gjson,
    };
  }, [data, thresholds]);

  useEffect(() => {
    const map = mapRef?.getMap();
    const interactiveLayerId = 'corridor-interactive-layer';

    if (!map || !geojson || segments.length === 0) {
      return;
    }

    const onClick = (event: MapLayerMouseEvent) => {
      event.originalEvent.stopPropagation();
      const feature = event.features?.[0];
      const properties = feature?.properties as Record<string, unknown> | undefined;
      if (!properties) {
        return;
      }

      setPopupInfo({
        coordinates: event.lngLat,
        fromStopName: String(properties.fromStopName || ''),
        toStopName: String(properties.toStopName || ''),
        fromStopId: String(properties.fromStopId || ''),
        toStopId: String(properties.toStopId || ''),
        numberOfTrips: Number(properties.numberOfTrips || 0),
        frequencyBinLabel: String(properties.frequencyBinLabel || ''),
        routes: parseRoutes(properties.routes),
      });
    };

    const onMouseEnter = () => {
      map.getCanvas().style.cursor = 'pointer';
    };

    const onMouseLeave = () => {
      map.getCanvas().style.cursor = '';
    };

    let listenersBound = false;

    const bindEvents = () => {
      if (listenersBound || !map.getLayer(interactiveLayerId)) {
        return;
      }
      map.on('click', interactiveLayerId, onClick);
      map.on('mouseenter', interactiveLayerId, onMouseEnter);
      map.on('mouseleave', interactiveLayerId, onMouseLeave);
      listenersBound = true;
    };

    const unbindEvents = () => {
      if (!listenersBound) {
        return;
      }
      map.off('click', interactiveLayerId, onClick);
      map.off('mouseenter', interactiveLayerId, onMouseEnter);
      map.off('mouseleave', interactiveLayerId, onMouseLeave);
      listenersBound = false;
    };

    const rebindEvents = () => {
      unbindEvents();
      bindEvents();
    };

    bindEvents();
    map.on('styledata', rebindEvents);

    return () => {
      unbindEvents();
      map.off('styledata', rebindEvents);
    };
  }, [mapRef, geojson, segments.length]);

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
              {popupInfo.fromStopName} → {popupInfo.toStopName}
            </h5>
            <div className="corridor-popup-detail">
              <strong>Start stop:</strong> {popupInfo.fromStopName} ({popupInfo.fromStopId})
            </div>
            <div className="corridor-popup-detail">
              <strong>End stop:</strong> {popupInfo.toStopName} ({popupInfo.toStopId})
            </div>
            <div className="corridor-popup-detail">
              <strong>Trips:</strong> {popupInfo.numberOfTrips}
            </div>
            <div className="corridor-popup-detail">
              <strong>Range:</strong> {popupInfo.frequencyBinLabel}
            </div>
            <div className="corridor-popup-routes">
              <strong>Routes:</strong>
              <ul className="corridor-routes-list">
                {popupInfo.routes.length === 0 && <li>No routes available</li>}
                {popupInfo.routes.map((route, i) => (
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
