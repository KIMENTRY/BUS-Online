import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import L, { Map as LeafletMap } from 'leaflet';
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

import { BusMarker, BusRoute, BusStopMarker, RouteLabelMarker } from '../types/bus';
import { MapRegion } from '../types/place';

const busIcon = L.icon({
  iconUrl: require('../assets/busIcon.png'),
  iconSize: [28, 24],
  iconAnchor: [14, 12],
  tooltipAnchor: [0, -14],
});

export const JINJU_CENTER_REGION = {
  latitude: 35.18,
  longitude: 128.1076,
  latitudeDelta: 0.15,
  longitudeDelta: 0.15,
};

export type AppMapViewHandle = {
  animateToRegion: (region: MapRegion, durationMs?: number) => void;
  resetNorth: () => void;
};

type AppMapViewProps = {
  showsUserLocation?: boolean;
  buses?: BusMarker[];
  routes?: BusRoute[];
  routeStops?: BusStopMarker[];
  routeLabels?: RouteLabelMarker[];
  onRegionChange?: (region: MapRegion) => void;
  onHeadingChange?: (heading: number) => void;
};

function MapController({ mapRef }: { mapRef: React.MutableRefObject<LeafletMap | null> }) {
  const map = useMap();

  useEffect(() => {
    mapRef.current = map;
    return () => {
      mapRef.current = null;
    };
  }, [map, mapRef]);

  return null;
}

function RegionReporter({ onRegionChange }: { onRegionChange?: (region: MapRegion) => void }) {
  const map = useMap();

  useEffect(() => {
    if (!onRegionChange) return;

    const report = () => {
      const center = map.getCenter();
      const bounds = map.getBounds();
      onRegionChange({
        latitude: center.lat,
        longitude: center.lng,
        latitudeDelta: bounds.getNorth() - bounds.getSouth(),
        longitudeDelta: bounds.getEast() - bounds.getWest(),
      });
    };

    report();
    map.on('moveend', report);
    return () => {
      map.off('moveend', report);
    };
  }, [map, onRegionChange]);

  return null;
}

function BusMapMarker({ bus, showInfo, onClick }: { bus: BusMarker; showInfo: boolean; onClick: () => void }) {
  const [isHovered, setIsHovered] = useState(false);
  const shouldShowInfo = isHovered || showInfo;

  return (
    <Marker
      position={[bus.latitude, bus.longitude]}
      icon={busIcon}
      zIndexOffset={1000}
      eventHandlers={{
        mouseover: () => setIsHovered(true),
        mouseout: () => setIsHovered(false),
        click: onClick,
      }}
    >
      {shouldShowInfo && (
        <Tooltip direction="top" offset={[0, -8]} permanent>
          <span
            style={{
              display: 'block',
              minWidth: 96,
              maxWidth: 'min(240px, calc(100vw - 24px))',
              textAlign: 'center',
              overflow: 'hidden',
            }}
          >
            <span style={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {bus.routeNo} | {bus.direction === 'down' ? '하행' : bus.direction === 'up' ? '상행' : '방향 확인 중'}
            </span>
            <span style={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {bus.destination ? `${bus.destination} 방면` : '종점 정보 없음'}
            </span>
          </span>
        </Tooltip>
      )}
    </Marker>
  );
}

const AppMapView = forwardRef<AppMapViewHandle, AppMapViewProps>(
  ({ showsUserLocation = false, buses = [], routes = [], routeStops = [], routeLabels = [], onRegionChange }, ref) => {
    const mapRef = useRef<LeafletMap | null>(null);
    const [activeBusId, setActiveBusId] = useState<string | null>(null);

    useEffect(() => {
      const handleDocumentPointerDown = () => setActiveBusId(null);
      document.addEventListener('pointerdown', handleDocumentPointerDown, true);
      return () => document.removeEventListener('pointerdown', handleDocumentPointerDown, true);
    }, []);

    useImperativeHandle(ref, () => ({
      animateToRegion: (region, durationMs = 500) => {
        mapRef.current?.flyTo(
          [region.latitude, region.longitude],
          mapRef.current.getZoom(),
          { duration: durationMs / 1000 }
        );
      },
      resetNorth: () => {
        mapRef.current?.setView(mapRef.current.getCenter(), mapRef.current.getZoom(), {
          animate: true,
        });
      },
    }));

    return (
      <MapContainer
        center={[JINJU_CENTER_REGION.latitude, JINJU_CENTER_REGION.longitude]}
        zoom={13}
        minZoom={11}
        maxZoom={18}
        zoomControl={false}
        className="bus-map"
        style={{ position: 'absolute', inset: 0, zIndex: 0 }}
      >
        <MapController mapRef={mapRef} />
        <RegionReporter onRegionChange={onRegionChange} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {routes.map((route) => (
          <Polyline
            key={route.id}
            positions={route.coordinates.map(({ latitude, longitude }) => [latitude, longitude])}
            pathOptions={{ color: route.color ?? '#2563eb', weight: 5, opacity: 0.88 }}
          />
        ))}

        {routeStops.map((stop) => (
          <CircleMarker
            key={stop.id}
            center={[stop.latitude, stop.longitude]}
            radius={7}
            pathOptions={{ color: '#111827', weight: 2, fillColor: '#ffffff', fillOpacity: 1 }}
          >
            <Tooltip direction="top" offset={[0, -8]} permanent>
              {stop.routeNo}
            </Tooltip>
          </CircleMarker>
        ))}

        {buses.map((bus) => (
          <BusMapMarker
            key={bus.id}
            bus={bus}
            showInfo={activeBusId === bus.id}
            onClick={() => setActiveBusId((currentId) => (currentId === bus.id ? null : bus.id))}
          />
        ))}

        {routeLabels.map((label) => (
          <CircleMarker
            key={label.id}
            center={[label.latitude, label.longitude]}
            radius={8}
            pathOptions={{ color: '#111827', weight: 2, fillColor: '#ffffff', fillOpacity: 1 }}
          >
            <Tooltip direction="top" offset={[0, -6]} permanent>
              {label.routeNo}
            </Tooltip>
          </CircleMarker>
        ))}

        {showsUserLocation && mapRef.current && null}
      </MapContainer>
    );
  }
);

AppMapView.displayName = 'AppMapView';

export default AppMapView;
