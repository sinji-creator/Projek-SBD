'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AdvancedMarker, MapCameraChangedEvent } from '@vis.gl/react-google-maps';
import { GlassCard } from '../../components/ui/GlassCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ModalDialog } from '../../components/ui/FeedbackOverlays';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { VoltGoogleMap } from '../../components/shared/VoltGoogleMap';
import { formatRupiah } from '../../data/mockFleetData';
import { ScooterUnit } from '../../types/fleet';

const HUB_LOCATIONS = [
  { key: 'scbd', label: 'SCBD Lot 8 (6)', lat: -6.22481, lng: 106.80912 },
  { key: 'bundaran', label: 'Bundaran HI (4)', lat: -6.1951, lng: 106.82315 },
  { key: 'senayan', label: 'Senayan (8)', lat: -6.22742, lng: 106.79725 },
] as const;

const JAKARTA_HUB_OVERVIEW = { lat: -6.214, lng: 106.81 };

interface CariScooterPageProps {
  catalog: ScooterUnit[];
  globalSearch: string;
  onToggleBookmark: (id: string) => void;
  onRentScooter: (unit: ScooterUnit) => void;
  onNotify: (title: string, description: string, variant?: 'gold' | 'cyan' | 'error' | 'success') => void;
}

const FILTER_TABS = [
  { key: 'all', label: 'Semua (18)' },
  { key: 'long-range', label: '⚡ Long Range (60km+)' },
  { key: 'fast', label: '🚀 Fast Commuter' },
  { key: 'lightweight', label: '🪶 Ultra Ringan' },
  { key: 'battery-high', label: '🔋 Baterai >80%' },
];

export const CariScooterPage: React.FC<CariScooterPageProps> = ({
  catalog,
  globalSearch,
  onToggleBookmark,
  onRentScooter,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'cheapest' | 'range'>('cheapest');
  const [selectedHubPill, setSelectedHubPill] = useState<string>('all');
  const [mapLayerMode, setMapLayerMode] = useState<'standard' | 'saturation'>('standard');
  const [hubMapCamera, setHubMapCamera] = useState<{
    center: { lat: number; lng: number };
    zoom: number;
  }>({
    center: JAKARTA_HUB_OVERVIEW,
    zoom: 12.6,
  });
  const [checkoutUnit, setCheckoutUnit] = useState<ScooterUnit | null>(null);

  const handleSelectHubPill = (hubKey: string) => {
    const next = selectedHubPill === hubKey ? 'all' : hubKey;
    setSelectedHubPill(next);
    if (next === 'all') {
      setHubMapCamera({ center: JAKARTA_HUB_OVERVIEW, zoom: 12.6 });
    } else {
      const target = HUB_LOCATIONS.find((h) => h.key === next);
      if (target) {
        setHubMapCamera({ center: { lat: target.lat, lng: target.lng }, zoom: 14.8 });
      }
    }
  };

  const filteredCatalog = useMemo(() => {
    const query = (searchQuery || globalSearch).trim().toLowerCase();
    const list = catalog.filter((unit) => {
      if (activeFilter !== 'all' && !unit.categories.includes(activeFilter)) {
        return false;
      }
      if (selectedHubPill !== 'all' && !unit.geofenceZone.toLowerCase().includes(selectedHubPill)) {
        return false;
      }
      if (query) {
        const text = `${unit.model} ${unit.tier} ${unit.location} ${unit.geofenceZone} ${unit.specs}`.toLowerCase();
        if (!text.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) =>
      sortBy === 'cheapest'
        ? a.hourlyRate - b.hourlyRate
        : b.estRangeKm - a.estRangeKm
    );
  }, [catalog, searchQuery, globalSearch, activeFilter, selectedHubPill, sortBy]);

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-5 max-w-[1440px] mx-auto w-full">
      {/* Search & Category Pills */}
      <div className="flex flex-col gap-3">
        <div className="relative flex items-center">
          <MaterialIcon
            name="search"
            className="text-[20px] text-[#9c8f78] absolute left-4 pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari skuter atau hub (SCBD, Senayan)..."
            className="w-full h-12 pl-12 pr-12 rounded-xl bg-[#201f21] border border-white/[0.06] focus:border-[#f5b700]/60 text-sm text-[#e5e1e4] placeholder:text-[#9c8f78] focus:outline-none transition-colors"
          />
          <button
            type="button"
            onClick={() =>
              setSortBy((s) => (s === 'cheapest' ? 'range' : 'cheapest'))
            }
            aria-label="Ubah urutan katalog"
            className="absolute right-2 h-9 w-9 rounded-lg bg-[#2a2a2c] text-[#f5b700] flex items-center justify-center hover:bg-[#353437]"
          >
            <MaterialIcon name="tune" className="text-[18px]" />
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveFilter(tab.key)}
                className={`relative px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[#261a00]'
                    : 'bg-[#2a2a2c] text-[#d4c5ac] hover:text-[#e5e1e4]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="cari-filter-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#f5b700] to-[#ffd88a] shadow-md"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Nearest Hub & Interactive Hub Map Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <GlassCard
          elevation="high"
          className="lg:col-span-5 p-4 flex items-center justify-between gap-3 bg-gradient-to-r from-[#2a2a2c] to-[#201f21]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-11 w-11 rounded-xl bg-[#f5b700]/15 text-[#f5b700] flex items-center justify-center shrink-0">
              <MaterialIcon name="near_me" className="text-[22px]" filled />
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#f5b700]">
                Stasiun Terdekat
              </span>
              <p className="text-sm sm:text-base font-bold text-[#e5e1e4] truncate">
                Dealer SCBD Lot 8
              </p>
              <p className="text-xs text-[#d4c5ac] truncate">
                180m · 6 skuter siap checkout
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onNotify(
                'Navigasi ke Dealer SCBD Lot 8',
                'Jarak 180 meter ke arah utara. Ikuti jalur pejalan kaki Sudirman.',
                'gold'
              )
            }
            className="px-3.5 py-2.5 rounded-xl bg-[#353437] hover:bg-[#f5b700] text-[#f5b700] hover:text-[#261a00] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <span>Navigasi</span>
            <MaterialIcon name="directions" className="text-[16px]" />
          </button>
        </GlassCard>

        {/* Interactive Hub Strip Map */}
        <div className="lg:col-span-7 relative h-36 rounded-2xl overflow-hidden bg-[#1b1b1d] border border-white/[0.06]">
          <div className="absolute inset-0">
            <VoltGoogleMap
              id="tenant-cari-hub-map"
              center={hubMapCamera.center}
              zoom={hubMapCamera.zoom}
              defaultCenter={JAKARTA_HUB_OVERVIEW}
              defaultZoom={12.6}
              mapTypeId={mapLayerMode === 'saturation' ? 'hybrid' : 'roadmap'}
              onCameraChanged={(ev: MapCameraChangedEvent) =>
                setHubMapCamera({
                  center: ev.detail.center,
                  zoom: ev.detail.zoom,
                })
              }
            >
              {HUB_LOCATIONS.map((hub) => {
                const isSelected = selectedHubPill === hub.key;
                return (
                  <AdvancedMarker
                    key={hub.key}
                    position={{ lat: hub.lat, lng: hub.lng }}
                    anchorLeft="50%"
                    anchorTop="50%"
                    zIndex={isSelected ? 30 : 10}
                    onClick={() => handleSelectHubPill(hub.key)}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectHubPill(hub.key)}
                      className={`h-7 w-7 rounded-full border flex items-center justify-center transition-transform cursor-pointer ${
                        isSelected
                          ? 'bg-[#f5b700] border-[#ffd88a] text-[#261a00] scale-115 shadow-[0_0_14px_rgba(245,183,0,0.7)]'
                          : 'bg-[#0e0e10]/90 border-[#f5b700]/60 text-[#f5b700] hover:scale-110'
                      }`}
                    >
                      <MaterialIcon name="local_parking" className="text-[14px]" />
                    </button>
                  </AdvancedMarker>
                );
              })}
            </VoltGoogleMap>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#131315]/80 via-transparent to-transparent pointer-events-none" />
          <div className="absolute inset-0 p-3 flex flex-col justify-between pointer-events-none">
            <div className="flex items-center justify-between gap-2">
              <div className="pointer-events-auto">
                <StatusBadge label="3 Docking Hub Aktif" tone="gold" pulse />
              </div>
              <div className="flex items-center gap-1.5 pointer-events-auto">
                {selectedHubPill !== 'all' && (
                  <button
                    type="button"
                    onClick={() => handleSelectHubPill('all')}
                    className="px-2.5 py-1 rounded-md bg-[#0e0e10]/85 text-[11px] font-semibold text-[#ffd88a]"
                  >
                    Semua Hub
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const next = mapLayerMode === 'standard' ? 'saturation' : 'standard';
                    setMapLayerMode(next);
                    onNotify(
                      next === 'saturation'
                        ? 'Layer Satelit & Okupansi Aktif'
                        : 'Layer Peta Gelap Standar',
                      next === 'saturation'
                        ? 'Menampilkan citra satelit & rute stasiun docking Google Maps.'
                        : 'Tampilan peta kembali ke mode Obsidian standar.',
                      'cyan'
                    );
                  }}
                  aria-label="Ubah layer peta"
                  className="h-8 w-8 rounded-lg bg-[#0e0e10]/85 border border-white/[0.08] text-[#e5e1e4] hover:text-[#f5b700] flex items-center justify-center transition-colors"
                >
                  <MaterialIcon name="layers" className="text-[18px]" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pointer-events-auto">
              {HUB_LOCATIONS.map((hub) => {
                const active = selectedHubPill === hub.key;
                return (
                  <button
                    key={hub.key}
                    type="button"
                    onClick={() => handleSelectHubPill(hub.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 backdrop-blur-md transition-colors ${
                      active
                        ? 'bg-[#f5b700] text-[#261a00]'
                        : 'bg-[#0e0e10]/90 text-[#e5e1e4] hover:bg-[#2a2a2c]'
                    }`}
                  >
                    <MaterialIcon
                      name="local_parking"
                      className={`text-[14px] ${active ? 'text-[#261a00]' : 'text-[#f5b700]'}`}
                    />
                    <span>{hub.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Catalog Section Header */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#f5b700]">
            Armada Premium
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#e5e1e4]">
            Pilih Skuter Impian
          </h2>
        </div>

        <button
          type="button"
          onClick={() =>
            setSortBy((s) => (s === 'cheapest' ? 'range' : 'cheapest'))
          }
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#201f21] border border-white/[0.06] text-xs font-medium text-[#d4c5ac] hover:text-[#ffd88a] transition-colors"
        >
          <MaterialIcon name="swap_vert" className="text-[16px]" />
          <span>{sortBy === 'cheapest' ? 'Termurah' : 'Jarak Terjauh'}</span>
        </button>
      </div>

      {/* Responsive Scooter Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredCatalog.map((unit, idx) => (
          <motion.div
            key={unit.id}
            layout
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.32,
              delay: idx * 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <GlassCard
              elevation="base"
              className="p-5 flex flex-col justify-between gap-4 hover:bg-[#2a2a2c]/70 h-full"
            >
            <div className="flex flex-col gap-3">
              {/* Top Row */}
              <div className="flex items-center justify-between gap-2">
                <StatusBadge label={`READY · ${unit.location}`} tone="gold" />
                <span className="px-2.5 py-1 rounded-md bg-[#353437] text-[#80ecff] text-[11px] font-mono font-bold inline-flex items-center gap-1 whitespace-nowrap">
                  <MaterialIcon name="bolt" className="text-[15px]" filled />
                  {unit.batterySoc}% SOC
                </span>
              </div>

              {/* Title & Bookmark */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#d4c5ac]">
                    {unit.tier}
                  </span>
                  <h3 className="text-lg font-bold text-[#e5e1e4] truncate mt-0.5">
                    {unit.model}
                  </h3>
                  <p className="text-xs text-[#d4c5ac] mt-0.5 truncate">
                    {unit.specs}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleBookmark(unit.id)}
                  aria-label="Simpan skuter"
                  className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    unit.bookmarked
                      ? 'bg-[#f5b700]/20 text-[#f5b700]'
                      : 'bg-[#2a2a2c] text-[#d4c5ac] hover:text-[#ffd88a]'
                  }`}
                >
                  <MaterialIcon
                    name="bookmark"
                    className="text-[20px]"
                    filled={Boolean(unit.bookmarked)}
                  />
                </button>
              </div>

              {/* Image */}
              <div className="relative w-full h-48 sm:h-52 rounded-xl overflow-hidden bg-[#0e0e10]">
                <img
                  src={unit.image}
                  alt={unit.model}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-md bg-[#0e0e10]/85 backdrop-blur-md text-[11px] font-mono font-semibold text-[#e5e1e4]">
                  ID: {unit.id}
                </span>
              </div>

              {/* 3 Telemetry Specs */}
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2.5 rounded-xl bg-[#1b1b1d] text-center">
                  <span className="block text-[10px] font-semibold uppercase text-[#d4c5ac]">
                    Est. Jarak
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#e5e1e4] tabular-nums">
                    {unit.estRangeKm} km
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#1b1b1d] text-center">
                  <span className="block text-[10px] font-semibold uppercase text-[#d4c5ac]">
                    Max Speed
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#e5e1e4] tabular-nums">
                    {unit.maxSpeedKph} km/h
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#1b1b1d] text-center">
                  <span className="block text-[10px] font-semibold uppercase text-[#d4c5ac]">
                    {unit.weightLabel}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#e5e1e4] tabular-nums">
                    {unit.weightOrCapacity}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Price & CTA */}
            <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-bold text-[#f5b700] tabular-nums whitespace-nowrap">
                    {formatRupiah(unit.hourlyRate)}
                  </span>
                  <span className="text-xs text-[#d4c5ac]">/ jam</span>
                </div>
                <span className="text-[11px] text-[#9c8f78] tabular-nums">
                  {formatRupiah(unit.dailyPackageRate)} / paket 24 jam
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutUnit(unit)}
                className="px-4 sm:px-5 py-2.5 rounded-xl bg-[#f5b700] hover:bg-[#fbbc0e] text-[#261a00] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-md active:scale-95 transition-all whitespace-nowrap shrink-0"
              >
                <span>Sewa Sekarang</span>
                <MaterialIcon name="arrow_forward" className="text-[18px]" />
              </button>
            </div>
          </GlassCard>
          </motion.div>
        ))}
      </div>

      {/* SafeRide Digital Guarantee */}
      <GlassCard elevation="low" className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#f5b700]/15 text-[#f5b700] flex items-center justify-center shrink-0">
            <MaterialIcon name="verified_user" className="text-[22px]" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#e5e1e4]">
              SafeRide™ Digital Guarantee
            </h4>
            <p className="text-xs text-[#d4c5ac]">
              Proteksi perjalanan standar premium VOLT Mobility
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:w-auto">
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#201f21] text-xs font-medium text-[#e5e1e4] whitespace-nowrap">
            <MaterialIcon name="health_and_safety" className="text-[18px] text-[#f5b700] shrink-0" />
            <span>Asuransi All-Risk</span>
          </div>
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#201f21] text-xs font-medium text-[#e5e1e4] whitespace-nowrap">
            <MaterialIcon name="sports_motorsports" className="text-[18px] text-[#f5b700] shrink-0" />
            <span>Helm Sanitasi UV-C</span>
          </div>
        </div>
      </GlassCard>

      {/* Checkout Booking Modal */}
      <ModalDialog
        open={Boolean(checkoutUnit)}
        title="Konfirmasi Aktivasi Skuter"
        subtitle={checkoutUnit ? `${checkoutUnit.model} · ${checkoutUnit.id}` : ''}
        onClose={() => setCheckoutUnit(null)}
      >
        {checkoutUnit && (
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-xl bg-[#201f21] flex items-center justify-between">
              <div>
                <p className="text-xs text-[#9c8f78]">Lokasi Pengambilan</p>
                <p className="text-sm font-bold text-[#e5e1e4] mt-0.5">
                  {checkoutUnit.geofenceZone}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#9c8f78]">Tarif Dasar</p>
                <p className="text-sm font-bold text-[#ffd88a] tabular-nums mt-0.5">
                  {formatRupiah(checkoutUnit.hourlyRate)}/jam
                </p>
              </div>
            </div>
            <p className="text-xs text-[#d4c5ac]">
              Biaya buka kunci Rp 5.000 akan didebit otomatis dari saldo VOLT Pay setelah helm pintar terhubung.
            </p>
            <button
              type="button"
              onClick={() => {
                onRentScooter(checkoutUnit);
                setCheckoutUnit(null);
              }}
              className="w-full py-3 rounded-xl bg-[#f5b700] hover:bg-[#fbbc0e] text-[#261a00] font-bold text-xs uppercase tracking-wider"
            >
              Buka Kunci &amp; Mulai Sewa
            </button>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
