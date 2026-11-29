'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { StatKpiCard } from '../../components/ui/StatKpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ProgressGauge } from '../../components/ui/ProgressGauge';
import { GlassCard } from '../../components/ui/GlassCard';
import { GisMapPreview } from '../../components/shared/GisMapPreview';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import {
  AppRoute,
  DealerHub,
  FleetStatus,
  ScooterUnit,
} from '../../types/fleet';

interface ArmadaDashboardPageProps {
  fleet: ScooterUnit[];
  hubs: DealerHub[];
  globalSearch: string;
  onToggleRemoteLock: (id: string) => void;
  onSendToWorkshop: (id: string) => void;
  onInspectUnitLogs: (unit: ScooterUnit) => void;
  onNavigate: (route: AppRoute) => void;
  onNotify: (title: string, description: string, variant?: 'gold' | 'cyan' | 'error' | 'success') => void;
}

const SIDE_HUB_LIST = [
  { id: 'scbd', name: 'SCBD Lot 8 (HQ Hub)', slots: '34 / 40 Dock', tone: 'gold' as const },
  { id: 'pik', name: 'Pantai Indah Kapuk', slots: '14 / 25 Dock', tone: 'cyan' as const },
  { id: 'senayan', name: 'Senayan Park Hub', slots: '14 / 20 Dock', tone: 'cyan' as const },
];

export const ArmadaDashboardPage: React.FC<ArmadaDashboardPageProps> = ({
  fleet,
  hubs,
  globalSearch,
  onToggleRemoteLock,
  onSendToWorkshop,
  onInspectUnitLogs,
  onNavigate,
  onNotify,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | FleetStatus>('all');
  const [localSearch, setLocalSearch] = useState('');
  const [selectedHubFilter, setSelectedHubFilter] = useState('all');
  const [syncing, setSyncing] = useState(false);
  const [otaDeploying, setOtaDeploying] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredFleet = useMemo(() => {
    const query = (localSearch || globalSearch).trim().toLowerCase();
    return fleet.filter((unit) => {
      if (statusFilter !== 'all' && unit.status !== statusFilter) return false;
      if (selectedHubFilter !== 'all') {
        const loc = unit.location.toLowerCase();
        if (selectedHubFilter === 'scbd' && !loc.includes('scbd') && !loc.includes('sudirman'))
          return false;
        if (selectedHubFilter === 'pik' && !loc.includes('pantai indah')) return false;
        if (selectedHubFilter === 'senayan' && !loc.includes('senayan') && !loc.includes('asia afrika'))
          return false;
        if (selectedHubFilter === 'workshop' && !loc.includes('kemang')) return false;
      }
      if (query) {
        const searchable = `${unit.id} ${unit.plate} ${unit.model} ${unit.location} ${unit.statusNote}`.toLowerCase();
        if (!searchable.includes(query)) return false;
      }
      return true;
    });
  }, [fleet, statusFilter, selectedHubFilter, localSearch, globalSearch]);

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      onNotify(
        'Telemetri Tersinkronisasi',
        'Seluruh status baterai, GPS, dan sensor docking diperbarui secara real-time.',
        'cyan'
      );
    }, 650);
  };

  const handleDeployOta = () => {
    setOtaDeploying(true);
    setTimeout(() => {
      setOtaDeploying(false);
      onNotify(
        'Batch OTA v4.20.2 Terjadwal',
        'Pembaruan firmware disebarkan ke seluruh unit standby yang terhubung dock.',
        'gold'
      );
    }, 900);
  };

  const statusCounts = useMemo(() => {
    const inUse = fleet.filter((u) => u.status === 'in-use').length;
    const standby = fleet.filter((u) => u.status === 'standby').length;
    const service = fleet.filter((u) => u.status === 'service').length;
    return { total: fleet.length, inUse, standby, service };
  }, [fleet]);

  const getBadgeProps = (status: FleetStatus) => {
    if (status === 'in-use') return { label: 'Sedang Digunakan', tone: 'gold' as const, pulse: true };
    if (status === 'standby') return { label: 'Standby', tone: 'cyan' as const, pulse: false };
    return { label: 'Perlu Servis', tone: 'error' as const, pulse: false };
  };

  const getLocationIcon = (status: FleetStatus) => {
    if (status === 'in-use') return 'navigation';
    if (status === 'standby') return 'ev_station';
    return 'build';
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6 max-w-[1720px] mx-auto w-full">
      {/* Top Telemetry KPI Bar */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatKpiCard
          title="Total Registrasi"
          value={120}
          unit="Unit Armada"
          badgeText="100% Terdaftar"
          footerLeft="Kapasitas Hub: 92%"
          footerRight="+4 Unit Baru"
          iconName="electric_scooter"
          tone="neutral"
        />
        <StatKpiCard
          title="Sedang Mengaspal"
          value={48 + (statusCounts.inUse - 2)}
          unit="Unit Aktif"
          badgeText="40% Utilisasi"
          footerLeft="Rerata Trip: 32 Menit"
          footerRight="Real-time GPS"
          iconName="near_me"
          tone="gold"
          active
        />
        <StatKpiCard
          title="Standby & Siap Sewa"
          value={62 + (statusCounts.standby - 1)}
          unit="Dock Hub"
          badgeText="Rata-rata 91% SOC"
          footerLeft="Tersedia 4 Stasiun"
          footerRight="Auto-Docked"
          iconName="battery_charging_full"
          tone="cyan"
        />
        <StatKpiCard
          title="Perlu Servis"
          value={10 + (statusCounts.service - 2)}
          unit="Unit Kritis"
          badgeText="8.3% Rasio"
          footerLeft="4 Di Bengkel Pusat"
          footerRight="6 OTA Locked"
          iconName="build_circle"
          tone="error"
        />
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Fleet Matrix */}
        <section className="xl:col-span-8 2xl:col-span-9 flex flex-col gap-4">
          {/* Toolbar Filters - ultra-compact single-strip command bar */}
          <GlassCard elevation="low" className="p-2 sm:p-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {/* Compact Segmented Status Control */}
              <div
                role="tablist"
                aria-label="Filter status armada"
                className="grid grid-cols-4 sm:inline-flex items-center p-1 rounded-xl bg-[#131315] border border-white/[0.06] gap-0.5 w-full sm:w-auto shrink-0"
              >
                {(
                  [
                    { key: 'all', label: 'Semua', count: 120, title: 'Semua Unit (120)' },
                    { key: 'standby', label: 'Standby', count: 62, title: 'Tidak Digunakan / Standby (62)' },
                    { key: 'in-use', label: 'Dipakai', count: 48, title: 'Sedang Digunakan (48)' },
                    { key: 'service', label: 'Servis', count: 10, title: 'Perlu Servis (10)' },
                  ] as const
                ).map((tab) => {
                  const active = statusFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      title={tab.title}
                      onClick={() => setStatusFilter(tab.key)}
                      className={`relative flex items-center justify-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
                        active
                          ? 'text-[#261a00]'
                          : 'text-[#d4c5ac] hover:text-[#e5e1e4] hover:bg-white/[0.04]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="armada-filter-pill"
                          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                          className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#f5b700] to-[#ffd88a] shadow-[0_2px_10px_rgba(245,183,0,0.28)]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                      <span
                        className={`relative z-10 text-[10px] font-mono tabular-nums px-1 py-0.5 rounded leading-none ${
                          active
                            ? 'bg-[#261a00]/15 text-[#261a00]'
                            : 'bg-[#2a2a2c] text-[#9c8f78]'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Inline Search & Hub Selector */}
              <div className="flex-1 min-w-[245px] flex items-center gap-1.5">
                <div className="flex-1 min-w-[120px] flex items-center gap-1.5 bg-[#131315] border border-white/[0.06] focus-within:border-[#f5b700]/60 px-2.5 py-1.5 rounded-xl transition-colors">
                  <MaterialIcon name="search" className="text-[15px] text-[#9c8f78] shrink-0" />
                  <input
                    type="text"
                    value={localSearch}
                    onChange={(e) => setLocalSearch(e.target.value)}
                    placeholder="Cari seri / plat..."
                    className="bg-transparent text-xs text-[#e5e1e4] placeholder:text-[#9c8f78] focus:outline-none w-full min-w-0"
                  />
                  {localSearch && (
                    <button
                      type="button"
                      onClick={() => setLocalSearch('')}
                      aria-label="Hapus pencarian"
                      className="text-[#9c8f78] hover:text-[#e5e1e4] shrink-0"
                    >
                      <MaterialIcon name="close" className="text-[14px]" />
                    </button>
                  )}
                </div>

                <div className="relative w-[124px] sm:w-[136px] shrink-0">
                  <select
                    value={selectedHubFilter}
                    onChange={(e) => setSelectedHubFilter(e.target.value)}
                    aria-label="Filter Hub Dealer"
                    className="w-full appearance-none bg-[#131315] border border-white/[0.06] text-[#e5e1e4] text-xs font-medium pl-2.5 pr-6 py-1.5 rounded-xl focus:outline-none focus:border-[#f5b700]/60 cursor-pointer truncate"
                  >
                    <option value="all">Semua Hub</option>
                    <option value="scbd">SCBD Lot 8</option>
                    <option value="pik">Hub PIK</option>
                    <option value="senayan">Senayan Park</option>
                    <option value="workshop">Servis Kemang</option>
                  </select>
                  <MaterialIcon
                    name="expand_more"
                    className="text-[15px] text-[#9c8f78] pointer-events-none absolute right-2 top-1/2 -translate-y-1/2"
                  />
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Fleet Vehicle Matrix Card */}
          <GlassCard elevation="low" className="overflow-hidden">
            <div className="px-5 py-4 bg-[#201f21] border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <MaterialIcon name="two_wheeler" className="text-[22px] text-[#f5b700]" />
                <h2 className="text-base font-bold text-[#e5e1e4]">
                  Daftar Kendaraan Listrik Aktif
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#9c8f78]">
                  Sinkronisasi Terakhir: {syncing ? 'MENYINKRONKAN...' : '2 DETIK LALU'}
                </span>
                <button
                  type="button"
                  onClick={handleSync}
                  aria-label="Segarkan data telemetri"
                  className="h-9 w-9 rounded-xl bg-[#2a2a2c] hover:bg-[#353437] text-[#e5e1e4] hover:text-[#ffd88a] flex items-center justify-center transition-colors"
                >
                  <MaterialIcon
                    name="sync"
                    className={`text-[18px] ${syncing ? 'animate-spin' : ''}`}
                  />
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${statusFilter}-${selectedHubFilter}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                {filteredFleet.length === 0 ? (
              <div className="p-10 text-center flex flex-col items-center gap-3">
                <MaterialIcon name="warning" className="text-[32px] text-[#ffd88a]" />
                <p className="text-sm font-semibold text-[#e5e1e4]">
                  Tidak ada unit armada yang sesuai filter
                </p>
                <p className="text-xs text-[#9c8f78] max-w-sm">
                  Ubah kata kunci pencarian atau pilih status operasional lainnya untuk menampilkan unit.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('all');
                    setLocalSearch('');
                    setSelectedHubFilter('all');
                  }}
                  className="mt-1 px-4 py-2 rounded-xl bg-[#f5b700] text-[#261a00] text-xs font-bold uppercase tracking-wider"
                >
                  Reset Filter
                </button>
              </div>
            ) : (
              <>
                {/* Desktop / Tablet Structured Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#0e0e10] text-[#9c8f78] text-[11px] font-semibold uppercase tracking-wider border-b border-white/[0.06]">
                        <th className="py-3.5 px-5">ID Scooter &amp; Tipe</th>
                        <th className="py-3.5 px-4">Lokasi Hub / Docking</th>
                        <th className="py-3.5 px-4">Baterai (SOC)</th>
                        <th className="py-3.5 px-4">Status Operasional</th>
                        <th className="py-3.5 px-5 text-right">Aksi Komando</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05] text-sm">
                      {filteredFleet.map((unit) => {
                        const badge = getBadgeProps(unit.status);
                        const batteryTone =
                          unit.batterySoc < 25
                            ? 'error'
                            : unit.batterySoc >= 90
                            ? 'cyan'
                            : 'gold';

                        return (
                          <tr
                            key={unit.id}
                            className="hover:bg-white/[0.03] transition-colors"
                          >
                            <td className="py-4 px-5">
                              <div className="flex items-center gap-3.5 min-w-[200px]">
                                <img
                                  src={unit.image}
                                  alt={unit.model}
                                  referrerPolicy="no-referrer"
                                  className="h-12 w-14 rounded-xl object-cover bg-[#2a2a2c] shrink-0 border border-white/[0.08]"
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`text-xs font-mono font-bold ${
                                        unit.status === 'service'
                                          ? 'text-[#ffb4ab]'
                                          : 'text-[#ffd88a]'
                                      }`}
                                    >
                                      {unit.id}
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded bg-[#2a2a2c] text-[10px] font-mono text-[#d4c5ac] whitespace-nowrap">
                                      {unit.plate}
                                    </span>
                                  </div>
                                  <p className="font-semibold text-[#e5e1e4] truncate mt-0.5">
                                    {unit.model}
                                  </p>
                                  <p className="text-[11px] text-[#9c8f78] truncate">
                                    {unit.firmware}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="py-4 px-4">
                              <div className="min-w-[160px]">
                                <p className="font-medium text-[#e5e1e4] flex items-center gap-1.5 text-xs">
                                  <MaterialIcon
                                    name={getLocationIcon(unit.status)}
                                    className={`text-[15px] shrink-0 ${
                                      unit.status === 'service'
                                        ? 'text-[#ffb4ab]'
                                        : unit.status === 'standby'
                                        ? 'text-[#80ecff]'
                                        : 'text-[#f5b700]'
                                    }`}
                                  />
                                  <span className="truncate">{unit.location}</span>
                                </p>
                                <p className="text-[11px] text-[#9c8f78] mt-1 truncate">
                                  {unit.geofenceZone}
                                </p>
                              </div>
                            </td>

                            <td className="py-4 px-4">
                              <div className="w-32 flex flex-col gap-1.5">
                                <div className="flex items-center justify-between text-xs tabular-nums">
                                  <span
                                    className={`font-bold ${
                                      unit.batterySoc < 25
                                        ? 'text-[#ffb4ab]'
                                        : unit.batterySoc >= 90
                                        ? 'text-[#80ecff]'
                                        : 'text-[#e5e1e4]'
                                    }`}
                                  >
                                    {unit.batterySoc}%
                                  </span>
                                  <span className="text-[11px] text-[#9c8f78] whitespace-nowrap">
                                    Est. {unit.estRangeKm} km
                                  </span>
                                </div>
                                <ProgressGauge
                                  percentage={unit.batterySoc}
                                  tone={batteryTone}
                                />
                              </div>
                            </td>

                            <td className="py-4 px-4">
                              <div className="flex flex-col items-start gap-1 min-w-[155px]">
                                <StatusBadge
                                  label={badge.label}
                                  tone={badge.tone}
                                  pulse={badge.pulse}
                                />
                                <span className="text-xs font-medium text-[#e5e1e4] mt-0.5">
                                  {unit.statusNote}
                                </span>
                                <span className="text-[11px] text-[#9c8f78]">
                                  {unit.subStatusNote}
                                </span>
                              </div>
                            </td>

                            <td className="py-4 px-5 text-right">
                              <div className="inline-flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => onInspectUnitLogs(unit)}
                                  className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all ${
                                    unit.status === 'in-use'
                                      ? 'bg-[#f5b700] text-[#261a00] hover:bg-[#fbbc0e] shadow-[0_0_12px_rgba(245,183,0,0.2)]'
                                      : 'bg-[#2a2a2c] text-[#e5e1e4] hover:text-[#ffd88a] hover:bg-[#353437]'
                                  }`}
                                >
                                  <MaterialIcon name="receipt_long" className="text-[16px]" />
                                  <span>Log &amp; Nota</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onToggleRemoteLock(unit.id)}
                                  title={
                                    unit.isLockedRemote
                                      ? 'Buka Kunci OTA'
                                      : 'Kunci Remote OTA'
                                  }
                                  aria-label="Toggle Kunci Remote OTA"
                                  className={`h-9 w-9 rounded-xl flex items-center justify-center transition-colors ${
                                    unit.isLockedRemote
                                      ? 'bg-[#93000a]/40 text-[#ffb4ab] hover:bg-[#93000a]/60'
                                      : 'bg-[#2a2a2c] text-[#d4c5ac] hover:text-[#ffd88a] hover:bg-[#353437]'
                                  }`}
                                >
                                  <MaterialIcon
                                    name={unit.isLockedRemote ? 'lock' : 'lock_open'}
                                    className="text-[18px]"
                                  />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onSendToWorkshop(unit.id)}
                                  title="Kirim ke Bengkel"
                                  aria-label="Kirim ke Bengkel"
                                  className={`h-9 w-9 rounded-xl flex items-center justify-center transition-colors ${
                                    unit.status === 'service'
                                      ? 'bg-[#ffb4ab] text-[#690005] hover:opacity-90'
                                      : 'bg-[#2a2a2c] text-[#9c8f78] hover:text-[#e5e1e4] hover:bg-[#353437]'
                                  }`}
                                >
                                  <MaterialIcon name="handyman" className="text-[18px]" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Responsive Cards (< md) */}
                <div className="md:hidden divide-y divide-white/[0.06]">
                  {filteredFleet.map((unit) => {
                    const badge = getBadgeProps(unit.status);
                    const batteryTone =
                      unit.batterySoc < 25
                        ? 'error'
                        : unit.batterySoc >= 90
                        ? 'cyan'
                        : 'gold';

                    return (
                      <div key={unit.id} className="p-4 flex flex-col gap-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={unit.image}
                              alt={unit.model}
                              referrerPolicy="no-referrer"
                              className="h-12 w-12 rounded-xl object-cover bg-[#2a2a2c] shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-mono font-bold text-[#ffd88a]">
                                  {unit.id}
                                </span>
                                <span className="text-[10px] font-mono text-[#9c8f78] bg-[#2a2a2c] px-1.5 py-0.5 rounded">
                                  {unit.plate}
                                </span>
                              </div>
                              <p className="text-sm font-bold text-[#e5e1e4] truncate">
                                {unit.model}
                              </p>
                            </div>
                          </div>
                          <StatusBadge
                            label={badge.label}
                            tone={badge.tone}
                            pulse={badge.pulse}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#201f21]">
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-[#9c8f78]">
                              Lokasi &amp; Status
                            </span>
                            <p className="text-xs font-semibold text-[#e5e1e4] truncate mt-0.5">
                              {unit.location}
                            </p>
                            <p className="text-[11px] text-[#d4c5ac] truncate">
                              {unit.statusNote}
                            </p>
                          </div>
                          <div className="flex flex-col justify-center gap-1.5">
                            <div className="flex justify-between text-xs tabular-nums">
                              <span className="text-[#9c8f78]">SOC</span>
                              <span className="font-bold text-[#e5e1e4]">
                                {unit.batterySoc}% · {unit.estRangeKm}km
                              </span>
                            </div>
                            <ProgressGauge
                              percentage={unit.batterySoc}
                              tone={batteryTone}
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onInspectUnitLogs(unit)}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-[#f5b700] text-[#261a00] text-xs font-bold flex items-center justify-center gap-1.5"
                          >
                            <MaterialIcon name="receipt_long" className="text-[16px]" />
                            <span>Log &amp; Nota</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleRemoteLock(unit.id)}
                            aria-label="Kunci OTA"
                            className="h-10 w-11 rounded-xl bg-[#2a2a2c] text-[#e5e1e4] flex items-center justify-center"
                          >
                            <MaterialIcon
                              name={unit.isLockedRemote ? 'lock' : 'lock_open'}
                              className={`text-[18px] ${
                                unit.isLockedRemote ? 'text-[#ffb4ab]' : 'text-[#ffd88a]'
                              }`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => onSendToWorkshop(unit.id)}
                            aria-label="Kirim ke Bengkel"
                            className="h-10 w-11 rounded-xl bg-[#2a2a2c] text-[#e5e1e4] flex items-center justify-center"
                          >
                            <MaterialIcon name="handyman" className="text-[18px]" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
              </motion.div>
            </AnimatePresence>

            {/* Table Pagination Footer */}
            <div className="px-5 py-4 bg-[#1b1b1d] border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-[#9c8f78] tabular-nums">
                Menampilkan {filteredFleet.length} dari 120 Unit Kendaraan Terdaftar
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg bg-[#2a2a2c] text-[#d4c5ac] hover:text-[#e5e1e4] text-[11px] font-semibold uppercase tracking-wider"
                >
                  Sebelumnya
                </button>
                {[1, 2, 3].map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`h-8 w-8 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                      currentPage === page
                        ? 'bg-[#f5b700] text-[#261a00]'
                        : 'bg-[#2a2a2c] text-[#e5e1e4] hover:bg-[#353437]'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <span className="text-[#9c8f78] px-1 text-xs">...</span>
                <button
                  type="button"
                  onClick={() => setCurrentPage(24)}
                  className={`h-8 w-8 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                    currentPage === 24
                      ? 'bg-[#f5b700] text-[#261a00]'
                      : 'bg-[#2a2a2c] text-[#e5e1e4] hover:bg-[#353437]'
                  }`}
                >
                  24
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(24, p + 1))}
                  className="px-3 py-1.5 rounded-lg bg-[#2a2a2c] text-[#e5e1e4] hover:text-[#ffd88a] text-[11px] font-semibold uppercase tracking-wider"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          </GlassCard>
        </section>

        {/* Right Aside: Spatial Hub Map & Fleet Health Diagnostics */}
        <aside className="xl:col-span-4 2xl:col-span-3 flex flex-col gap-6">
          {/* Sebaran Stasiun Hub */}
          <GlassCard elevation="low" className="p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MaterialIcon name="map" className="text-[18px] text-[#f5b700]" />
                <h3 className="text-sm font-bold text-[#e5e1e4]">
                  Sebaran Stasiun Hub
                </h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-md bg-[#2a2a2c] text-[11px] font-semibold text-[#80ecff] whitespace-nowrap">
                4 Titik Aktif
              </span>
            </div>

            <GisMapPreview
              hubs={hubs}
              heightClass="h-52"
              compactLabels
              showControls={false}
              onSelectHub={(hub) =>
                onNotify(
                  hub.name,
                  `${hub.occupiedSlots}/${hub.maxSlots} slot terisi · Radius ${hub.geofenceMeters}m`,
                  'cyan'
                )
              }
              onExpandFullMap={() => onNavigate('/admin/lokasi-hub')}
            />

            <div className="flex flex-col gap-2">
              {SIDE_HUB_LIST.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate('/admin/lokasi-hub')}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-white/[0.05] text-xs transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`h-2 w-2 rounded-full shrink-0 ${
                        item.tone === 'gold' ? 'bg-[#f5b700]' : 'bg-[#80ecff]'
                      }`}
                    />
                    <span className="font-medium text-[#e5e1e4] truncate">
                      {item.name}
                    </span>
                  </div>
                  <span className="font-mono font-semibold text-[#ffd88a] whitespace-nowrap shrink-0 tabular-nums">
                    {item.slots}
                  </span>
                </button>
              ))}
            </div>
          </GlassCard>

          {/* Fleet Health & Telemetry Diagnostics */}
          <GlassCard elevation="low" className="p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MaterialIcon name="monitor_heart" className="text-[18px] text-[#80ecff]" />
                <h3 className="text-sm font-bold text-[#e5e1e4]">
                  Kesehatan Armada
                </h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#ffd88a]">
                Diagnostik OTA
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#201f21] border border-white/[0.05] flex items-center justify-between gap-3">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
                  Health Index
                </span>
                <p className="text-3xl font-bold text-[#80ecff] tabular-nums mt-0.5">
                  91.8
                  <span className="text-sm font-normal text-[#9c8f78]">/100</span>
                </p>
                <span className="text-xs text-[#d4c5ac]">
                  Kondisi Sangat Prima
                </span>
              </div>

              <div className="relative h-20 w-20 shrink-0">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-[#353437]"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                  />
                  <path
                    className="text-[#80ecff]"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeDasharray="92, 100"
                    strokeLinecap="round"
                    strokeWidth="3.5"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <MaterialIcon name="health_and_safety" className="text-[22px] text-[#80ecff]" />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <div className="flex justify-between text-xs mb-1.5 tabular-nums">
                  <span className="text-[#9c8f78]">Rerata Status Baterai (SOC)</span>
                  <span className="font-bold text-[#e5e1e4]">84%</span>
                </div>
                <ProgressGauge percentage={84} tone="gold" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1.5 tabular-nums">
                  <span className="text-[#9c8f78]">Integritas Rem &amp; Ban</span>
                  <span className="font-bold text-[#e5e1e4]">88%</span>
                </div>
                <ProgressGauge percentage={88} tone="cyan" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1.5 tabular-nums">
                  <span className="text-[#9c8f78]">Anomali Sensor &amp; BMS</span>
                  <span className="font-bold text-[#ffb4ab]">8.3%</span>
                </div>
                <ProgressGauge percentage={8.3} tone="error" />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#2a2a2c]/80 border border-white/[0.06] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-[#d4c5ac] min-w-0">
                <MaterialIcon name="system_update_alt" className="text-[18px] text-[#ffd88a] shrink-0" />
                <span className="truncate">Batch OTA v4.20.2 Siap</span>
              </div>
              <button
                type="button"
                onClick={handleDeployOta}
                disabled={otaDeploying}
                className="text-[11px] font-bold uppercase tracking-wider text-[#f5b700] hover:text-[#ffd88a] whitespace-nowrap shrink-0"
              >
                {otaDeploying ? 'Mengirim...' : 'Deploy All'}
              </button>
            </div>
          </GlassCard>
        </aside>
      </div>
    </div>
  );
};
