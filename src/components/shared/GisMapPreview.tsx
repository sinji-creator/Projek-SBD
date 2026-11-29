'use client';

import React, { useCallback, useEffect, useId, useMemo, useState } from 'react';
import {
  AdvancedMarker,
  MapCameraChangedEvent,
} from '@vis.gl/react-google-maps';
import { DealerHub } from '../../types/fleet';
import { MaterialIcon } from '../ui/MaterialIcon';
import { VoltGoogleMap } from './VoltGoogleMap';

interface GisMapPreviewProps {
  hubs: DealerHub[];
  heightClass?: string;
  selectedHubId?: string | null;
  onSelectHub?: (hub: DealerHub) => void;
  previewCoords?: {
    latitude: string;
    longitude: string;
    radiusMeters: number;
  };
  showControls?: boolean;
  compactLabels?: boolean;
  onExpandFullMap?: () => void;
}

const COMPACT_PINS = [
  {
    id: 'compact-scbd',
    label: 'SCBD LOT 8',
    count: 34,
    lat: -6.22481,
    lng: 106.80912,
    tone: 'gold' as const,
  },
  {
    id: 'compact-senayan',
    label: 'SENAYAN PK',
    count: 18,
    lat: -6.22742,
    lng: 106.79725,
    tone: 'cyan' as const,
  },
  {
    id: 'compact-kemang',
    label: 'KEMANG WK',
    count: 4,
    lat: -6.2605,
    lng: 106.8142,
    tone: 'error' as const,
  },
];

const DEFAULT_JAKARTA_CENTER = { lat: -6.22481, lng: 106.80912 };
const COMPACT_OVERVIEW_CENTER = { lat: -6.2385, lng: 106.8072 };

function parseCoordinate(value: string, fallback: number): number {
  const num = Number.parseFloat(value);
  return Number.isFinite(num) ? num : fallback;
}

export const GisMapPreview: React.FC<GisMapPreviewProps> = ({
  hubs,
  heightClass = 'h-64',
  selectedHubId,
  onSelectHub,
  previewCoords,
  showControls = true,
  compactLabels = false,
  onExpandFullMap,
}) => {
  const mapInstanceId = useId();

  const targetCoords = useMemo(() => {
    if (!previewCoords) return null;
    const lat = parseCoordinate(previewCoords.latitude, DEFAULT_JAKARTA_CENTER.lat);
    const lng = parseCoordinate(previewCoords.longitude, DEFAULT_JAKARTA_CENTER.lng);
    return { lat, lng };
  }, [previewCoords]);

  const initialCenter = compactLabels
    ? COMPACT_OVERVIEW_CENTER
    : targetCoords ?? { lat: -6.217, lng: 106.809 };
  const initialZoom = compactLabels ? 12.6 : targetCoords ? 14 : 13;

  const [camera, setCamera] = useState<{
    center: { lat: number; lng: number };
    zoom: number;
  }>({
    center: initialCenter,
    zoom: initialZoom,
  });

  useEffect(() => {
    if (selectedHubId) {
      const matched = hubs.find((h) => h.id === selectedHubId);
      if (matched) {
        setCamera({
          center: {
            lat: parseCoordinate(matched.latitude, DEFAULT_JAKARTA_CENTER.lat),
            lng: parseCoordinate(matched.longitude, DEFAULT_JAKARTA_CENTER.lng),
          },
          zoom: 15,
        });
      }
    }
  }, [selectedHubId, hubs]);

  const handleCameraChanged = useCallback((ev: MapCameraChangedEvent) => {
    setCamera({
      center: ev.detail.center,
      zoom: ev.detail.zoom,
    });
  }, []);

  const handleZoomIn = () =>
    setCamera((prev) => ({ ...prev, zoom: Math.min(19, prev.zoom + 1) }));
  const handleZoomOut = () =>
    setCamera((prev) => ({ ...prev, zoom: Math.max(10, prev.zoom - 1) }));
  const handleReset = () =>
    setCamera({
      center: targetCoords ?? (compactLabels ? COMPACT_OVERVIEW_CENTER : { lat: -6.217, lng: 106.809 }),
      zoom: compactLabels ? 12.6 : 13.5,
    });

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden bg-[#0e0e10] border border-white/[0.08] shadow-2xl select-none`}
    >
      {/* Interactive Google Maps Layer */}
      <div className="absolute inset-0">
        <VoltGoogleMap
          id={`volt-gis-${mapInstanceId}`}
          center={camera.center}
          zoom={camera.zoom}
          defaultCenter={initialCenter}
          defaultZoom={initialZoom}
          onCameraChanged={handleCameraChanged}
          geofenceCircle={
            previewCoords && targetCoords
              ? {
                  center: targetCoords,
                  radiusMeters: previewCoords.radiusMeters,
                  strokeColor: '#f5b700',
                  fillColor: '#f5b700',
                }
              : undefined
          }
        >
          {/* Compact Fleet Side-Map Pins vs Full GIS Hub Pins */}
          {compactLabels
            ? COMPACT_PINS.map((pin) => {
                const toneClass =
                  pin.tone === 'gold'
                    ? {
                        ring: 'border-[#f5b700]/50 bg-[#f5b700]/15',
                        dot: 'bg-[#f5b700] text-[#261a00] shadow-[0_0_16px_rgba(245,183,0,0.65)]',
                      }
                    : pin.tone === 'cyan'
                    ? {
                        ring: 'border-[#00d4ec]/45 bg-[#00d4ec]/15',
                        dot: 'bg-[#80ecff] text-[#00363d] shadow-[0_0_14px_rgba(0,212,236,0.5)]',
                      }
                    : {
                        ring: 'border-[#ffb4ab]/45 bg-[#93000a]/30',
                        dot: 'bg-[#ffb4ab] text-[#690005] shadow-[0_0_12px_rgba(255,180,171,0.45)]',
                      };

                return (
                  <AdvancedMarker
                    key={pin.id}
                    position={{ lat: pin.lat, lng: pin.lng }}
                    anchorLeft="50%"
                    anchorTop="50%"
                    onClick={() => onSelectHub?.(hubs[0])}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectHub?.(hubs[0])}
                      className="flex flex-col items-center group focus:outline-none cursor-pointer"
                    >
                      <div
                        className={`h-11 w-11 rounded-full border flex items-center justify-center transition-transform duration-200 group-hover:scale-110 ${toneClass.ring}`}
                      >
                        <div
                          className={`h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-bold tabular-nums ${toneClass.dot}`}
                        >
                          {pin.count}
                        </div>
                      </div>
                      <span className="mt-1 px-2 py-0.5 rounded bg-[#0e0e10]/90 backdrop-blur-md border border-white/[0.08] text-[9px] font-bold uppercase tracking-wider text-[#e5e1e4] whitespace-nowrap shadow-md">
                        {pin.label}
                      </span>
                    </button>
                  </AdvancedMarker>
                );
              })
            : hubs.map((hub) => {
                const isSelected = selectedHubId === hub.id;
                const lat = parseCoordinate(hub.latitude, DEFAULT_JAKARTA_CENTER.lat);
                const lng = parseCoordinate(hub.longitude, DEFAULT_JAKARTA_CENTER.lng);
                const pinTone =
                  hub.accentColor === 'gold'
                    ? {
                        ring: 'border-[#f5b700]/45 bg-[#f5b700]/15',
                        dot: 'bg-[#f5b700] text-[#261a00] shadow-[0_0_16px_rgba(245,183,0,0.6)]',
                        icon: 'electric_scooter',
                      }
                    : hub.accentColor === 'cyan'
                    ? {
                        ring: 'border-[#00d4ec]/40 bg-[#00d4ec]/15',
                        dot: 'bg-[#80ecff] text-[#00363d] shadow-[0_0_14px_rgba(0,212,236,0.5)]',
                        icon: 'ev_station',
                      }
                    : {
                        ring: 'border-[#c8c5cc]/35 bg-[#c8c5cc]/15',
                        dot: 'bg-[#c8c5cc] text-[#1b1b20] shadow-[0_0_12px_rgba(200,197,204,0.4)]',
                        icon: 'location_on',
                      };

                return (
                  <AdvancedMarker
                    key={hub.id}
                    position={{ lat, lng }}
                    anchorLeft="50%"
                    anchorTop="50%"
                    zIndex={isSelected ? 50 : 10}
                    onClick={() => onSelectHub?.(hub)}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectHub?.(hub)}
                      className="flex flex-col items-center group focus:outline-none cursor-pointer"
                    >
                      <div
                        className={`flex items-center justify-center rounded-full border transition-transform duration-200 group-hover:scale-110 ${
                          isSelected ? 'h-16 w-16 ring-2 ring-[#f5b700]/60' : 'h-12 w-12'
                        } ${pinTone.ring}`}
                      >
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center ${pinTone.dot}`}
                        >
                          <MaterialIcon name={pinTone.icon} className="text-[16px]" filled />
                        </div>
                      </div>
                      <span className="mt-1 px-2 py-0.5 rounded-md bg-[#0e0e10]/90 backdrop-blur-md border border-white/[0.08] text-[10px] font-bold uppercase tracking-wide text-[#e5e1e4] whitespace-nowrap shadow-md">
                        {hub.name.replace('Dealer ', '')} · {hub.occupiedSlots}/{hub.maxSlots} SLOT
                      </span>
                    </button>
                  </AdvancedMarker>
                );
              })}

          {/* Live Target Perimeter Pin when editing or registering new coordinates */}
          {!compactLabels && previewCoords && targetCoords && (
            <AdvancedMarker
              position={targetCoords}
              anchorLeft="50%"
              anchorTop="50%"
              zIndex={60}
            >
              <div className="flex flex-col items-center pointer-events-none">
                <div className="h-9 w-9 rounded-full border border-[#f5b700] bg-[#f5b700]/25 flex items-center justify-center shadow-[0_0_18px_rgba(245,183,0,0.65)]">
                  <MaterialIcon name="my_location" className="text-[18px] text-[#ffd88a]" />
                </div>
              </div>
            </AdvancedMarker>
          )}
        </VoltGoogleMap>

        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e10]/65 via-transparent to-[#0e0e10]/20 pointer-events-none" />
      </div>

      {/* Map Controls HUD */}
      {showControls && (
        <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5 bg-[#0e0e10]/85 backdrop-blur-md p-1.5 rounded-xl border border-white/[0.08]">
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Perbesar peta"
            className="h-8 w-8 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#e5e1e4] flex items-center justify-center transition-colors"
          >
            <MaterialIcon name="add" className="text-[18px]" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Perkecil peta"
            className="h-8 w-8 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#e5e1e4] flex items-center justify-center transition-colors"
          >
            <MaterialIcon name="remove" className="text-[18px]" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Pusatkan ulang peta"
            className="h-8 w-8 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#ffd88a] flex items-center justify-center transition-colors"
          >
            <MaterialIcon name="my_location" className="text-[18px]" />
          </button>
        </div>
      )}

      {/* Bottom Metric Bar for Geofence Preview */}
      {previewCoords && (
        <div className="absolute bottom-3 left-3 right-3 z-20 bg-[#0e0e10]/90 backdrop-blur-md border border-white/[0.08] px-3.5 py-2.5 rounded-xl flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-2.5 min-w-0">
            <MaterialIcon name="adjust" className="text-[18px] text-[#f5b700] shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#e5e1e4]">
                Target Perimeter Baru
              </p>
              <p className="text-xs font-mono text-[#9c8f78] truncate tabular-nums">
                Lat {previewCoords.latitude}, Long {previewCoords.longitude} (Radius: {previewCoords.radiusMeters}m)
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#f5b700]/15 text-[#ffd88a] text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap shrink-0">
            Siap Terkunci
          </span>
        </div>
      )}

      {onExpandFullMap && !previewCoords && (
        <button
          type="button"
          onClick={onExpandFullMap}
          className="absolute bottom-3 right-3 z-20 px-2.5 py-1.5 rounded-lg bg-[#0e0e10]/90 backdrop-blur-md border border-white/[0.08] text-[11px] font-semibold text-[#ffd88a] hover:bg-[#2a2a2c] transition-colors inline-flex items-center gap-1"
        >
          <MaterialIcon name="open_in_full" className="text-[14px]" />
          <span>Tinjau Jaringan</span>
        </button>
      )}
    </div>
  );
};
