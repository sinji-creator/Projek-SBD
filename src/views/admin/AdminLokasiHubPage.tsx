'use client';

import React, { useMemo, useRef, useState } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ProgressGauge } from '../../components/ui/ProgressGauge';
import { ToggleSwitch } from '../../components/ui/ToggleSwitch';
import { GisMapPreview } from '../../components/shared/GisMapPreview';
import { ModalDialog } from '../../components/ui/FeedbackOverlays';
import { MaterialIcon } from '../../components/ui/MaterialIcon';
import { ASSETS } from '../../data/mockFleetData';
import { ActiveSessionLog, DealerHub } from '../../types/fleet';

interface AdminLokasiHubPageProps {
  hubs: DealerHub[];
  sessions: ActiveSessionLog[];
  onSaveHub: (hub: DealerHub, isEdit: boolean) => void;
  onToggleHubStatus: (hubId: string) => void;
  onRevokeSession: (sessionId: string) => void;
  onNotify: (title: string, description: string, variant?: 'gold' | 'cyan' | 'error' | 'success') => void;
}

export const AdminLokasiHubPage: React.FC<AdminLokasiHubPageProps> = ({
  hubs,
  sessions,
  onSaveHub,
  onToggleHubStatus,
  onRevokeSession,
  onNotify,
}) => {
  const [syncing, setSyncing] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [editingHubId, setEditingHubId] = useState<string | null>(null);
  const [bioModalOpen, setBioModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [fullMapOpen, setFullMapOpen] = useState(false);
  const [radiusModalHub, setRadiusModalHub] = useState<DealerHub | null>(null);
  const [quickRadiusValue, setQuickRadiusValue] = useState(50);
  const [areaFilter, setAreaFilter] = useState<'all' | 'scbd-senayan' | 'thamrin'>('all');

  const [adminName, setAdminName] = useState('Budi Santoso, S.T.');
  const [adminPhone, setAdminPhone] = useState('+62 811-9872-3001');

  // Form states
  const formRef = useRef<HTMLDivElement | null>(null);
  const [hubName, setHubName] = useState('Dealer VOLT Senopati Hub');
  const [hubAddress, setHubAddress] = useState(
    'Jl. Senopati No. 41, Kebayoran Baru, Jakarta Selatan (Lobi Drop-off Parkir Barat)'
  );
  const [latitude, setLatitude] = useState('-6.230810');
  const [longitude, setLongitude] = useState('106.812340');
  const [geofenceMeters, setGeofenceMeters] = useState(65);
  const [operatingHours, setOperatingHours] = useState('06:00 - 23:00 WIB');
  const [maxSlots, setMaxSlots] = useState(20);
  const [picName, setPicName] = useState('Raditya Arga');
  const [picPhone, setPicPhone] = useState('+62 813-8822-9011');
  const [savingHub, setSavingHub] = useState(false);

  const totalCapacity = hubs.reduce((acc, h) => acc + h.maxSlots, 0);
  const totalOccupied = hubs.reduce((acc, h) => acc + h.occupiedSlots, 0);
  const occupancyPct = totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0;

  const filteredHubs = useMemo(() => {
    if (areaFilter === 'all') return hubs;
    if (areaFilter === 'scbd-senayan') {
      return hubs.filter(
        (h) =>
          h.name.toLowerCase().includes('scbd') ||
          h.name.toLowerCase().includes('senayan') ||
          h.address.toLowerCase().includes('senopati')
      );
    }
    return hubs.filter(
      (h) =>
        h.name.toLowerCase().includes('bundaran') ||
        h.address.toLowerCase().includes('sudirman')
    );
  }, [hubs, areaFilter]);

  const handleSyncNode = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      onNotify(
        'Mesh Telemetri Disinkronkan',
        'Semua node stasiun docking Cluster JKT-01 melaporkan status online.',
        'cyan'
      );
    }, 800);
  };

  const handleLoadHubToForm = (hub: DealerHub) => {
    setEditingHubId(hub.id);
    setHubName(hub.name);
    setHubAddress(hub.address);
    setLatitude(hub.latitude);
    setLongitude(hub.longitude);
    setGeofenceMeters(hub.geofenceMeters);
    setOperatingHours(hub.operatingHours);
    setMaxSlots(hub.maxSlots);
    setPicName(hub.picName);
    setPicPhone(hub.picPhone);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    onNotify(
      'Mode Edit Hub Aktif',
      `Data ${hub.name} dimuat ke formulir registrasi untuk pembaruan.`,
      'gold'
    );
  };

  const handleOpenRadiusModal = (hub: DealerHub) => {
    setRadiusModalHub(hub);
    setQuickRadiusValue(hub.geofenceMeters);
  };

  const handleSaveQuickRadius = () => {
    if (!radiusModalHub) return;
    const updatedHub: DealerHub = {
      ...radiusModalHub,
      geofenceMeters: quickRadiusValue,
    };
    onSaveHub(updatedHub, true);
    setRadiusModalHub(null);
    onNotify(
      'Radius Geofence Diperbarui',
      `${updatedHub.name} kini menggunakan perimeter aktif ${quickRadiusValue} Meter.`,
      'gold'
    );
  };

  const handleResetForm = () => {
    setEditingHubId(null);
    setHubName('Dealer VOLT Senopati Hub');
    setHubAddress('Jl. Senopati No. 41, Kebayoran Baru, Jakarta Selatan (Lobi Drop-off Parkir Barat)');
    setLatitude('-6.230810');
    setLongitude('106.812340');
    setGeofenceMeters(65);
    setOperatingHours('06:00 - 23:00 WIB');
    setMaxSlots(20);
    setPicName('Raditya Arga');
    setPicPhone('+62 813-8822-9011');
  };

  const handleSubmitHub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hubName.trim() || !hubAddress.trim()) {
      onNotify('Lengkapi Data Hub', 'Nama titik dealer dan alamat tidak boleh kosong.', 'error');
      return;
    }
    setSavingHub(true);
    setTimeout(() => {
      const existing = hubs.find((h) => h.id === editingHubId);
      const nextHub: DealerHub = existing
        ? {
            ...existing,
            name: hubName,
            address: hubAddress,
            latitude,
            longitude,
            geofenceMeters,
            operatingHours,
            maxSlots,
            picName,
            picPhone,
          }
        : {
            id: `hub-${Date.now()}`,
            code: `Hub #00${hubs.length + 1} · Urban Node`,
            name: hubName,
            categoryLabel: 'Urban Node',
            address: hubAddress,
            latitude,
            longitude,
            geofenceMeters,
            operatingHours,
            occupiedSlots: Math.min(maxSlots, 8),
            maxSlots,
            picName,
            picPhone,
            status: 'Operasional',
            mapXPercent: 58,
            mapYPercent: 55,
            accentColor: 'gold',
          };

      onSaveHub(nextHub, Boolean(existing));
      setSavingHub(false);
      setEditingHubId(null);
      onNotify(
        'Data Hub Berhasil Disinkronkan',
        `Koordinat ${nextHub.name} dan perimeter geofence ${nextHub.geofenceMeters}m telah diterapkan.`,
        'gold'
      );
    }, 600);
  };

  const handleExportGeoJson = () => {
    const geoJson = {
      type: 'FeatureCollection',
      features: hubs.map((h) => ({
        type: 'Feature',
        properties: {
          id: h.id,
          name: h.name,
          geofenceMeters: h.geofenceMeters,
          slots: `${h.occupiedSlots}/${h.maxSlots}`,
        },
        geometry: {
          type: 'Point',
          coordinates: [parseFloat(h.longitude), parseFloat(h.latitude)],
        },
      })),
    };
    const blob = new Blob([JSON.stringify(geoJson, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'volt-hubs-jkt01.geojson';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Export GeoJSON Berhasil', 'File volt-hubs-jkt01.geojson telah diunduh.', 'cyan');
  };

  const getHubIconName = (idx: number) => {
    if (idx === 0) return 'corporate_fare';
    if (idx === 1) return 'shopping_bag';
    return 'commute';
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-8 max-w-[1720px] mx-auto w-full">
      {/* Header Title & Sync Action */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#ffd88a]">
            <span>Master Configuration Hub</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#f5b700]" />
            <span className="text-[#9c8f78]">Cluster JKT-01</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#e5e1e4] mt-1">
            Otoritas Admin &amp; Jaringan Hub
          </h1>
          <p className="text-sm text-[#d4c5ac] max-w-2xl mt-1.5 leading-relaxed">
            Kelola kredensial keamanan tingkat eksekutif, regulasi perimeter geofencing stasiun docking pintar, dan kapasitas slot armada skuter perkotaan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <StatusBadge label="Sync Mesh: Realtime" tone="emerald" pulse />
          <button
            type="button"
            onClick={handleSyncNode}
            className="inline-flex items-center gap-2 bg-[#2a2a2c] hover:bg-[#353437] border border-white/[0.08] text-[#e5e1e4] px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
          >
            <MaterialIcon
              name="sync"
              className={`text-[16px] ${syncing ? 'animate-spin text-[#f5b700]' : ''}`}
            />
            <span>Sync Node</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: Executive Super Admin Profile + Security Protocol */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Left: Admin Profile Card (7 cols) */}
        <GlassCard elevation="low" glow="gold" className="xl:col-span-7 p-6 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <img
                    src={ASSETS.execPortrait}
                    alt={adminName}
                    referrerPolicy="no-referrer"
                    className="h-20 w-20 rounded-2xl object-cover bg-[#353437] border border-white/[0.1]"
                  />
                  <div className="absolute -bottom-1.5 -right-1.5 h-6 w-6 rounded-full bg-[#f5b700] text-[#261a00] flex items-center justify-center shadow-lg">
                    <MaterialIcon name="verified" className="text-[15px]" filled />
                  </div>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#353437] text-[#ffd88a] text-[10px] font-bold uppercase tracking-wider">
                      Primary Controller
                    </span>
                    <span className="text-[11px] font-mono text-[#9c8f78]">
                      ID: #ADM-0042
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#e5e1e4] mt-1">
                    {adminName}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#d4c5ac]">
                    Super Admin Fleet Telematics &amp; Dealer Ecosystem
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
                  Tingkat Aksesibilitas
                </span>
                <span className="px-3 py-1 rounded-full bg-[#f5b700]/15 border border-[#f5b700]/25 text-[#ffd88a] text-xs font-bold uppercase tracking-wider whitespace-nowrap">
                  Level 5 · Master Root
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#201f21] border border-white/[0.06] p-4 flex flex-col gap-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78] flex items-center gap-1.5">
                  <MaterialIcon name="mail" className="text-[15px]" /> Email Resmi Korporasi
                </span>
                <span className="text-sm font-medium text-[#e5e1e4] truncate">
                  budi.santoso@voltfleet.co.id
                </span>
                <span className="text-[11px] text-emerald-400 flex items-center gap-1.5 pt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Domain Single Sign-On Aktif
                </span>
              </div>

              <div className="rounded-xl bg-[#201f21] border border-white/[0.06] p-4 flex flex-col gap-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78] flex items-center gap-1.5">
                  <MaterialIcon name="call" className="text-[15px]" /> Kontak Operasional Darurat
                </span>
                <span className="text-sm font-mono font-medium text-[#e5e1e4] tabular-nums">
                  {adminPhone}
                </span>
                <span className="text-[11px] text-[#ffd88a] flex items-center gap-1 pt-0.5">
                  <MaterialIcon name="bolt" className="text-[14px]" filled />
                  Panggilan Prioritas Tier-1
                </span>
              </div>
            </div>

            {/* Balanced Authority Metrics Strip */}
            <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-[#131315] border border-white/[0.05]">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
                  Zona Terkelola
                </span>
                <span className="text-base sm:text-lg font-bold text-[#e5e1e4] tabular-nums mt-0.5 block">
                  12 Zona
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
                  SLA Uptime
                </span>
                <span className="text-base sm:text-lg font-bold text-emerald-400 tabular-nums mt-0.5 block">
                  99.94%
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
                  Audit Kepatuhan
                </span>
                <span className="text-base sm:text-lg font-bold text-[#ffd88a] tabular-nums mt-0.5 block">
                  ISO 27001
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs text-[#d4c5ac]">
            <span className="inline-flex items-center gap-2">
              <MaterialIcon name="domain_verification" className="text-[16px] text-[#ffd88a]" />
              <span>Otoritas Multi-Hub: Wilayah Metropolitan Jakarta (12 Zona Stasiun Docking)</span>
            </span>
            <button
              type="button"
              onClick={() => setBioModalOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#ffd88a] hover:text-[#f5b700] whitespace-nowrap"
            >
              <span>Ubah Biodata</span>
              <MaterialIcon name="chevron_right" className="text-[18px]" />
            </button>
          </div>
        </GlassCard>

        {/* Right: Security & Active Sessions (5 cols) */}
        <GlassCard elevation="low" className="xl:col-span-5 p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MaterialIcon name="shield_lock" className="text-[20px] text-[#ffd88a]" />
                <h3 className="text-base font-bold text-[#e5e1e4]">
                  Protokol Keamanan Akun
                </h3>
              </div>
              <StatusBadge label="Terkontrol Ketat" tone="emerald" />
            </div>

            <div className="flex flex-col gap-3">
              <div className="rounded-xl bg-[#201f21] border border-white/[0.06] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-[#2a2a2c] flex items-center justify-center shrink-0">
                    <MaterialIcon name="key" className="text-[20px] text-[#ffd88a]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#e5e1e4] truncate">
                      Kredensial Kata Sandi
                    </p>
                    <p className="text-xs text-[#d4c5ac] truncate">
                      Diperbarui 14 hari lalu (Enkripsi SHA-256)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#2a2a2c] hover:bg-[#353437] text-[#e5e1e4] text-[11px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0"
                >
                  Ganti Sandi
                </button>
              </div>

              <div className="rounded-xl bg-[#201f21] border border-white/[0.06] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-[#2a2a2c] flex items-center justify-center shrink-0">
                    <MaterialIcon name="vibration" className="text-[20px] text-[#80ecff]" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-sm font-semibold text-[#e5e1e4]">
                        Autentikasi Dua Faktor (2FA)
                      </p>
                      <span className="px-1.5 py-0.5 rounded bg-[#00d4ec]/15 text-[#9cf0ff] text-[10px] font-bold uppercase">
                        Hardware YubiKey
                      </span>
                    </div>
                    <p className="text-xs text-[#d4c5ac] truncate">
                      FIDO2 / WebAuthn &amp; Google Authenticator
                    </p>
                  </div>
                </div>
                <ToggleSwitch
                  checked={twoFactorEnabled}
                  onChange={(val) => {
                    setTwoFactorEnabled(val);
                    onNotify(
                      val ? '2FA Diaktifkan' : '2FA Dinonaktifkan',
                      val
                        ? 'Proteksi hardware YubiKey dan WebAuthn aktif.'
                        : 'Peringatan: Akun saat ini berjalan tanpa lapisan 2FA.',
                      val ? 'success' : 'error'
                    );
                  }}
                  label="Autentikasi Dua Faktor"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#9c8f78]">
                Log Sesi Akses Konsol Terdaftar
              </span>
              {sessions.map((sess) => (
                <div
                  key={sess.id}
                  className="p-3 rounded-xl bg-[#201f21]/70 border border-white/[0.05] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MaterialIcon
                      name={sess.deviceType === 'desktop' ? 'desktop_windows' : 'phone_iphone'}
                      className={`text-[18px] shrink-0 ${
                        sess.deviceType === 'desktop' ? 'text-[#ffd88a]' : 'text-[#d4c5ac]'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-medium text-[#e5e1e4] truncate">
                        {sess.deviceName}
                      </p>
                      <p className="text-[11px] text-[#9c8f78] truncate">
                        {sess.details}
                      </p>
                    </div>
                  </div>
                  {sess.isCurrent ? (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold uppercase whitespace-nowrap shrink-0">
                      Sesi Ini
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRevokeSession(sess.id)}
                      className="text-[11px] font-bold uppercase text-[#ffb4ab] hover:underline whitespace-nowrap shrink-0"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-white/[0.05]">
            <button
              type="button"
              onClick={() =>
                onNotify(
                  'Rekam Jejak Keamanan',
                  'Seluruh 142 aktivitas login 30 hari terakhir berstatus aman tanpa percobaan intrusi.',
                  'cyan'
                )
              }
              className="text-[11px] font-bold uppercase tracking-wider text-[#9c8f78] hover:text-[#e5e1e4] transition-colors"
            >
              Lihat Rekam Jejak Keamanan Lengkap (30 Hari)
            </button>
          </div>
        </GlassCard>
      </section>

      {/* SECTION 2: Dealer Hub Setup & Interactive GIS Geofencing */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#ffd88a]">
              <span className="h-2 w-2 rounded-full bg-[#f5b700]" />
              <span>Stasiun Docking Geofencing</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-bold text-[#e5e1e4] mt-1">
              Penetapan Hub Dealer &amp; Radius Parkir
            </h2>
          </div>

          <div className="bg-[#1b1b1d] border border-white/[0.06] px-4 py-3 rounded-2xl flex items-center gap-5 self-start sm:self-auto">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
                Total Kapasitas Terpasang
              </span>
              <span className="text-base font-bold text-[#ffd88a] tabular-nums whitespace-nowrap">
                {totalCapacity} Slot Docking
              </span>
            </div>
            <div className="h-8 w-px bg-white/[0.08]" />
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78]">
                Okupansi Aktif
              </span>
              <span className="text-base font-bold text-[#80ecff] tabular-nums whitespace-nowrap">
                {totalOccupied} / {totalCapacity} Unit ({occupancyPct}%)
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Form Registrasi Hub */}
          <div ref={formRef} className="lg:col-span-6 flex">
            <GlassCard elevation="low" className="w-full p-6 flex flex-col justify-between">
              <form onSubmit={handleSubmitHub} className="flex flex-col gap-4 h-full justify-between">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <MaterialIcon name="add_location_alt" className="text-[22px] text-[#f5b700]" />
                      <h3 className="text-lg font-bold text-[#e5e1e4]">
                        {editingHubId ? 'Perbarui Data Hub Terpilih' : 'Registrasi Hub Baru'}
                      </h3>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#201f21] text-[10px] font-mono text-[#9c8f78]">
                      {editingHubId ? 'EDIT MODE' : 'FORM NODE #HUB-JKT'}
                    </span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#d4c5ac] mb-1.5">
                      Nama Titik Dealer / Hub Docking
                    </label>
                    <div className="flex items-center gap-2.5 bg-[#201f21] border border-white/[0.06] focus-within:border-[#f5b700]/60 rounded-xl px-3.5 py-2.5">
                      <MaterialIcon name="storefront" className="text-[18px] text-[#9c8f78] shrink-0" />
                      <input
                        type="text"
                        value={hubName}
                        onChange={(e) => setHubName(e.target.value)}
                        className="w-full bg-transparent text-sm text-[#e5e1e4] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#d4c5ac] mb-1.5">
                      Alamat Lengkap &amp; Landmark
                    </label>
                    <div className="flex items-start gap-2.5 bg-[#201f21] border border-white/[0.06] focus-within:border-[#f5b700]/60 rounded-xl px-3.5 py-2.5">
                      <MaterialIcon name="pin_drop" className="text-[18px] text-[#9c8f78] shrink-0 mt-0.5" />
                      <textarea
                        rows={2}
                        value={hubAddress}
                        onChange={(e) => setHubAddress(e.target.value)}
                        className="w-full bg-transparent text-sm text-[#e5e1e4] focus:outline-none resize-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#d4c5ac] mb-1">
                        Latitude
                      </label>
                      <input
                        type="text"
                        value={latitude}
                        onChange={(e) => setLatitude(e.target.value)}
                        className="w-full bg-[#201f21] border border-white/[0.06] focus:border-[#f5b700]/60 rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#e5e1e4] focus:outline-none tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#d4c5ac] mb-1">
                        Longitude
                      </label>
                      <input
                        type="text"
                        value={longitude}
                        onChange={(e) => setLongitude(e.target.value)}
                        className="w-full bg-[#201f21] border border-white/[0.06] focus:border-[#f5b700]/60 rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#e5e1e4] focus:outline-none tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#d4c5ac] mb-1">
                        Geofence (Meter)
                      </label>
                      <div className="flex items-center bg-[#201f21] border border-white/[0.06] focus-within:border-[#f5b700]/60 rounded-xl px-3.5 py-2.5">
                        <input
                          type="number"
                          min={15}
                          max={500}
                          value={geofenceMeters}
                          onChange={(e) => setGeofenceMeters(Number(e.target.value) || 50)}
                          className="w-full bg-transparent text-xs font-mono text-[#e5e1e4] focus:outline-none tabular-nums"
                        />
                        <span className="text-xs text-[#9c8f78]">m</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#d4c5ac] mb-1.5">
                        Jam Operasional Layanan
                      </label>
                      <div className="flex items-center gap-2 bg-[#201f21] border border-white/[0.06] rounded-xl px-3.5 py-2.5">
                        <MaterialIcon name="schedule" className="text-[18px] text-[#9c8f78] shrink-0" />
                        <input
                          type="text"
                          value={operatingHours}
                          onChange={(e) => setOperatingHours(e.target.value)}
                          className="w-full bg-transparent text-sm text-[#e5e1e4] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#d4c5ac] mb-1.5">
                        Maks Slot Docking
                      </label>
                      <div className="flex items-center gap-2 bg-[#201f21] border border-white/[0.06] rounded-xl px-3.5 py-2.5">
                        <MaterialIcon name="battery_charging_full" className="text-[18px] text-[#9c8f78] shrink-0" />
                        <input
                          type="number"
                          min={5}
                          max={100}
                          value={maxSlots}
                          onChange={(e) => setMaxSlots(Number(e.target.value) || 20)}
                          className="w-full bg-transparent text-sm text-[#e5e1e4] focus:outline-none tabular-nums"
                        />
                        <span className="text-xs text-[#9c8f78]">Unit</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#d4c5ac] mb-1.5">
                      Kontak PIC / Manajer Lokasi
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="flex items-center gap-2 bg-[#201f21] border border-white/[0.06] rounded-xl px-3.5 py-2.5">
                        <MaterialIcon name="person" className="text-[18px] text-[#9c8f78] shrink-0" />
                        <input
                          type="text"
                          value={picName}
                          onChange={(e) => setPicName(e.target.value)}
                          className="w-full bg-transparent text-sm text-[#e5e1e4] focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2 bg-[#201f21] border border-white/[0.06] rounded-xl px-3.5 py-2.5">
                        <MaterialIcon name="phone" className="text-[18px] text-[#9c8f78] shrink-0" />
                        <input
                          type="text"
                          value={picPhone}
                          onChange={(e) => setPicPhone(e.target.value)}
                          className="w-full bg-transparent text-sm text-[#e5e1e4] focus:outline-none tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="text-xs font-bold uppercase tracking-wider text-[#d4c5ac] hover:text-[#e5e1e4] transition-colors"
                  >
                    Reset Form
                  </button>
                  <button
                    type="submit"
                    disabled={savingHub}
                    className="bg-[#f5b700] hover:bg-[#fbbc0e] text-[#261a00] px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(245,183,0,0.3)] inline-flex items-center gap-2 transition-all active:scale-[0.98]"
                  >
                    <MaterialIcon name="save" className="text-[18px]" />
                    <span>
                      {savingHub
                        ? 'Mengirim Telemetri...'
                        : editingHubId
                        ? 'Simpan Perubahan Hub'
                        : 'Simpan & Update Titik Dealer'}
                    </span>
                  </button>
                </div>
              </form>
            </GlassCard>
          </div>

          {/* GIS Geofencing Engine Map */}
          <GlassCard elevation="low" className="lg:col-span-6 p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MaterialIcon name="radar" className="text-[20px] text-[#80ecff]" />
                  <h3 className="text-lg font-bold text-[#e5e1e4]">
                    GIS Geofencing Engine
                  </h3>
                </div>
                <StatusBadge label="Realtime Pinning" tone="cyan" pulse />
              </div>
              <p className="text-xs text-[#d4c5ac] mt-1.5 leading-relaxed">
                Tinjauan perimeter geofence otomatis membatasi aktivasi scooter hanya di dalam batas docking yang sah secara desimal GPS.
              </p>
            </div>

            <GisMapPreview
              hubs={hubs}
              heightClass="h-80 sm:h-96"
              selectedHubId={editingHubId}
              onSelectHub={handleLoadHubToForm}
              previewCoords={{
                latitude,
                longitude,
                radiusMeters: geofenceMeters,
              }}
            />

            <div className="flex items-center justify-between text-xs text-[#9c8f78]">
              <span className="inline-flex items-center gap-1.5">
                <MaterialIcon name="satellite_alt" className="text-[16px]" />
                <span>Citra Satelit WGS84 High-Precision</span>
              </span>
              <button
                type="button"
                onClick={() => setFullMapOpen(true)}
                className="font-bold uppercase tracking-wider text-[#ffd88a] hover:text-[#f5b700] transition-colors whitespace-nowrap"
              >
                Peta Layar Penuh
              </button>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* SECTION 3: Active Dealer Hubs Directory */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-[#e5e1e4]">
              Daftar Titik Hub &amp; Stasiun Docking Aktif
            </h3>
            <p className="text-xs text-[#d4c5ac] mt-0.5">
              {filteredHubs.length} Dealer Utama beroperasi dengan telemetri sensor slot terkoneksi cloud.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative inline-flex items-center bg-[#1b1b1d] border border-white/[0.06] rounded-xl px-3 py-2">
              <MaterialIcon name="filter_list" className="text-[16px] text-[#ffd88a] mr-1.5 shrink-0" />
              <select
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value as 'all' | 'scbd-senayan' | 'thamrin')}
                aria-label="Filter Kawasan Hub"
                className="bg-transparent text-xs font-semibold uppercase tracking-wider text-[#e5e1e4] focus:outline-none cursor-pointer pr-2"
              >
                <option value="all" className="bg-[#1b1b1d]">Filter Kawasan: Semua</option>
                <option value="scbd-senayan" className="bg-[#1b1b1d]">SCBD &amp; Senayan</option>
                <option value="thamrin" className="bg-[#1b1b1d]">Thamrin / Sudirman</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportGeoJson}
              className="bg-[#1b1b1d] hover:bg-[#2a2a2c] border border-white/[0.06] text-[#e5e1e4] px-3.5 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <MaterialIcon name="download" className="text-[16px] text-[#ffd88a]" />
              <span>Export GeoJSON</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredHubs.map((hub, idx) => {
            const pct = Math.round((hub.occupiedSlots / hub.maxSlots) * 100);
            const isInactive = hub.status === 'Nonaktif';

            return (
              <GlassCard
                key={hub.id}
                elevation="low"
                className={`p-5 flex flex-col justify-between gap-5 ${
                  isInactive ? 'opacity-65' : ''
                }`}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                          hub.accentColor === 'gold'
                            ? 'bg-[#f5b700]/15 text-[#ffd88a]'
                            : hub.accentColor === 'cyan'
                            ? 'bg-[#00d4ec]/15 text-[#80ecff]'
                            : 'bg-[#353437] text-[#c8c5cc]'
                        }`}
                      >
                        <MaterialIcon name={getHubIconName(idx)} className="text-[22px]" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9c8f78] truncate">
                          {hub.code}
                        </span>
                        <h4 className="text-base font-bold text-[#e5e1e4] truncate">
                          {hub.name}
                        </h4>
                      </div>
                    </div>

                    <StatusBadge
                      label={hub.status}
                      tone={
                        hub.status === 'Operasional'
                          ? 'emerald'
                          : hub.status === 'Hampir Penuh'
                          ? 'gold'
                          : 'error'
                      }
                    />
                  </div>

                  {/* Aligned Slot Occupancy Box */}
                  <div className="p-4 rounded-xl bg-[#201f21] border border-white/[0.05] flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#d4c5ac]">
                        Okupansi Slot Docking
                      </span>
                      <span
                        className={`text-sm font-bold whitespace-nowrap tabular-nums ${
                          hub.accentColor === 'cyan'
                            ? 'text-[#80ecff]'
                            : 'text-[#ffd88a]'
                        }`}
                      >
                        {hub.occupiedSlots} / {hub.maxSlots} Slot
                      </span>
                    </div>
                    <ProgressGauge
                      percentage={pct}
                      tone={hub.accentColor === 'cyan' ? 'cyan' : 'gold'}
                      heightClass="h-2"
                    />
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#9c8f78] tabular-nums">
                      <span>Tersedia: {hub.maxSlots - hub.occupiedSlots} Unit Bebas</span>
                      <span>Kapasitas: {pct}%</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 text-xs text-[#d4c5ac]">
                    <div className="flex items-center gap-2">
                      <MaterialIcon name="location_on" className="text-[16px] text-[#9c8f78] shrink-0" />
                      <span className="truncate">{hub.address}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MaterialIcon name="radar" className="text-[16px] text-[#9c8f78] shrink-0" />
                      <span>
                        Radius Geofence:{' '}
                        <strong className="text-[#e5e1e4] tabular-nums">
                          {hub.geofenceMeters} Meter
                        </strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MaterialIcon name="schedule" className="text-[16px] text-[#9c8f78] shrink-0" />
                      <span>{hub.operatingHours}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MaterialIcon name="support_agent" className="text-[16px] text-[#9c8f78] shrink-0" />
                      <span className="truncate">
                        PIC: {hub.picName} ({hub.picPhone})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/[0.06] flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleLoadHubToForm(hub)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#2a2a2c] hover:bg-[#353437] text-[#e5e1e4] text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <MaterialIcon name="edit" className="text-[15px]" />
                    <span>Edit Lokasi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenRadiusModal(hub)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#2a2a2c] hover:bg-[#353437] text-[#e5e1e4] text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <MaterialIcon name="adjust" className="text-[15px]" />
                    <span>Set Radius</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleHubStatus(hub.id)}
                    title={isInactive ? 'Aktifkan Hub' : 'Nonaktifkan Hub'}
                    aria-label="Toggle status aktif hub"
                    className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isInactive
                        ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                        : 'bg-[#93000a]/30 text-[#ffb4ab] hover:bg-[#93000a]/50'
                    }`}
                  >
                    <MaterialIcon name="power_settings_new" className="text-[18px]" />
                  </button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Fullscreen GIS Map Modal */}
      <ModalDialog
        open={fullMapOpen}
        title="Peta Jaringan Geofencing Cluster JKT-01"
        subtitle="Pilih stasiun hub pada peta untuk memuat koordinat perimeter ke panel konfigurasi."
        onClose={() => setFullMapOpen(false)}
      >
        <div className="flex flex-col gap-4">
          <GisMapPreview
            hubs={hubs}
            heightClass="h-80 sm:h-96"
            selectedHubId={editingHubId}
            onSelectHub={(hub) => {
              handleLoadHubToForm(hub);
              setFullMapOpen(false);
            }}
            previewCoords={{
              latitude,
              longitude,
              radiusMeters: geofenceMeters,
            }}
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setFullMapOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-[#f5b700] text-[#261a00] text-xs font-bold uppercase tracking-wider"
            >
              Tutup Tinjauan Peta
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Quick Set Radius Modal */}
      <ModalDialog
        open={Boolean(radiusModalHub)}
        title="Atur Radius Geofence Stasiun"
        subtitle={radiusModalHub ? `${radiusModalHub.name} · ${radiusModalHub.code}` : ''}
        onClose={() => setRadiusModalHub(null)}
      >
        {radiusModalHub && (
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-xl bg-[#201f21] border border-white/[0.06] flex items-center justify-between">
              <span className="text-xs text-[#d4c5ac]">Radius Perimeter Aktif</span>
              <span className="text-lg font-bold font-mono text-[#ffd88a] tabular-nums">
                {quickRadiusValue} Meter
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={150}
              step={5}
              value={quickRadiusValue}
              onChange={(e) => setQuickRadiusValue(Number(e.target.value))}
              className="w-full accent-[#f5b700] cursor-pointer"
            />
            <div className="grid grid-cols-4 gap-2">
              {[25, 40, 50, 75].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setQuickRadiusValue(preset)}
                  className={`py-2 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                    quickRadiusValue === preset
                      ? 'bg-[#f5b700] text-[#261a00]'
                      : 'bg-[#2a2a2c] text-[#e5e1e4]'
                  }`}
                >
                  {preset}m
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleSaveQuickRadius}
              className="w-full py-3 rounded-xl bg-[#f5b700] text-[#261a00] text-xs font-bold uppercase tracking-wider"
            >
              Terapkan Radius Sekarang
            </button>
          </div>
        )}
      </ModalDialog>

      {/* Edit Biodata Modal */}
      <ModalDialog
        open={bioModalOpen}
        title="Ubah Biodata Super Admin"
        subtitle="Perubahan profil akan tercatat di log audit Cluster JKT-01."
        onClose={() => setBioModalOpen(false)}
      >
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#d4c5ac] mb-1">
              Nama Lengkap &amp; Gelar
            </label>
            <input
              type="text"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              className="w-full bg-[#201f21] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-[#e5e1e4]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#d4c5ac] mb-1">
              Kontak Operasional Darurat
            </label>
            <input
              type="text"
              value={adminPhone}
              onChange={(e) => setAdminPhone(e.target.value)}
              className="w-full bg-[#201f21] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-[#e5e1e4]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setBioModalOpen(false);
              onNotify('Biodata Diperbarui', `Profil ${adminName} berhasil disimpan.`, 'success');
            }}
            className="w-full py-3 rounded-xl bg-[#f5b700] text-[#261a00] font-bold text-xs uppercase tracking-wider"
          >
            Simpan Biodata
          </button>
        </div>
      </ModalDialog>

      {/* Change Password Modal */}
      <ModalDialog
        open={passwordModalOpen}
        title="Perbarui Kata Sandi Konsol"
        subtitle="Gunakan minimal 12 karakter dengan kombinasi simbol & angka."
        onClose={() => setPasswordModalOpen(false)}
      >
        <div className="flex flex-col gap-4">
          <input
            type="password"
            placeholder="Kata sandi saat ini"
            className="w-full bg-[#201f21] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-[#e5e1e4]"
          />
          <input
            type="password"
            placeholder="Kata sandi baru (min. 12 karakter)"
            className="w-full bg-[#201f21] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-[#e5e1e4]"
          />
          <button
            type="button"
            onClick={() => {
              setPasswordModalOpen(false);
              onNotify(
                'Kredensial Diperbarui',
                'Kata sandi terenkripsi SHA-256 berhasil diperbarui.',
                'success'
              );
            }}
            className="w-full py-3 rounded-xl bg-[#f5b700] text-[#261a00] font-bold text-xs uppercase tracking-wider"
          >
            Simpan Kata Sandi Baru
          </button>
        </div>
      </ModalDialog>
    </div>
  );
};
