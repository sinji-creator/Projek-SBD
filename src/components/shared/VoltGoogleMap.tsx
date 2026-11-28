/// <reference types="google.maps" />
import React, { useEffect } from 'react';
import {
  APILoadingStatus,
  ColorScheme,
  Map as GoogleMap,
  MapCameraChangedEvent,
  MapMouseEvent,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';

interface GeofenceCircleConfig {
  center: google.maps.LatLngLiteral;
  radiusMeters: number;
  strokeColor?: string;
  fillColor?: string;
}

interface VoltGoogleMapProps {
  id?: string;
  center?: google.maps.LatLngLiteral;
  zoom?: number;
  defaultCenter: google.maps.LatLngLiteral;
  defaultZoom: number;
  mapTypeId?: 'roadmap' | 'hybrid' | 'satellite' | 'terrain';
  onCameraChanged?: (ev: MapCameraChangedEvent) => void;
  onClick?: (ev: MapMouseEvent) => void;
  geofenceCircle?: GeofenceCircleConfig;
  children?: React.ReactNode;
}

const GeofenceCircleOverlay: React.FC<GeofenceCircleConfig> = ({
  center,
  radiusMeters,
  strokeColor = '#f5b700',
  fillColor = '#f5b700',
}) => {
  const map = useMap();

  useEffect(() => {
    if (!map || typeof google === 'undefined' || !google.maps?.Circle) return;
    const circle = new google.maps.Circle({
      map,
      center,
      radius: Math.max(10, radiusMeters),
      strokeColor,
      strokeOpacity: 0.75,
      strokeWeight: 1.5,
      fillColor,
      fillOpacity: 0.14,
      clickable: false,
    });

    return () => {
      circle.setMap(null);
    };
  }, [map, center.lat, center.lng, radiusMeters, strokeColor, fillColor]);

  return null;
};

export const VoltGoogleMap: React.FC<VoltGoogleMapProps> = ({
  id,
  center,
  zoom,
  defaultCenter,
  defaultZoom,
  mapTypeId = 'roadmap',
  onCameraChanged,
  onClick,
  geofenceCircle,
  children,
}) => {
  const apiStatus = useApiLoadingStatus();

  if (
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div className="h-full w-full bg-[radial-gradient(circle_at_center,_#201f21_0%,_#0e0e10_100%)] flex items-center justify-center">
        <span className="text-[11px] font-mono text-[#9c8f78]">
          Peta Google Maps tidak tersedia sementara
        </span>
      </div>
    );
  }

  return (
    <GoogleMap
      id={id}
      mapId="DEMO_MAP_ID"
      colorScheme={ColorScheme.DARK}
      mapTypeId={mapTypeId}
      center={center}
      zoom={zoom}
      defaultCenter={defaultCenter}
      defaultZoom={defaultZoom}
      disableDefaultUI
      clickableIcons={false}
      gestureHandling="greedy"
      onCameraChanged={onCameraChanged}
      onClick={onClick}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      style={{ width: '100%', height: '100%' }}
    >
      {geofenceCircle && <GeofenceCircleOverlay {...geofenceCircle} />}
      {children}
    </GoogleMap>
  );
};
