'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { GlassCard } from '../../components/ui/GlassCard';
import { ProgressGauge } from '../../components/ui/ProgressGauge';
import { ToggleSwitch } from '../../components/ui/ToggleSwitch';
import { ModalDialog } from '../../components/ui/FeedbackOverlays';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { ASSETS, formatRupiah } from '../../data/mockFleetData';

interface AkunProfilPageProps {
  walletBalance: number;
  onTopUpWallet: (amount: number) => void;
  onNotify: (title: string, description: string, variant?: 'gold' | 'cyan' | 'error' | 'success') => void;
}

export const AkunProfilPage: React.FC<AkunProfilPageProps> = ({
  walletBalance,
  onTopUpWallet,
  onNotify,
}) => {
  const [speedMode, setSpeedMode] = useState<'eco' | 'urban' | 'apex'>('eco');
  const [notify15Min, setNotify15Min] = useState(true);
  const [biometricUnlock, setBiometricUnlock] = useState(true);
  const [geofenceAlarm, setGeofenceAlarm] = useState(true);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [qrisOpen, setQrisOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const [transferRecipient, setTransferRecipient] = useState('#USR-5410-B2');
  const [transferAmount, setTransferAmount] = useState(25000);

  const speedLabel = {
    eco: 'Mode Eco (20 km/jam)',
    urban: 'Mode Urban (25 km/jam)',
    apex: 'Mode Apex (35 km/jam)',
  }[speedMode];

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferRecipient.trim()) {
      onNotify('ID Tujuan Kosong', 'Masukkan VOLT User ID tujuan terlebih dahulu.', 'error');
      return;
    }
    if (transferAmount <= 0 || transferAmount > walletBalance) {
      onNotify('Saldo Tidak Mencukupi', 'Periksa nominal transfer agar tidak melebihi saldo aktif.', 'error');
      return;
    }
    onTopUpWallet(-transferAmount);
    setTransferOpen(false);
    onNotify(
      'Transfer Saldo Berhasil',
      `Sebesar ${formatRupiah(transferAmount)} berhasil dikirim ke ${transferRecipient}.`,
      'success'
    );
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-6 max-w-[1440px] mx-auto w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Profile Summary & Wallet (5 cols on desktop) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Executive Profile Card */}
          <GlassCard elevation="base" glow="gold" className="p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <img
                  src={ASSETS.execPortrait}
                  alt="Rayhan Ardiansyah"
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 rounded-full object-cover bg-[#2a2a2c] border border-white/[0.1]"
                />
                <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-[#f5b700] text-[#261a00] flex items-center justify-center shadow-md">
                  <MaterialIcon name="verified" className="text-[15px]" filled />
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-[#e5e1e4]">
                    Rayhan Ardiansyah
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#2a2a2c] text-[#ffdea0] text-[10px] font-mono font-bold uppercase tracking-wider whitespace-nowrap">
                    #USR-8921-X9
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <MaterialIcon name="stars" className="text-[17px] text-[#f5b700]" filled />
                  <span className="text-xs font-bold tracking-wide text-[#ffd88a] uppercase">
                    TIER 4 / VIP SOVEREIGN
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="text-[#d4c5ac]">Progress ke Apex Master</span>
                <span className="font-mono font-bold text-[#f5b700] tabular-nums">
                  820 / 1.000 XP
                </span>
              </div>
              <ProgressGauge percentage={82} tone="gold" heightClass="h-2" />
            </div>

            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#1b1b1d] border border-white/[0.05]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-9 w-9 rounded-lg bg-[#2a2a2c] flex items-center justify-center shrink-0">
                  <MaterialIcon name="route" className="text-[18px] text-[#f5b700]" />
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] text-[#d4c5ac] leading-tight">
                    Total Jarak Tempuh
                  </span>
                  <span className="text-sm font-bold text-[#e5e1e4] tabular-nums">
                    1.428,6 <span className="text-[10px] text-[#9c8f78]">KM</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-9 w-9 rounded-lg bg-[#2a2a2c] flex items-center justify-center shrink-0">
                  <MaterialIcon name="eco" className="text-[18px] text-[#80ecff]" />
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] text-[#d4c5ac] leading-tight">
                    Emisi Hemat
                  </span>
                  <span className="text-sm font-bold text-[#e5e1e4] tabular-nums">
                    184,2 <span className="text-[10px] text-[#9c8f78]">KG CO₂</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  onNotify(
                    'Pass Rider VIP Aktif',
                    'Nikmati bebas biaya buka kunci di seluruh stasiun SCBD & Senayan.',
                    'gold'
                  )
                }
                className="py-2.5 px-3 rounded-xl bg-[#2a2a2c] hover:bg-[#353437] text-[#e5e1e4] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MaterialIcon name="verified_user" className="text-[18px] text-[#f5b700]" />
                <span>Pass Rider VIP</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onNotify(
                    '4 Kupon VIP Tersedia',
                    'Gunakan WEEKENDVOLT (20% off) atau GOLDTIER10 saat checkout.',
                    'cyan'
                  )
                }
                className="py-2.5 px-3 rounded-xl bg-[#2a2a2c] hover:bg-[#353437] text-[#e5e1e4] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MaterialIcon name="confirmation_number" className="text-[18px] text-[#f5b700]" />
                <span>Kupon Saya (4)</span>
              </button>
            </div>
          </GlassCard>

          {/* VOLT Pay Wallet */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MaterialIcon name="account_balance_wallet" className="text-[20px] text-[#f5b700]" />
                <h3 className="text-base font-bold text-[#e5e1e4]">
                  VOLT Pay &amp; Saldo
                </h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#2a2a2c] text-[10px] font-semibold uppercase text-[#d4c5ac]">
                Instant Settlement
              </span>
            </div>

            <GlassCard elevation="high" glow="gold" className="relative overflow-hidden p-5 flex flex-col gap-4">
              {/* Subtle Bolt Watermark matching screenshot */}
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute -bottom-3 right-2 text-[#f5b700]/[0.06]"
              >
                <MaterialIcon name="bolt" className="text-[110px]" filled />
              </div>

              <div className="relative z-10">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#d4c5ac]">
                  Saldo Aktif VOLT Pay
                </span>
                <p className="text-3xl sm:text-4xl font-bold text-[#e5e1e4] mt-1 tabular-nums">
                  {formatRupiah(walletBalance)}
                </p>
              </div>

              <div className="relative z-10 grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setTopUpOpen(true)}
                  className="py-2.5 rounded-xl bg-[#f5b700] hover:bg-[#fbbc0e] text-[#261a00] text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <MaterialIcon name="add_circle" className="text-[18px]" />
                  <span>Top Up</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTransferOpen(true)}
                  className="py-2.5 rounded-xl bg-[#201f21] hover:bg-[#353437] text-[#e5e1e4] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MaterialIcon name="send" className="text-[17px] text-[#ffd88a]" />
                  <span>Transfer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQrisOpen(true)}
                  className="py-2.5 rounded-xl bg-[#201f21] hover:bg-[#353437] text-[#e5e1e4] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MaterialIcon name="qr_code_scanner" className="text-[17px] text-[#ffd88a]" />
                  <span>QRIS</span>
                </button>
              </div>

              <div className="relative z-10 p-3.5 rounded-xl bg-[#0e0e10]/85 border border-white/[0.06] flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-[#2a2a2c] flex items-center justify-center shrink-0">
                      <MaterialIcon name="credit_card" className="text-[18px] text-[#ffd88a]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#e5e1e4] truncate">
                        BCA Platinum Debit
                      </p>
                      <span className="text-[11px] font-mono text-[#d4c5ac]">
                        •••• 7712
                      </span>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#f5b700]/20 text-[#f5b700] text-[10px] font-bold">
                    Utama
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-[#2a2a2c] flex items-center justify-center shrink-0">
                      <MaterialIcon name="credit_card" className="text-[18px] text-[#9c8f78]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#e5e1e4] truncate">
                        Mandiri World Card
                      </p>
                      <span className="text-[11px] font-mono text-[#d4c5ac]">
                        •••• 4109
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onNotify(
                        'Kartu Utama Diperbarui',
                        'Mandiri World Card •••• 4109 siap digunakan sebagai cadangan otomatis.',
                        'cyan'
                      )
                    }
                    className="text-xs font-semibold text-[#d4c5ac] hover:text-[#ffd88a]"
                  >
                    Ubah
                  </button>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>

        {/* Right Column: KYC, Insurance, Preferences & Account Actions (7 cols on desktop) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* KYC Verification */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MaterialIcon name="badge" className="text-[20px] text-[#f5b700]" />
                <h3 className="text-base font-bold text-[#e5e1e4]">
                  Verifikasi &amp; Identitas (KYC)
                </h3>
              </div>
              <span className="text-xs font-semibold text-[#80ecff]">
                Level 2 Lengkap
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <GlassCard elevation="base" className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-[#2a2a2c] flex items-center justify-center shrink-0">
                    <MaterialIcon name="fingerprint" className="text-[20px] text-[#f5b700]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#e5e1e4] truncate">
                      e-KTP Terverifikasi
                    </p>
                    <span className="text-[11px] font-mono text-[#d4c5ac]">
                      NIK: 317104******0005
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-bold inline-flex items-center gap-1 shrink-0">
                  <MaterialIcon name="check_circle" className="text-[14px]" />
                  Valid
                </span>
              </GlassCard>

              <GlassCard elevation="base" className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-[#2a2a2c] flex items-center justify-center shrink-0">
                    <MaterialIcon name="two_wheeler" className="text-[20px] text-[#f5b700]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#e5e1e4] truncate">
                      SIM C Motor Listrik
                    </p>
                    <span className="text-[11px] font-mono text-[#d4c5ac] truncate block">
                      No: 0921-8834 · Exp: 2028
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-bold inline-flex items-center gap-1 shrink-0">
                  <MaterialIcon name="check_circle" className="text-[14px]" />
                  Aktif
                </span>
              </GlassCard>
            </div>
          </section>

          {/* Insurance & Protection */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MaterialIcon name="health_and_safety" className="text-[20px] text-[#f5b700]" />
                <h3 className="text-base font-bold text-[#e5e1e4]">
                  Proteksi &amp; Keselamatan
                </h3>
              </div>
              <span className="text-xs font-mono font-semibold text-[#ffd88a]">
                Polis #VLT-INS-449
              </span>
            </div>

            <GlassCard elevation="base" className="p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/[0.06]">
                <div>
                  <p className="text-sm font-bold text-[#e5e1e4]">
                    All-Risk Protection Premium
                  </p>
                  <p className="text-xs text-[#d4c5ac]">
                    Underwritten by Chubb &amp; Jasindo
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#f5b700]/20 text-[#f5b700] text-[11px] font-bold whitespace-nowrap">
                  Aktif Penuh
                </span>
              </div>

              <div className="flex flex-col gap-2 text-xs text-[#d4c5ac]">
                {[
                  'Santunan rawat medis s/d Rp 50.000.000 / insiden',
                  'Tanggung jawab hukum pihak ketiga (Third-party liability)',
                  'Kompensasi 100% kerusakan unit & helm pintar',
                ].map((txt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <MaterialIcon name="check" className="text-[16px] text-emerald-400 shrink-0" />
                    <span>{txt}</span>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-[#2a2a2c] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <MaterialIcon name="sports_motorsports" className="text-[22px] text-[#80ecff] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#e5e1e4] truncate">
                      Smart Helmet #HLM-88
                    </p>
                    <p className="text-[11px] text-[#d4c5ac] truncate">
                      Sensor Telemetri Terhubung via BLE
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#80ecff] shrink-0">
                  <span className="h-2 w-2 rounded-full bg-[#80ecff] animate-pulse" />
                  Online
                </span>
              </div>
            </GlassCard>
          </section>

          {/* Preferences & Unit Security */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <MaterialIcon name="tune" className="text-[20px] text-[#f5b700]" />
              <h3 className="text-base font-bold text-[#e5e1e4]">
                Preferensi &amp; Keamanan Unit
              </h3>
            </div>

            <GlassCard elevation="base" className="p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#e5e1e4]">
                  Batas Kecepatan Maksimum
                </span>
                <span className="text-xs font-bold text-[#f5b700]">
                  {speedLabel}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#0e0e10]">
                {(
                  [
                    { key: 'eco', label: 'Eco (20kph)' },
                    { key: 'urban', label: 'Urban (25kph)' },
                    { key: 'apex', label: 'Apex (35kph)' },
                  ] as const
                ).map((mode) => {
                  const active = speedMode === mode.key;
                  return (
                    <button
                      key={mode.key}
                      type="button"
                      onClick={() => {
                        setSpeedMode(mode.key);
                        onNotify(
                          'Batas Kecepatan Diperbarui',
                          `Profil berkendara disetel ke ${mode.label}.`,
                          'gold'
                        );
                      }}
                      className={`relative py-2.5 rounded-lg text-xs font-bold transition-colors ${
                        active
                          ? 'text-[#261a00]'
                          : 'text-[#e5e1e4] hover:text-[#ffd88a]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="akun-speed-pill"
                          transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#f5b700] to-[#ffd88a] shadow-[0_0_12px_rgba(245,183,0,0.28)]"
                        />
                      )}
                      <span className="relative z-10">{mode.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 divide-y divide-white/[0.06]">
                <div className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[#e5e1e4]">
                      Notifikasi Pengembalian 15 Menit
                    </p>
                    <p className="text-xs text-[#d4c5ac]">
                      Peringatan sebelum durasi sewa berakhir
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={notify15Min}
                    onChange={setNotify15Min}
                    label="Notifikasi Pengembalian 15 Menit"
                  />
                </div>

                <div className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[#e5e1e4]">
                      Buka Kunci Biometrik (FaceID)
                    </p>
                    <p className="text-xs text-[#d4c5ac]">
                      Autentikasi cepat saat menyalakan skuter
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={biometricUnlock}
                    onChange={setBiometricUnlock}
                    label="Buka Kunci Biometrik"
                  />
                </div>

                <div className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[#e5e1e4]">
                      Alarm Geofencing Zona Terlarang
                    </p>
                    <p className="text-xs text-[#d4c5ac]">
                      Getaran &amp; audio otomatis di luar koridor operasional
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={geofenceAlarm}
                    onChange={setGeofenceAlarm}
                    label="Alarm Geofencing"
                  />
                </div>
              </div>
            </GlassCard>
          </section>

          {/* Support & Logout */}
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() =>
                onNotify(
                  'Pusat Bantuan VIP',
                  'FAQ & panduan teknis Smart Helmet tersedia 24 jam untuk member Tier 4.',
                  'cyan'
                )
              }
              className="p-4 rounded-2xl bg-[#201f21] hover:bg-[#2a2a2c] border border-white/[0.06] flex items-center justify-between text-left transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-[#2a2a2c] flex items-center justify-center text-[#f5b700]">
                  <MaterialIcon name="help_center" className="text-[20px]" />
                </div>
                <span className="text-sm font-semibold text-[#e5e1e4]">
                  Pusat Bantuan &amp; FAQ VIP
                </span>
              </div>
              <MaterialIcon name="chevron_right" className="text-[20px] text-[#9c8f78]" />
            </button>

            <button
              type="button"
              onClick={() =>
                onNotify(
                  'Ketentuan Layanan & Privasi',
                  'Dokumen kebijakan privasi & perlindungan data KYC telah diverifikasi.',
                  'cyan'
                )
              }
              className="p-4 rounded-2xl bg-[#201f21] hover:bg-[#2a2a2c] border border-white/[0.06] flex items-center justify-between text-left transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-[#2a2a2c] flex items-center justify-center text-[#d4c5ac]">
                  <MaterialIcon name="description" className="text-[20px]" />
                </div>
                <span className="text-sm font-semibold text-[#e5e1e4]">
                  Ketentuan Layanan &amp; Privasi
                </span>
              </div>
              <MaterialIcon name="chevron_right" className="text-[20px] text-[#9c8f78]" />
            </button>

            <button
              type="button"
              onClick={() => setLogoutConfirmOpen(true)}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#93000a]/25 hover:bg-[#93000a]/40 border border-[#ffb4ab]/20 text-[#ffb4ab] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MaterialIcon name="logout" className="text-[18px]" />
              <span>Keluar dari Akun</span>
            </button>

            <p className="text-center text-[10px] font-bold tracking-[0.2em] uppercase text-[#9c8f78] pt-2">
              VOLT MOBILITY CLIENT APP • V4.18.2 (STABLE)
            </p>
          </div>
        </div>
      </div>

      {/* Top Up Modal */}
      <ModalDialog
        open={topUpOpen}
        title="Isi Saldo VOLT Pay"
        subtitle="Pilih nominal pengisian instan."
        onClose={() => setTopUpOpen(false)}
      >
        <div className="grid grid-cols-3 gap-3">
          {[50000, 100000, 250000].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => {
                onTopUpWallet(amt);
                setTopUpOpen(false);
              }}
              className="py-3 px-2 rounded-xl bg-[#201f21] hover:bg-[#f5b700] hover:text-[#261a00] border border-white/[0.08] text-xs font-bold tabular-nums transition-colors"
            >
              + {formatRupiah(amt)}
            </button>
          ))}
        </div>
      </ModalDialog>

      {/* Transfer Saldo Modal */}
      <ModalDialog
        open={transferOpen}
        title="Transfer Saldo VOLT Pay"
        subtitle="Kirim saldo instan bebas biaya admin ke sesama pengguna VOLT."
        onClose={() => setTransferOpen(false)}
      >
        <form onSubmit={handleTransferSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#d4c5ac] mb-1">
              ID Pengguna Tujuan
            </label>
            <input
              type="text"
              value={transferRecipient}
              onChange={(e) => setTransferRecipient(e.target.value)}
              className="w-full bg-[#201f21] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm font-mono text-[#e5e1e4]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#d4c5ac] mb-1">
              Nominal Transfer (Rp)
            </label>
            <input
              type="number"
              min={5000}
              max={walletBalance}
              step={5000}
              value={transferAmount}
              onChange={(e) => setTransferAmount(Number(e.target.value))}
              className="w-full bg-[#201f21] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm font-mono text-[#e5e1e4] tabular-nums"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#f5b700] hover:bg-[#fbbc0e] text-[#261a00] text-xs font-bold uppercase tracking-wider"
          >
            Kirim Saldo Sekarang
          </button>
        </form>
      </ModalDialog>

      {/* QRIS Scanner Modal */}
      <ModalDialog
        open={qrisOpen}
        title="Pemindai QRIS & Dock VOLT"
        subtitle="Arahkan kamera ke stasiun docking atau QR merchant resmi."
        onClose={() => setQrisOpen(false)}
      >
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-48 w-48 rounded-2xl bg-[#0e0e10] border-2 border-[#f5b700]/60 flex items-center justify-center">
            <MaterialIcon name="qr_code_scanner" className="text-[72px] text-[#f5b700]" />
            <div className="absolute inset-x-4 top-1/2 h-0.5 bg-[#80ecff] shadow-[0_0_12px_#80ecff] animate-pulse" />
          </div>
          <p className="text-xs text-[#d4c5ac] text-center">
            Kamera siap memindai QRIS Nasional &amp; QR Unit Skuter VOLT.
          </p>
          <button
            type="button"
            onClick={() => {
              setQrisOpen(false);
              onNotify(
                'Pembayaran QRIS Simulasi Berhasil',
                'Kode QR terverifikasi oleh sistem VOLT Pay Instant Settlement.',
                'gold'
              );
            }}
            className="w-full py-3 rounded-xl bg-[#f5b700] text-[#261a00] text-xs font-bold uppercase tracking-wider"
          >
            Simulasikan Scan QR Dock
          </button>
        </div>
      </ModalDialog>

      {/* Logout Confirmation Modal */}
      <ModalDialog
        open={logoutConfirmOpen}
        title="Keluar dari Sesi VOLT Mobility?"
        subtitle="Pastikan Anda tidak sedang dalam sesi sewa aktif."
        onClose={() => setLogoutConfirmOpen(false)}
      >
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setLogoutConfirmOpen(false)}
            className="py-3 rounded-xl bg-[#2a2a2c] text-[#e5e1e4] text-xs font-bold uppercase tracking-wider"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              setLogoutConfirmOpen(false);
              onNotify(
                'Sesi Diamankan',
                'Anda tetap masuk dalam mode pratinjau agar seluruh fitur dapat diuji.',
                'cyan'
              );
            }}
            className="py-3 rounded-xl bg-[#93000a] text-[#ffdad6] text-xs font-bold uppercase tracking-wider"
          >
            Keluar Sekarang
          </button>
        </div>
      </ModalDialog>
    </div>
  );
};
