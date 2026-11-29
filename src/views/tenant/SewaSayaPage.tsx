'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AdvancedMarker, MapCameraChangedEvent } from '@vis.gl/react-google-maps';
import { GlassCard } from '../../components/ui/GlassCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ProgressGauge } from '../../components/ui/ProgressGauge';
import { ModalDialog } from '../../components/ui/FeedbackOverlays';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { VoltGoogleMap } from '../../components/shared/VoltGoogleMap';
import { formatRupiah } from '../../data/mockFleetData';
import { AppRoute, ScooterUnit } from '../../types/fleet';

const SCBD_CORRIDOR_CENTER = { lat: -6.22481, lng: 106.80912 };
const PACIFIC_PLACE_SWAP_HUB = { lat: -6.2241, lng: 106.80995 };

interface SewaSayaPageProps {
  activeRental: ScooterUnit | null;
  walletBalance: number;
  onFinishRental: () => void;
  onTopUpWallet: (amount: number) => void;
  onNavigate: (route: AppRoute) => void;
  onNotify: (title: string, description: string, variant?: 'gold' | 'cyan' | 'error' | 'success') => void;
}

export const SewaSayaPage: React.FC<SewaSayaPageProps> = ({
  activeRental,
  walletBalance,
  onFinishRental,
  onTopUpWallet,
  onNavigate,
  onNotify,
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(1 * 3600 + 24 * 60 + 17);
  const [isLocked, setIsLocked] = useState(false);
  const [finishModalOpen, setFinishModalOpen] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [topUpModalOpen, setTopUpModalOpen] = useState(false);
  const [radarCamera, setRadarCamera] = useState<{
    center: { lat: number; lng: number };
    zoom: number;
  }>({
    center: SCBD_CORRIDOR_CENTER,
    zoom: 15.6,
  });

  useEffect(() => {
    if (!activeRental) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [activeRental]);

  const formatTimer = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
  };

  const estimatedCost = Math.round(5000 + (elapsedSeconds / 60) * 386);

  const handleToggleLock = () => {
    const next = !isLocked;
    setIsLocked(next);
    onNotify(
      next ? 'Unit Terkunci Sementara' : 'Kunci Digital Dibuka',
      next
        ? `${activeRental?.model || 'Skuter'} berhasil dikunci via BLE/IoT.`
        : 'Motor siap kembali melanjutkan perjalanan.',
      next ? 'cyan' : 'gold'
    );
  };

  const handleCopyCoupon = (code: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    onNotify(
      `Kupon ${code} Disalin`,
      'Diskon 20% Weekend Ride siap digunakan pada penyewaan berikutnya.',
      'gold'
    );
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-5 max-w-[1440px] mx-auto w-full">
      {/* Greeting & VIP Gold Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#f5b700]">
            <span>Tenant Dashboard</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#f5b700]" />
            <span className="text-[#c8c5cc]">SCBD Tier 1</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#e5e1e4] mt-0.5 truncate">
            Halo, Rayhan Ardiansyah
          </h2>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f5b700]/15 border border-[#f5b700]/25 text-[#ffd88a] text-xs font-bold uppercase tracking-wider whitespace-nowrap shrink-0">
          <MaterialIcon name="workspace_premium" className="text-[16px] text-[#f5b700]" filled />
          <span>VIP Gold</span>
        </div>
      </div>

      {/* Live Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#1b1b1d] border border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#80ecff] animate-pulse" />
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#e5e1e4]">
            {activeRental ? 'UNIT AKTIF #SC-7821' : 'TIDAK ADA UNIT AKTIF'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[#80ecff] text-[11px] font-bold uppercase tracking-wider">
          <MaterialIcon name="hub" className="text-[16px]" />
          <span>SIGNAL ULTRA-FAST</span>
        </div>
      </div>

      {/* Responsive 12-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Main Hero Active Rental (7 cols on desktop) */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <AnimatePresence mode="wait">
            {activeRental ? (
              <motion.div
                key={`rental-${activeRental.id}`}
                initial={{ opacity: 0, y: 14, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.985 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <GlassCard elevation="base" glow="gold" className="p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <StatusBadge label="Sedang Berjalan" tone="gold" pulse />
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#e5e1e4] mt-2">
                    {activeRental.model}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#d4c5ac] mt-0.5">
                    Plat #SC-7821 · High Performance
                  </p>
                </div>
                <div className="h-11 w-11 rounded-xl bg-[#2a2a2c] border border-white/[0.08] flex items-center justify-center text-[#f5b700] shrink-0">
                  <MaterialIcon name="electric_scooter" className="text-[24px]" />
                </div>
              </div>

              {/* Scooter Preview Frame */}
              <div className="relative w-full h-52 sm:h-64 rounded-xl overflow-hidden bg-[#0e0e10] border border-white/[0.06]">
                <img
                  src={activeRental.image}
                  alt={activeRental.model}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 pointer-events-none" />
                <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#0e0e10]/85 backdrop-blur-md border border-white/[0.08] flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#80ecff]" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#80ecff]">
                    GPS LOCK
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-[#0e0e10]/85 backdrop-blur-md border border-white/[0.08] flex items-center gap-2">
                  <MaterialIcon name="speed" className="text-[18px] text-[#80ecff]" />
                  <span className="text-xs font-mono font-bold text-[#e5e1e4] tabular-nums">
                    {isLocked ? '0.0 KM/H (LOCKED)' : '24.6 KM/H'}
                  </span>
                </div>
              </div>

              {/* 3-Column Live Metrics */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="p-3 rounded-xl bg-[#2a2a2c] border border-white/[0.05] flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between text-[11px] text-[#d4c5ac]">
                    <span>Baterai</span>
                    <MaterialIcon name="battery_charging_90" className="text-[18px] text-[#f5b700]" />
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-bold text-[#e5e1e4] tabular-nums">
                      {activeRental.batterySoc}%
                    </p>
                    <span className="text-[11px] font-medium text-[#ffd88a]">
                      ~32 km
                    </span>
                  </div>
                  <ProgressGauge percentage={activeRental.batterySoc} tone="gold" />
                </div>

                <div className="p-3 rounded-xl bg-[#2a2a2c] border border-white/[0.05] flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between text-[11px] text-[#d4c5ac]">
                    <span>Durasi</span>
                    <MaterialIcon name="schedule" className="text-[18px] text-[#80ecff]" />
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-bold font-mono text-[#e5e1e4] tabular-nums">
                      {formatTimer(elapsedSeconds)}
                    </p>
                    <span className="text-[11px] font-medium text-[#80ecff]">
                      Aktif live
                    </span>
                  </div>
                  <ProgressGauge percentage={65} tone="cyan" />
                </div>

                <div className="p-3 rounded-xl bg-[#2a2a2c] border border-white/[0.05] flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between text-[11px] text-[#d4c5ac]">
                    <span>Estimasi</span>
                    <MaterialIcon name="payments" className="text-[18px] text-[#c8c5cc]" />
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-bold text-[#e5e1e4] tabular-nums whitespace-nowrap">
                      {(estimatedCost / 1000).toFixed(1)}k
                    </p>
                    <span className="text-[11px] font-medium text-[#d4c5ac]">
                      Rp 450/m
                    </span>
                  </div>
                  <ProgressGauge percentage={45} tone="emerald" />
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleToggleLock}
                  aria-label="Kunci Digital Unit"
                  className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 transition-all active:scale-95 border ${
                    isLocked
                      ? 'bg-[#00d4ec]/20 border-[#80ecff]/40 text-[#80ecff]'
                      : 'bg-[#2a2a2c] border-white/[0.08] text-[#f5b700] hover:bg-[#353437]'
                  }`}
                >
                  <MaterialIcon
                    name={isLocked ? 'lock' : 'lock_open'}
                    className="text-[20px]"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setFinishModalOpen(true)}
                  className="flex-1 h-12 rounded-xl bg-[#f5b700] hover:bg-[#fbbc0e] text-[#261a00] font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(245,183,0,0.28)] active:scale-[0.98] transition-all"
                >
                  <MaterialIcon name="flag_circle" className="text-[20px]" />
                  <span>Selesaikan Sewa</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSosModalOpen(true)}
                  aria-label="Bantuan Darurat SOS"
                  className="h-12 w-12 rounded-xl bg-[#93000a] hover:bg-[#b0000c] text-[#ffdad6] flex items-center justify-center shrink-0 active:scale-95 transition-all"
                >
                  <MaterialIcon name="e911_emergency" className="text-[22px]" filled />
                </button>
              </div>
                </GlassCard>
              </motion.div>
            ) : (
              <motion.div
                key="rental-empty"
                initial={{ opacity: 0, y: 14, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.985 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <GlassCard elevation="base" glow="gold" className="p-8 text-center flex flex-col items-center gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-[#2a2a2c] flex items-center justify-center text-[#f5b700]">
                    <MaterialIcon name="electric_scooter" className="text-[34px]" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#e5e1e4]">
                      Siap Memulai Perjalanan Baru?
                    </h3>
                    <p className="text-sm text-[#d4c5ac] mt-1 max-w-md mx-auto">
                      Anda tidak memiliki sesi penyewaan aktif saat ini. Pilih skuter listrik terdekat dari hub SCBD, Senayan, atau Bundaran HI.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/cari')}
                    className="px-6 py-3 rounded-xl bg-[#f5b700] hover:bg-[#fbbc0e] text-[#261a00] font-bold text-sm inline-flex items-center gap-2 shadow-lg active:scale-[0.97] transition-all"
                  >
                    <MaterialIcon name="search" className="text-[18px]" />
                    <span>Cari Skuter Tersedia</span>
                  </button>
                </GlassCard>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Promo Banner */}
          <GlassCard
            elevation="high"
            glow="gold"
            className="p-4 sm:p-5 bg-gradient-to-r from-[#2a2a2c] via-[#201f21] to-[#2a2a2c]"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[#ffd88a] text-[11px] font-bold uppercase tracking-wider">
                  <MaterialIcon name="celebration" className="text-[16px]" />
                  <span>Promo Khusus VIP</span>
                </div>
                <h4 className="text-base font-bold text-[#e5e1e4] mt-1">
                  Weekend Ride Diskon 20%
                </h4>
                <p className="text-xs text-[#d4c5ac] mt-0.5">
                  Gunakan kode kupon{' '}
                  <strong className="text-[#ffd88a] font-mono">WEEKENDVOLT</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyCoupon('WEEKENDVOLT')}
                className="px-4 py-2.5 rounded-xl bg-[#f5b700] hover:bg-[#fbbc0e] text-[#261a00] text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 active:scale-95 transition-all"
              >
                <span>Klaim</span>
                <MaterialIcon name="content_copy" className="text-[16px]" />
              </button>
            </div>
          </GlassCard>
        </div>

        {/* Right Column: Geofence Radar, Stats & Quick History */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Radar Geofence SCBD */}
          <GlassCard elevation="low" className="p-4 sm:p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MaterialIcon name="share_location" className="text-[18px] text-[#f5b700]" />
                <h3 className="text-sm font-bold text-[#e5e1e4]">
                  Radar Geofence SCBD
                </h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-md bg-[#2a2a2c] text-[10px] font-bold uppercase tracking-wider text-[#80ecff]">
                Zona Aman
              </span>
            </div>

            <div className="relative h-36 rounded-xl overflow-hidden bg-[#0e0e10] border border-white/[0.06]">
              <VoltGoogleMap
                id="tenant-radar-geofence-scbd"
                center={radarCamera.center}
                zoom={radarCamera.zoom}
                defaultCenter={SCBD_CORRIDOR_CENTER}
                defaultZoom={15.6}
                onCameraChanged={(ev: MapCameraChangedEvent) =>
                  setRadarCamera({
                    center: ev.detail.center,
                    zoom: ev.detail.zoom,
                  })
                }
                geofenceCircle={{
                  center: SCBD_CORRIDOR_CENTER,
                  radiusMeters: 160,
                  strokeColor: '#f5b700',
                  fillColor: '#f5b700',
                }}
              >
                <AdvancedMarker
                  position={SCBD_CORRIDOR_CENTER}
                  anchorLeft="50%"
                  anchorTop="50%"
                  zIndex={30}
                >
                  <div className="flex flex-col items-center pointer-events-none">
                    <div className="h-9 w-9 rounded-full bg-[#f5b700] text-[#261a00] flex items-center justify-center shadow-[0_0_16px_rgba(245,183,0,0.7)]">
                      <MaterialIcon name="navigation" className="text-[18px]" filled />
                    </div>
                    <span className="mt-1.5 px-2.5 py-0.5 rounded-full bg-[#0e0e10]/90 border border-white/[0.08] text-[10px] font-semibold uppercase tracking-wider text-[#e5e1e4] whitespace-nowrap">
                      SCBD Koridor 8
                    </span>
                  </div>
                </AdvancedMarker>

                <AdvancedMarker
                  position={PACIFIC_PLACE_SWAP_HUB}
                  anchorLeft="50%"
                  anchorTop="50%"
                  zIndex={20}
                  onClick={() =>
                    setRadarCamera({
                      center: PACIFIC_PLACE_SWAP_HUB,
                      zoom: 16.5,
                    })
                  }
                >
                  <div className="h-6 w-6 rounded-full bg-[#0e0e10]/90 border border-[#80ecff]/60 text-[#80ecff] flex items-center justify-center shadow-[0_0_10px_rgba(0,212,236,0.45)] cursor-pointer">
                    <MaterialIcon name="ev_station" className="text-[13px]" />
                  </div>
                </AdvancedMarker>
              </VoltGoogleMap>

              <span className="pointer-events-none absolute top-2.5 right-2.5 z-10 px-2.5 py-1 rounded-md bg-[#0e0e10]/85 border border-white/[0.06] text-[10px] text-[#d4c5ac] font-medium inline-flex items-center gap-1">
                <MaterialIcon name="security" className="text-[13px] text-[#80ecff]" />
                Perimeter Terkunci
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#201f21] border border-white/[0.05] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-9 w-9 rounded-lg bg-[#00d4ec]/15 text-[#80ecff] flex items-center justify-center shrink-0">
                  <MaterialIcon name="ev_station" className="text-[18px]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#e5e1e4] truncate">
                    Pacific Place Hub 2
                  </p>
                  <p className="text-[11px] text-[#80ecff] truncate">
                    350m · 6 Baterai Siap Swap
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRadarCamera({
                    center: PACIFIC_PLACE_SWAP_HUB,
                    zoom: 16.5,
                  });
                  onNotify(
                    'Rute ke Pacific Place Hub 2',
                    'Navigasi belokan demi belokan menuju Swap Station aktif (estimasi 2 menit).',
                    'cyan'
                  );
                }}
                className="px-3 py-1.5 rounded-lg bg-[#2a2a2c] hover:bg-[#353437] text-xs font-semibold text-[#e5e1e4] shrink-0"
              >
                Rute
              </button>
            </div>
          </GlassCard>

          {/* 2-Column Stats: Bulan Ini & VOLT Pay */}
          <div className="grid grid-cols-2 gap-3.5">
            <GlassCard elevation="low" className="p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-[#9c8f78]">
                <span className="text-[10px] font-bold uppercase tracking-wider">
                  Bulan Ini
                </span>
                <MaterialIcon name="eco" className="text-[18px] text-[#f5b700]" />
              </div>
              <div>
                <p className="text-xl font-bold text-[#e5e1e4] tabular-nums">
                  12 Trip
                </p>
                <p className="text-xs font-semibold text-[#ffd88a] mt-0.5 tabular-nums">
                  28.4 kg CO2 Hemat
                </p>
              </div>
              <span className="text-[11px] text-[#9c8f78]">
                Top 5% Eco-Commuter
              </span>
            </GlassCard>

            <GlassCard elevation="low" className="p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-[#9c8f78]">
                <span className="text-[10px] font-bold uppercase tracking-wider">
                  VOLT Pay
                </span>
                <MaterialIcon name="account_balance_wallet" className="text-[18px] text-[#80ecff]" />
              </div>
              <div>
                <p className="text-xl font-bold text-[#e5e1e4] tabular-nums">
                  {formatRupiah(walletBalance)}
                </p>
                <p className="text-[11px] text-[#c8c5cc] mt-0.5">Saldo aktif</p>
              </div>
              <button
                type="button"
                onClick={() => setTopUpModalOpen(true)}
                className="w-full py-1.5 rounded-lg bg-[#2a2a2c] hover:bg-[#353437] text-[#ffd88a] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <MaterialIcon name="add_circle" className="text-[16px]" />
                <span>Top Up</span>
              </button>
            </GlassCard>
          </div>

          {/* Last Trip Summary */}
          <GlassCard elevation="low" className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-[#e5e1e4]">
                Riwayat Trip Terakhir
              </h4>
              <button
                type="button"
                onClick={() => onNavigate('/riwayat')}
                className="text-xs font-semibold text-[#ffd88a] hover:underline"
              >
                Lihat Semua
              </button>
            </div>
            <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#201f21]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-9 w-9 rounded-lg bg-[#2a2a2c] flex items-center justify-center text-[#e5e1e4] shrink-0">
                  <MaterialIcon name="turn_sharp_right" className="text-[18px]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#e5e1e4] truncate">
                    Senopati ke FX Sudirman
                  </p>
                  <p className="text-[11px] text-[#9c8f78] tabular-nums">
                    Kemarin · 18 menit (4.2 km)
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-bold text-[#e5e1e4] tabular-nums">
                  Rp 12.800
                </p>
                <span className="text-[10px] font-semibold text-[#80ecff]">
                  Selesai
                </span>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Confirm Finish Trip Modal */}
      <ModalDialog
        open={finishModalOpen}
        title="Selesaikan Penyewaan Sekarang?"
        subtitle="Pastikan skuter terparkir rapi di dalam zona parkir resmi VOLT Hub."
        onClose={() => setFinishModalOpen(false)}
      >
        <div className="flex flex-col gap-4">
          <div className="p-4 rounded-xl bg-[#201f21] flex items-center justify-between text-sm">
            <span className="text-[#d4c5ac]">Total Biaya Trip</span>
            <span className="text-lg font-bold text-[#ffd88a] tabular-nums">
              {formatRupiah(estimatedCost)}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFinishModalOpen(false)}
              className="py-3 rounded-xl bg-[#2a2a2c] text-[#e5e1e4] text-xs font-bold uppercase tracking-wider"
            >
              Lanjut Berkendara
            </button>
            <button
              type="button"
              onClick={() => {
                setFinishModalOpen(false);
                onFinishRental();
              }}
              className="py-3 rounded-xl bg-[#f5b700] text-[#261a00] text-xs font-bold uppercase tracking-wider"
            >
              Konfirmasi &amp; Bayar
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* SOS Patrol Modal */}
      <ModalDialog
        open={sosModalOpen}
        title="Bantuan Darurat VOLT Patrol 24/7"
        subtitle="Tim tanggap darurat SCBD Lot 8 siap meluncur ke koordinat GPS Anda."
        onClose={() => setSosModalOpen(false)}
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-[#d4c5ac]">
            Kirim sinyal darurat jika mengalami kendala ban, rem, atau insiden di jalan. Estimasi kedatangan tim patroli: <strong className="text-[#e5e1e4]">4–6 menit</strong>.
          </p>
          <button
            type="button"
            onClick={() => {
              setSosModalOpen(false);
              onNotify(
                'Sinyal SOS Terkirim',
                'Tim Patroli SCBD Lot 8 sedang menuju titik GPS Anda sekarang.',
                'error'
              );
            }}
            className="w-full py-3 rounded-xl bg-[#93000a] text-[#ffdad6] font-bold text-xs uppercase tracking-wider"
          >
            Aktifkan Panggilan Patroli Sekarang
          </button>
        </div>
      </ModalDialog>

      {/* Top Up Wallet Modal */}
      <ModalDialog
        open={topUpModalOpen}
        title="Isi Saldo VOLT Pay"
        subtitle="Pilih nominal top-up instan via BCA Virtual Account atau QRIS."
        onClose={() => setTopUpModalOpen(false)}
      >
        <div className="grid grid-cols-3 gap-3">
          {[50000, 100000, 250000].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => {
                onTopUpWallet(amt);
                setTopUpModalOpen(false);
              }}
              className="py-3 px-2 rounded-xl bg-[#201f21] hover:bg-[#f5b700] hover:text-[#261a00] border border-white/[0.08] text-xs font-bold tabular-nums transition-colors"
            >
              + {formatRupiah(amt)}
            </button>
          ))}
        </div>
      </ModalDialog>
    </div>
  );
};
