'use client';

import React from 'react';
import { formatRupiah } from '../../data/mockFleetData';
import { TripRecord } from '../../types/fleet';
import { MaterialIcon } from '../ui/MaterialIcon';

interface DigitalInvoiceCardProps {
  trip: TripRecord;
  onPrint?: () => void;
  onResendEmail?: (trip: TripRecord) => void;
  onAudit?: (trip: TripRecord) => void;
  compact?: boolean;
}

export const DigitalInvoiceCard: React.FC<DigitalInvoiceCardProps> = ({
  trip,
  onPrint,
  onResendEmail,
  onAudit,
  compact = false,
}) => {
  const isCancelled = trip.status === 'Dibatalkan';

  return (
    <div className="flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-2xl bg-[#201f21] border border-white/[0.08] p-5 sm:p-7 shadow-2xl flex flex-col gap-6">
        {/* Subtle PAID Watermark matching screenshot */}
        {!isCancelled && (
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-16 right-8 -rotate-12 border-[3px] border-[#f5b700]/15 rounded-xl px-4 py-1 text-2xl sm:text-3xl font-black tracking-[0.22em] text-[#f5b700]/10"
          >
            PAID
          </div>
        )}

        {/* Top Brand & Verification Banner */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/[0.06]">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-xl bg-[#f5b700] text-[#261a00] flex items-center justify-center shadow-[0_0_20px_rgba(245,183,0,0.25)] shrink-0">
              <MaterialIcon name="electric_scooter" className="text-[26px]" filled />
            </div>
            <div>
              <h3 className="text-lg font-bold tracking-tight text-[#e5e1e4]">
                VOLT MOBILITY
              </h3>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#ffd88a]">
                PT Rekadaya Mobilitas Listrik
              </p>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap shrink-0 ${
              isCancelled
                ? 'bg-[#93000a]/40 text-[#ffb4ab] border border-[#ffb4ab]/25'
                : 'bg-[#f5b700]/15 text-[#ffd88a] border border-[#f5b700]/30'
            }`}
          >
            <MaterialIcon
              name={isCancelled ? 'cancel' : 'verified'}
              className="text-[16px]"
              filled
            />
            <span>{isCancelled ? 'DIBATALKAN (0 PENALTI)' : 'LUNAS (VERIFIED)'}</span>
          </div>
        </div>

        {/* Metadata Grid - clean non-wrapping alignment */}
        <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-xl bg-[#1b1b1d] border border-white/[0.05]">
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
              No. Referensi
            </span>
            <span className="mt-1 block text-xs font-mono font-semibold text-[#e5e1e4] truncate">
              {trip.invoiceNo}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
              Waktu Transaksi
            </span>
            <span className="mt-1 block text-xs text-[#e5e1e4] tabular-nums">
              {trip.dateLabel}, {trip.destinationTime}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
              Metode Pembayaran
            </span>
            <span className="mt-1 block text-xs font-medium text-[#e5e1e4] truncate">
              {trip.paymentMethod}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
              ID Kendaraan
            </span>
            <span className="mt-1 block text-xs font-mono font-semibold text-[#ffd88a] truncate">
              {trip.scooterId}
            </span>
          </div>
        </div>

        {/* Customer Profile Block */}
        {!compact && (
          <div className="relative z-10 flex flex-col gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9c8f78]">
              Profil Peminjam Terverifikasi
            </span>
            <div className="p-4 rounded-xl bg-[#1b1b1d] border border-white/[0.05] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-full bg-[#353437] text-[#ffd88a] font-bold text-sm flex items-center justify-center shrink-0">
                  {trip.customerInitials}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#e5e1e4] truncate">
                    {trip.customerName}
                  </p>
                  <p className="text-xs text-[#d4c5ac] truncate">
                    {trip.customerEmail}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6 shrink-0">
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
                    VOLT User ID
                  </span>
                  <span className="text-xs font-mono font-semibold text-[#e5e1e4] whitespace-nowrap">
                    {trip.customerUserId}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
                    No. KTP Terenkripsi
                  </span>
                  <span className="text-xs font-mono font-semibold text-[#e5e1e4] whitespace-nowrap">
                    {trip.customerKtpMasked}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cost Breakdown Table */}
        <div className="relative z-10 flex flex-col gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9c8f78]">
            Rincian Komponen Biaya Perjalanan
          </span>
          <div className="rounded-xl bg-[#1b1b1d] border border-white/[0.05] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#2a2a2c]/70 text-[#9c8f78] text-[10px] font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-2.5 px-4">Deskripsi Tarif</th>
                    <th className="py-2.5 px-4 text-center whitespace-nowrap">
                      Durasi / Satuan
                    </th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">
                      Jumlah
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] text-sm">
                  {trip.lineItems.map((item, idx) => (
                    <tr
                      key={idx}
                      className={`hover:bg-white/[0.02] transition-colors ${
                        item.isDiscount ? 'text-[#ffd88a]' : 'text-[#e5e1e4]'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <p className="font-medium text-xs sm:text-sm">
                          {item.label}
                        </p>
                        <p
                          className={`text-xs mt-0.5 ${
                            item.isDiscount
                              ? 'text-[#ffd88a]/75'
                              : 'text-[#9c8f78]'
                          }`}
                        >
                          {item.description}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-center text-xs font-mono text-[#d4c5ac] whitespace-nowrap">
                        {item.quantity}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-xs sm:text-sm whitespace-nowrap tabular-nums">
                        {formatRupiah(item.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Grand Total Strip */}
            <div className="p-4 bg-[#2a2a2c]/90 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
                  Total Pembayaran Bersih
                </span>
                <span className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                  <MaterialIcon name="check_circle" className="text-[15px]" filled />
                  {isCancelled
                    ? 'Tidak Ada Penagihan'
                    : `Auto-Debited · ${trip.paymentMethod}`}
                </span>
              </div>
              <span className="text-2xl sm:text-3xl font-bold tracking-tight text-[#ffd88a] whitespace-nowrap tabular-nums">
                {formatRupiah(trip.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Barcode & Legal Note */}
        <div className="relative z-10 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col">
            <div className="flex items-center gap-1 h-6">
              {[4, 2, 6, 2, 4, 8, 2, 6, 4, 2, 5, 2, 4].map((w, i) => (
                <span
                  key={i}
                  className="h-6 bg-[#e5e1e4] rounded-[1px]"
                  style={{ width: `${w}px` }}
                />
              ))}
            </div>
            <span className="text-[10px] font-mono text-[#9c8f78] tracking-widest mt-1.5">
              {trip.barcodeCode}
            </span>
          </div>
          <p className="text-xs text-[#9c8f78] sm:text-right max-w-xs">
            Bukti transaksi sah yang diterbitkan secara otomatis oleh sistem
            VOLT Fleet Controller.
          </p>
        </div>
      </div>

      {/* Action Command Buttons */}
      {(onPrint || onResendEmail || onAudit) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 no-print">
          {onPrint && (
            <button
              type="button"
              onClick={onPrint}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#f5b700] hover:bg-[#fbbc0e] text-[#261a00] text-xs font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(245,183,0,0.25)] active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <MaterialIcon name="print" className="text-[18px]" />
              <span>Cetak Nota (PDF)</span>
            </button>
          )}
          {onResendEmail && (
            <button
              type="button"
              onClick={() => onResendEmail(trip)}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-white/[0.08] text-[#e5e1e4] text-xs font-semibold uppercase tracking-wider active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <MaterialIcon name="mail" className="text-[18px] text-[#ffd88a]" />
              <span>Kirim Ulang Email</span>
            </button>
          )}
          {onAudit && (
            <button
              type="button"
              onClick={() => onAudit(trip)}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-white/[0.08] text-[#e5e1e4] text-xs font-semibold uppercase tracking-wider active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <MaterialIcon name="history_edu" className="text-[18px] text-[#80ecff]" />
              <span>Audit Transaksi</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
