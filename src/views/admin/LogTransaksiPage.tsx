'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GlassCard } from '../../components/ui/GlassCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DigitalInvoiceCard } from '../../components/shared/DigitalInvoiceCard';
import { ModalDialog } from '../../components/ui/FeedbackOverlays';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { formatRupiah } from '../../data/mockFleetData';
import { ScooterUnit, TripRecord } from '../../types/fleet';

interface LogTransaksiPageProps {
  selectedUnit: ScooterUnit;
  trips: TripRecord[];
  onBackToFleet: () => void;
  onNotify: (title: string, description: string, variant?: 'gold' | 'cyan' | 'error' | 'success') => void;
}

export const LogTransaksiPage: React.FC<LogTransaksiPageProps> = ({
  selectedUnit,
  trips,
  onBackToFleet,
  onNotify,
}) => {
  const [selectedTripId, setSelectedTripId] = useState<string>(trips[0]?.id || '#TRX-9481');
  const [auditModalTrip, setAuditModalTrip] = useState<TripRecord | null>(null);

  const selectedTrip =
    trips.find((t) => t.id === selectedTripId) || trips[0];

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6 max-w-[1720px] mx-auto w-full">
      {/* Top Action & Telemetry Sync Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToFleet}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#d4c5ac] hover:text-[#ffd88a] transition-colors group"
        >
          <MaterialIcon
            name="arrow_back"
            className="text-[18px] group-hover:-translate-x-0.5 transition-transform"
          />
          <span>Kembali ke Daftar Armada</span>
        </button>

        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9c8f78]">
            Telemetry Sync:
          </span>
          <StatusBadge label="LIVE 4G LTE" tone="gold" pulse />
        </div>
      </div>

      {/* Hero Unit Inspection Banner */}
      <GlassCard elevation="low" glow="gold" className="p-5 sm:p-6">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-[#201f21] border border-white/[0.08] flex items-center justify-center shrink-0">
              <MaterialIcon name="electric_scooter" className="text-[36px] text-[#f5b700]" />
              <span className="absolute -bottom-1.5 -right-1.5 px-2 py-0.5 rounded-md bg-[#353437] text-[#ffd88a] text-[10px] font-mono font-bold">
                GT-X
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#e5e1e4]">
                  {selectedUnit.model}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#2a2a2c] text-[#d4c5ac] text-xs font-mono font-semibold whitespace-nowrap">
                  {selectedUnit.id}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#f5b700]/15 text-[#ffd88a] text-xs font-mono font-semibold whitespace-nowrap">
                  Plat: {selectedUnit.plate}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#d4c5ac]">
                <span className="inline-flex items-center gap-1.5">
                  <MaterialIcon name="location_on" className="text-[16px] text-[#9c8f78] shrink-0" />
                  <span>
                    Hub Pangkalan:{' '}
                    <strong className="text-[#e5e1e4] font-semibold">
                      SCBD Lot 8 Central Station
                    </strong>
                  </span>
                </span>
                <span className="text-[#9c8f78] hidden sm:inline">•</span>
                <span className="whitespace-nowrap">
                  Slot Bay:{' '}
                  <strong className="text-[#e5e1e4] font-semibold">
                    {selectedUnit.dockBay || 'Bay #A-04'}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* 3 Telemetry Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 shrink-0">
            <div className="rounded-xl bg-[#201f21] border border-white/[0.06] px-4 py-3 flex flex-col justify-center">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
                Status Operasi
              </span>
              <div className="mt-1.5 flex items-center gap-2 whitespace-nowrap">
                <span className="h-2 w-2 rounded-full bg-[#f5b700] animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#ffd88a]">
                  {selectedUnit.status === 'in-use'
                    ? 'Sedang Digunakan'
                    : selectedUnit.status === 'standby'
                    ? 'Siap Sewa'
                    : 'Perlu Servis'}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-[#201f21] border border-white/[0.06] px-4 py-3 flex flex-col justify-center">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
                Kapasitas Baterai
              </span>
              <div className="mt-1.5 flex items-center gap-1.5 whitespace-nowrap tabular-nums">
                <MaterialIcon name="bolt" className="text-[18px] text-[#80ecff]" filled />
                <span className="text-base font-bold text-[#e5e1e4]">
                  {selectedUnit.batterySoc}%
                </span>
                <span className="text-xs text-[#d4c5ac]">
                  (~{selectedUnit.estRangeKm} km)
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-[#201f21] border border-white/[0.06] px-4 py-3 flex flex-col justify-center">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
                Odometer Total
              </span>
              <div className="mt-1.5 flex items-center gap-1.5 whitespace-nowrap tabular-nums">
                <MaterialIcon name="speed" className="text-[18px] text-[#c8c5cc]" />
                <span className="text-base font-bold text-[#e5e1e4]">
                  {selectedUnit.odometerKm.toLocaleString('id-ID')}
                </span>
                <span className="text-xs text-[#d4c5ac]">km</span>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Main Split Layout: Rental History (5 cols) + Official Receipt (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Rental Logs */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MaterialIcon name="history" className="text-[20px] text-[#f5b700]" />
              <h2 className="text-base font-bold text-[#e5e1e4]">
                Log Peminjaman Kendaraan Ini
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-[#201f21] text-[11px] font-semibold text-[#d4c5ac] whitespace-nowrap">
              36 Total Transaksi
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {trips.slice(0, 3).map((trip) => {
              const isSelected = trip.id === selectedTrip.id;
              return (
                <button
                  key={trip.id}
                  type="button"
                  onClick={() => setSelectedTripId(trip.id)}
                  className={`text-left w-full rounded-2xl p-4 sm:p-5 transition-all border ${
                    isSelected
                      ? 'bg-[#201f21] border-[#f5b700]/45 shadow-[0_8px_24px_-6px_rgba(245,183,0,0.18)]'
                      : 'bg-[#1b1b1d] border-white/[0.05] hover:bg-[#201f21]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-mono font-bold uppercase tracking-wider ${
                        isSelected ? 'text-[#ffd88a]' : 'text-[#d4c5ac]'
                      }`}
                    >
                      Trip {trip.id}
                    </span>
                    <StatusBadge
                      label={isSelected ? 'Terpilih' : trip.status}
                      tone={isSelected ? 'gold' : 'neutral'}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          isSelected
                            ? 'bg-[#2a2a2c] text-[#ffd88a]'
                            : 'bg-[#353437] text-[#d4c5ac]'
                        }`}
                      >
                        {trip.customerInitials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#e5e1e4] truncate">
                          {trip.customerName}
                        </p>
                        <p className="text-[11px] text-[#d4c5ac] truncate">
                          {trip.customerTier}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p
                        className={`text-base font-bold whitespace-nowrap tabular-nums ${
                          isSelected ? 'text-[#ffd88a]' : 'text-[#e5e1e4]'
                        }`}
                      >
                        {formatRupiah(trip.totalAmount)}
                      </p>
                      <p className="text-[11px] text-[#9c8f78] whitespace-nowrap">
                        Lunas · {trip.paymentMethod.split(' ')[0]}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#0e0e10]/70 text-xs text-[#d4c5ac] tabular-nums">
                    <div className="flex items-center gap-1.5">
                      <MaterialIcon name="schedule" className="text-[15px] text-[#9c8f78]" />
                      <span>{trip.durationLabel}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MaterialIcon name="near_me" className="text-[15px] text-[#9c8f78]" />
                      <span>{trip.distanceKm} km</span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-col gap-1 text-xs">
                    <div className="flex items-center gap-2 text-[#e5e1e4]">
                      <span
                        className={`h-2 w-2 rounded-full shrink-0 ${
                          isSelected ? 'bg-[#f5b700]' : 'bg-[#c8c5cc]'
                        }`}
                      />
                      <span className="truncate">
                        {trip.originHub} ({trip.originTime})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[#9c8f78] pl-4">
                      <span>↓</span>
                      <span className="truncate">
                        {trip.destinationHub} ({trip.destinationTime})
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-white/[0.05] flex items-center justify-between text-[11px]">
                    <span className="text-[#9c8f78]">
                      {trip.dateLabel} · {trip.status}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-bold uppercase tracking-wider ${
                        isSelected ? 'text-[#ffd88a]' : 'text-[#d4c5ac]'
                      }`}
                    >
                      <span>Lihat Nota</span>
                      <MaterialIcon name="arrow_forward" className="text-[14px]" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Motor Temp & Battery Sparkline */}
          <GlassCard elevation="low" className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9c8f78]">
                Status Baterai &amp; Suhu Motor
              </span>
              <span className="text-xs font-semibold text-[#80ecff]">
                Normal (32°C)
              </span>
            </div>
            <div className="h-12 w-full">
              <svg
                className="w-full h-12 text-[#f5b700]"
                fill="none"
                preserveAspectRatio="none"
                viewBox="0 0 300 40"
              >
                <path
                  d="M0 35 L40 30 L80 32 L120 20 L160 25 L200 15 L240 18 L280 8 L300 12"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                />
                <path
                  d="M0 35 L40 30 L80 32 L120 20 L160 25 L200 15 L240 18 L280 8 L300 12 L300 40 L0 40 Z"
                  fill="currentColor"
                  fillOpacity="0.1"
                />
              </svg>
            </div>
            <div className="flex items-center justify-between text-xs text-[#d4c5ac] tabular-nums">
              <span>Efisiensi Motor: 96.8%</span>
              <span>Regen Braking: +1.2 kWh</span>
            </div>
          </GlassCard>
        </div>

        {/* Right Column: Official Digital Receipt */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MaterialIcon name="receipt" className="text-[20px] text-[#f5b700]" />
              <h2 className="text-base font-bold text-[#e5e1e4]">
                Faktur Digital &amp; Rincian Transaksi
              </h2>
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#ffd88a]">
              Status: Validated
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedTrip.id}
              initial={{ opacity: 0, y: 14, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.985 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <DigitalInvoiceCard
                trip={selectedTrip}
                onPrint={() => {
                  window.print();
                  onNotify(
                    'Siap Mencetak Nota PDF',
                    `Dokumen faktur ${selectedTrip.invoiceNo} diformat untuk pencetakan atau simpan PDF.`,
                    'gold'
                  );
                }}
                onResendEmail={(trip) =>
                  onNotify(
                    'Nota Terkirim ke Email',
                    `Salinan faktur ${trip.invoiceNo} telah dikirim ke ${trip.customerEmail}.`,
                    'success'
                  )
                }
                onAudit={(trip) => setAuditModalTrip(trip)}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Audit Compliance Modal */}
      <ModalDialog
        open={Boolean(auditModalTrip)}
        title="Audit Trail Transaksi Terverifikasi"
        subtitle={auditModalTrip ? `${auditModalTrip.invoiceNo} · ${auditModalTrip.id}` : ''}
        onClose={() => setAuditModalTrip(null)}
      >
        {auditModalTrip && (
          <div className="flex flex-col gap-4 text-sm">
            <div className="p-4 rounded-xl bg-[#201f21] border border-white/[0.06] flex items-center gap-3">
              <MaterialIcon name="verified_user" className="text-[30px] text-emerald-400 shrink-0" />
              <div>
                <p className="font-semibold text-[#e5e1e4]">
                  Integritas Hash SHA-256 Tervalidasi
                </p>
                <p className="text-xs text-[#9c8f78] mt-0.5">
                  Diarsip pada server audit compliance #AUD-8829 tanpa anomali tarif.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#131315]">
                <span className="text-[#9c8f78] block">Penyewa</span>
                <span className="font-semibold text-[#e5e1e4] mt-0.5 block">
                  {auditModalTrip.customerName}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#131315]">
                <span className="text-[#9c8f78] block">Total Settlement</span>
                <span className="font-bold text-[#ffd88a] mt-0.5 block tabular-nums">
                  {formatRupiah(auditModalTrip.totalAmount)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAuditModalTrip(null)}
              className="w-full py-2.5 rounded-xl bg-[#f5b700] text-[#261a00] font-bold text-xs uppercase tracking-wider"
            >
              Tutup Laporan Audit
            </button>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
