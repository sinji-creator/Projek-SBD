'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GlassCard } from '../../components/ui/GlassCard';
import { DigitalInvoiceCard } from '../../components/shared/DigitalInvoiceCard';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { formatRupiah } from '../../data/mockFleetData';
import { AppRoute, TripRecord } from '../../types/fleet';

interface RiwayatNotaPageProps {
  trips: TripRecord[];
  onNavigate: (route: AppRoute) => void;
  onNotify: (title: string, description: string, variant?: 'gold' | 'cyan' | 'error' | 'success') => void;
}

export const RiwayatNotaPage: React.FC<RiwayatNotaPageProps> = ({
  trips,
  onNavigate,
  onNotify,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'Selesai' | 'Dibatalkan'>('all');
  const [expandedId, setExpandedId] = useState<string>(trips[0]?.id || '#TRX-9481');

  const filteredTrips = useMemo(() => {
    if (statusFilter === 'all') return trips;
    return trips.filter((t) => t.status === statusFilter);
  }, [trips, statusFilter]);

  const activeDesktopTrip =
    filteredTrips.find((t) => t.id === expandedId) || filteredTrips[0];

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-5 max-w-[1440px] mx-auto w-full">
      {/* Header & Top 3 KPI Summary */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#f5b700] animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#d4c5ac]">
              Telemetry Dashboard
            </span>
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffd88a]">
            Q4 AKUN VIP
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="rounded-2xl bg-[#2a2a2c] border border-white/[0.06] p-3.5 sm:p-5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <MaterialIcon name="done_all" className="text-[18px] text-[#f5b700]" />
              <span className="text-[10px] font-bold text-[#80ecff] whitespace-nowrap">
                +4 bln ini
              </span>
            </div>
            <div>
              <p className="text-xl sm:text-3xl font-bold text-[#e5e1e4] tabular-nums">
                24<span className="text-xs text-[#d4c5ac] ml-0.5">x</span>
              </p>
              <span className="text-[11px] text-[#d4c5ac] block truncate">
                Sewa Selesai
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#2a2a2c] border border-white/[0.06] p-3.5 sm:p-5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <MaterialIcon name="speed" className="text-[18px] text-[#00daf3]" />
              <span className="text-[10px] font-mono text-[#d4c5ac]">ODO</span>
            </div>
            <div>
              <p className="text-xl sm:text-3xl font-bold text-[#e5e1e4] tabular-nums">
                182<span className="text-xs text-[#80ecff] ml-0.5">km</span>
              </p>
              <span className="text-[11px] text-[#d4c5ac] block truncate">
                Total Jarak
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#2a2a2c] border border-white/[0.06] p-3.5 sm:p-5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <MaterialIcon name="account_balance_wallet" className="text-[18px] text-[#ffd88a]" />
              <span className="text-[10px] font-bold text-[#f5b700]">LUNAS</span>
            </div>
            <div>
              <p className="text-xl sm:text-3xl font-bold text-[#ffd88a] tabular-nums">
                740k
              </p>
              <span className="text-[11px] text-[#d4c5ac] block truncate">
                Total Biaya
              </span>
            </div>
          </div>
        </div>

        {/* Filter Control Bar */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              statusFilter === 'all'
                ? 'bg-[#f5b700] text-[#261a00]'
                : 'bg-[#2a2a2c] text-[#e5e1e4]'
            }`}
          >
            <MaterialIcon name="calendar_month" className="text-[16px]" />
            <span>30 Hari Terakhir</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setStatusFilter((prev) =>
                prev === 'all'
                  ? 'Selesai'
                  : prev === 'Selesai'
                  ? 'Dibatalkan'
                  : 'all'
              )
            }
            className="px-3.5 py-2 rounded-full bg-[#2a2a2c] hover:bg-[#353437] text-[#e5e1e4] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <MaterialIcon name="tune" className="text-[16px] text-[#80ecff]" />
            <span>
              {statusFilter === 'all' ? 'Semua Status' : `Status: ${statusFilter}`}
            </span>
            <MaterialIcon name="expand_more" className="text-[16px] text-[#9c8f78]" />
          </button>

          <button
            type="button"
            onClick={() => {
              window.print();
              onNotify(
                'Rekap Riwayat Siap Diunduh',
                'Gunakan dialog cetak browser untuk menyimpan riwayat perjalanan sebagai PDF.',
                'gold'
              );
            }}
            className="ml-auto px-3.5 py-2 rounded-full bg-[#1b1b1d] border border-white/[0.06] hover:bg-[#2a2a2c] text-[#d4c5ac] hover:text-[#e5e1e4] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <MaterialIcon name="download" className="text-[16px] text-[#ffd88a]" />
            <span>Unduh PDF</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Trip Cards Feed */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {filteredTrips.map((trip, index) => {
            const isExpanded = expandedId === trip.id;
            const isCancelled = trip.status === 'Dibatalkan';
            const isFeatured = index === 0 && !isCancelled;
            const isUrbanCruise = trip.scooterModel.toLowerCase().includes('urban');

            if (isFeatured) {
              return (
                <div
                  key={trip.id}
                  onClick={() => setExpandedId(trip.id)}
                  className="cursor-pointer rounded-2xl bg-[#201f21] border border-[#f5b700]/35 overflow-hidden shadow-xl"
                >
                  {/* Electric Gold Banner Header */}
                  <div className="bg-[#f5b700] text-[#261a00] p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-[#0e0e10] text-[#f5b700] flex items-center justify-center shrink-0">
                          <MaterialIcon name="electric_scooter" className="text-[22px]" />
                        </div>
                        <div>
                          <h3 className="text-sm sm:text-base font-bold">
                            {trip.scooterModel}
                          </h3>
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-80">
                            TRIP ID {trip.id}
                          </span>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0e0e10]/90 text-[#ffd88a] text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Selesai
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 tabular-nums">
                      <div>
                        <span className="block text-[10px] uppercase opacity-75">
                          Waktu Mulai
                        </span>
                        <span className="text-base font-bold">
                          {trip.originTime}
                        </span>
                      </div>
                      <div className="px-3 py-1 rounded-lg bg-[#0e0e10]/15 text-xs font-bold inline-flex items-center gap-1.5">
                        <MaterialIcon name="timelapse" className="text-[15px]" />
                        <span>{trip.durationLabel}</span>
                      </div>
                      <div className="text-right">
                        <span className="block text-[10px] uppercase opacity-75">
                          Total Jarak
                        </span>
                        <span className="text-base font-bold">
                          {trip.distanceKm} KM
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Route Waypoints */}
                  <div className="p-4 bg-[#2a2a2c] flex flex-col gap-3">
                    <div className="flex items-center justify-between text-xs text-[#d4c5ac]">
                      <span>{trip.dateLabel}</span>
                      <span className="text-[#80ecff] font-semibold inline-flex items-center gap-1">
                        <MaterialIcon name="format_image_left" className="text-[14px]" />
                        Asuransi Tercover
                      </span>
                    </div>

                    <div className="relative pl-6 flex flex-col gap-3">
                      <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-[#353437]" />
                      <div className="relative flex items-center justify-between gap-2">
                        <span className="absolute -left-6 h-2.5 w-2.5 rounded-full bg-[#f5b700]" />
                        <div className="min-w-0">
                          <span className="block text-[10px] uppercase text-[#9c8f78]">
                            Titik Jemput
                          </span>
                          <p className="text-xs sm:text-sm font-semibold text-[#e5e1e4] truncate">
                            {trip.originHub}
                          </p>
                        </div>
                        <span className="text-xs font-mono text-[#d4c5ac] shrink-0">
                          {trip.originTime.replace(' WIB', '')}
                        </span>
                      </div>
                      <div className="relative flex items-center justify-between gap-2">
                        <span className="absolute -left-6 h-2.5 w-2.5 rounded-full bg-emerald-400" />
                        <div className="min-w-0">
                          <span className="block text-[10px] uppercase text-[#9c8f78]">
                            Titik Selesai
                          </span>
                          <p className="text-xs sm:text-sm font-semibold text-[#e5e1e4] truncate">
                            {trip.destinationHub}
                          </p>
                        </div>
                        <span className="text-xs font-mono text-[#d4c5ac] shrink-0">
                          {trip.destinationTime.replace(' WIB', '')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mobile inline expanded receipt */}
                  <div className="lg:hidden p-4 bg-[#0e0e10] flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#e5e1e4] inline-flex items-center gap-1.5">
                        <MaterialIcon name="receipt_long" className="text-[18px] text-[#ffd88a]" />
                        Rincian Nota Digital
                      </span>
                      <span className="text-[11px] font-bold uppercase text-[#ffd88a]">
                        {trip.paymentMethod}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5 text-xs text-[#d4c5ac]">
                      {trip.lineItems.map((item, i) => (
                        <div
                          key={i}
                          className={`flex justify-between gap-2 ${
                            item.isDiscount ? 'text-[#80ecff]' : ''
                          }`}
                        >
                          <span className="truncate inline-flex items-center gap-1">
                            {item.isDiscount && (
                              <MaterialIcon name="local_offer" className="text-[14px]" />
                            )}
                            {item.label}
                          </span>
                          <span className="font-mono text-[#e5e1e4] whitespace-nowrap tabular-nums">
                            {formatRupiah(item.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="p-3 rounded-xl bg-[#2a2a2c] flex items-center justify-between">
                      <div>
                        <span className="block text-[10px] uppercase text-[#d4c5ac]">
                          Total Pembayaran
                        </span>
                        <span className="text-[11px] font-bold text-emerald-400 inline-flex items-center gap-1">
                          <MaterialIcon name="check_circle" className="text-[14px]" filled /> TERBAYAR LUNAS
                        </span>
                      </div>
                      <span className="text-xl font-bold font-mono text-[#ffd88a] tabular-nums">
                        {formatRupiah(trip.totalAmount)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.print();
                        }}
                        className="py-2.5 rounded-xl bg-[#2a2a2c] text-[#e5e1e4] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                      >
                        <MaterialIcon name="picture_as_pdf" className="text-[16px] text-[#ffd88a]" />
                        <span>Unduh Nota</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate('/cari');
                        }}
                        className="py-2.5 rounded-xl bg-[#f5b700] text-[#261a00] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                      >
                        <MaterialIcon name="replay" className="text-[16px]" />
                        <span>Sewa Lagi</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <GlassCard
                key={trip.id}
                elevation="base"
                className={`p-4 flex flex-col gap-3 ${
                  isExpanded ? 'border-[#f5b700]/50' : ''
                } ${isCancelled ? 'opacity-80' : ''}`}
              >
                <div
                  onClick={() => setExpandedId(trip.id)}
                  className="cursor-pointer flex items-start justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isCancelled
                          ? 'bg-[#2a2a2c] text-[#ffb4ab]'
                          : isUrbanCruise
                          ? 'bg-[#00d4ec]/15 text-[#80ecff]'
                          : 'bg-[#2a2a2c] text-[#f5b700]'
                      }`}
                    >
                      <MaterialIcon
                        name={
                          isCancelled
                            ? 'cancel'
                            : isUrbanCruise
                            ? 'pedal_bike'
                            : 'electric_scooter'
                        }
                        className="text-[20px]"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#e5e1e4] truncate">
                        {trip.scooterModel}
                      </h3>
                      <span className="text-[11px] font-mono text-[#d4c5ac]">
                        TRIP {trip.id} · {trip.dateLabel}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold font-mono text-[#ffd88a] tabular-nums whitespace-nowrap">
                      {formatRupiah(trip.totalAmount)}
                    </p>
                    <span
                      className={`text-[10px] font-bold uppercase ${
                        isCancelled ? 'text-[#ffb4ab]' : 'text-emerald-400'
                      }`}
                    >
                      {isCancelled ? 'Dibatalkan' : 'Lunas'}
                    </span>
                  </div>
                </div>

                {isCancelled ? (
                  <div className="p-2.5 rounded-xl bg-[#93000a]/25 text-xs text-[#e5e1e4] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5">
                      <MaterialIcon name="info" className="text-[16px] text-[#ffb4ab] shrink-0" />
                      Bebas penalti pembatalan &lt; 3 menit
                    </span>
                    <span className="font-mono text-[11px] text-[#d4c5ac]">
                      0 km
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="p-2.5 rounded-xl bg-[#1b1b1d] flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#e5e1e4] truncate inline-flex items-center gap-1.5">
                        <MaterialIcon name="near_me" className="text-[15px] text-[#f5b700] shrink-0" />
                        <span className="truncate">
                          {trip.originHub} ➔ {trip.destinationHub}
                        </span>
                      </span>
                      <span className="font-mono text-[#d4c5ac] whitespace-nowrap shrink-0 tabular-nums">
                        {trip.durationLabel} · {trip.distanceKm} km
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? '' : trip.id)
                        }
                        className="flex-1 py-2 px-3 rounded-xl bg-[#2a2a2c] hover:bg-[#353437] text-xs font-semibold text-[#e5e1e4] inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <span>{isExpanded ? 'Tutup Nota' : 'Lihat Nota'}</span>
                        <MaterialIcon
                          name="expand_more"
                          className={`text-[16px] transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('/cari')}
                        className="py-2 px-4 rounded-xl bg-[#353437] hover:bg-[#f5b700] text-[#f5b700] hover:text-[#261a00] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <MaterialIcon name="bolt" className="text-[16px]" filled />
                        <span>Sewa Lagi</span>
                      </button>
                    </div>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="lg:hidden overflow-hidden"
                        >
                          <div className="mt-1 p-3 rounded-xl bg-[#0e0e10] border border-white/[0.06] flex flex-col gap-2 text-xs">
                            {trip.lineItems.map((item, i) => (
                              <div key={i} className="flex justify-between gap-2">
                                <span className="text-[#d4c5ac]">{item.label}</span>
                                <span className="font-mono text-[#e5e1e4] whitespace-nowrap tabular-nums">
                                  {formatRupiah(item.amount)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                )}
              </GlassCard>
            );
          })}

          {/* 24/7 Concierge Banner */}
          <GlassCard elevation="high" className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 rounded-full bg-[#ffd88a]/15 text-[#ffd88a] flex items-center justify-center shrink-0">
                <MaterialIcon name="support_agent" className="text-[20px]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#e5e1e4] truncate">
                  Kendala Tagihan Trip?
                </p>
                <p className="text-xs text-[#d4c5ac] truncate">
                  Hubungi VOLT Concierge Prioritas 24/7
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onNotify(
                  'VOLT Concierge Terhubung',
                  'Tiket bantuan prioritas VIP #VIP-904 dibuka. Agen kami akan menghubungi Anda.',
                  'cyan'
                )
              }
              className="px-4 py-2 rounded-xl bg-[#f5b700] hover:bg-[#fbbc0e] text-[#261a00] text-xs font-bold shrink-0"
            >
              Bantuan
            </button>
          </GlassCard>
        </div>

        {/* Desktop Right Side: Full Digital Invoice Preview */}
        <div className="hidden lg:block lg:col-span-6 sticky top-24">
          <AnimatePresence mode="wait">
            {activeDesktopTrip && (
              <motion.div
                key={activeDesktopTrip.id}
                initial={{ opacity: 0, y: 14, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.985 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <DigitalInvoiceCard
                  trip={activeDesktopTrip}
                  compact
                  onPrint={() => window.print()}
                  onResendEmail={(trip) =>
                    onNotify(
                      'Nota Terkirim',
                      `Salinan nota ${trip.invoiceNo} dikirim ke ${trip.customerEmail}.`,
                      'success'
                    )
                  }
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
