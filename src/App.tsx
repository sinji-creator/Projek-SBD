import { useCallback, useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { AppShell } from './components/layout/AppShell';
import {
  ModalDialog,
  ToastContainer,
} from './components/ui/FeedbackOverlays';
import {
  INITIAL_ADMIN_SESSIONS,
  INITIAL_DEALER_HUBS,
  INITIAL_FLEET_UNITS,
  INITIAL_TRIPS,
  TENANT_CATALOG_UNITS,
  formatRupiah,
} from './data/mockFleetData';
import { AdminLokasiHubPage } from './pages/admin/AdminLokasiHubPage';
import { ArmadaDashboardPage } from './pages/admin/ArmadaDashboardPage';
import { LogTransaksiPage } from './pages/admin/LogTransaksiPage';
import { AkunProfilPage } from './pages/tenant/AkunProfilPage';
import { CariScooterPage } from './pages/tenant/CariScooterPage';
import { RiwayatNotaPage } from './pages/tenant/RiwayatNotaPage';
import { SewaSayaPage } from './pages/tenant/SewaSayaPage';
import {
  ActiveSessionLog,
  AppRoute,
  DealerHub,
  PortalMode,
  ScooterUnit,
  ToastMessage,
  TripRecord,
} from './types/fleet';

const VALID_ROUTES: AppRoute[] = [
  '/sewa-saya',
  '/cari',
  '/riwayat',
  '/akun',
  '/admin/armada',
  '/admin/transaksi',
  '/admin/lokasi-hub',
];

const MAPS_API_KEY =
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

function resolveInitialRoute(): AppRoute {
  if (typeof window !== 'undefined') {
    const path = window.location.pathname as AppRoute;
    if (VALID_ROUTES.includes(path)) {
      return path;
    }
    if (window.innerWidth < 1024) {
      return '/sewa-saya';
    }
  }
  return '/admin/armada';
}

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(resolveInitialRoute);
  const [fleet, setFleet] = useState<ScooterUnit[]>(INITIAL_FLEET_UNITS);
  const [catalog, setCatalog] = useState<ScooterUnit[]>(TENANT_CATALOG_UNITS);
  const [trips, setTrips] = useState<TripRecord[]>(INITIAL_TRIPS);
  const [hubs, setHubs] = useState<DealerHub[]>(INITIAL_DEALER_HUBS);
  const [sessions, setSessions] = useState<ActiveSessionLog[]>(
    INITIAL_ADMIN_SESSIONS
  );
  const [selectedUnitForLogs, setSelectedUnitForLogs] = useState<ScooterUnit>(
    INITIAL_FLEET_UNITS[0]
  );
  const [activeRental, setActiveRental] = useState<ScooterUnit | null>({
    ...INITIAL_FLEET_UNITS[0],
    plate: '#SC-7821',
  });
  const [walletBalance, setWalletBalance] = useState<number>(185000);
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(2);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const portalMode: PortalMode = currentRoute.startsWith('/admin')
    ? 'operator'
    : 'tenant';

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname as AppRoute;
      if (VALID_ROUTES.includes(path)) {
        setCurrentRoute(path);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((route: AppRoute) => {
    setCurrentRoute(route);
    if (typeof window !== 'undefined' && window.location.pathname !== route) {
      window.history.pushState({}, '', route);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const switchMode = useCallback(
    (mode: PortalMode) => {
      if (mode === 'operator') {
        navigate('/admin/armada');
      } else {
        navigate('/sewa-saya');
      }
    },
    [navigate]
  );

  const notify = useCallback(
    (
      title: string,
      description: string,
      variant: ToastMessage['variant'] = 'gold'
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const handleToggleRemoteLock = (unitId: string) => {
    setFleet((prev) =>
      prev.map((u) => {
        if (u.id !== unitId) return u;
        const nextLocked = !u.isLockedRemote;
        notify(
          nextLocked ? `Unit ${u.id} Dikunci OTA` : `Kunci OTA ${u.id} Dibuka`,
          nextLocked
            ? 'Motor dilumpuhkan secara aman melalui modul telemetri 4G.'
            : 'Unit kembali siap menerima sinyal aktivasi penyewa.',
          nextLocked ? 'error' : 'success'
        );
        return { ...u, isLockedRemote: nextLocked };
      })
    );
  };

  const handleSendToWorkshop = (unitId: string) => {
    setFleet((prev) =>
      prev.map((u) => {
        if (u.id !== unitId) return u;
        const alreadyService = u.status === 'service';
        notify(
          alreadyService
            ? `Unit ${u.id} Selesai Servis`
            : `Unit ${u.id} Dikirim ke Bengkel`,
          alreadyService
            ? 'Status unit dikembalikan ke Standby Siap Sewa.'
            : 'Tiket perawatan dibuat dan unit diarahkan ke Pusat Servis Kemang.',
          alreadyService ? 'success' : 'gold'
        );
        return {
          ...u,
          status: alreadyService ? 'standby' : 'service',
          statusNote: alreadyService ? 'Siap Sewa / On-Dock' : 'Jadwal Inspeksi Bengkel',
          subStatusNote: alreadyService ? 'Lolos QC Bengkel' : 'Staging Area Kemang',
          isLockedRemote: !alreadyService,
        };
      })
    );
  };

  const handleInspectUnitLogs = (unit: ScooterUnit) => {
    setSelectedUnitForLogs(unit);
    navigate('/admin/transaksi');
  };

  const handleSaveHub = (hub: DealerHub, isEdit: boolean) => {
    setHubs((prev) =>
      isEdit ? prev.map((h) => (h.id === hub.id ? hub : h)) : [...prev, hub]
    );
  };

  const handleToggleHubStatus = (hubId: string) => {
    setHubs((prev) =>
      prev.map((h) => {
        if (h.id !== hubId) return h;
        const nextStatus =
          h.status === 'Nonaktif' ? 'Operasional' : 'Nonaktif';
        notify(
          `${h.name} ${nextStatus}`,
          nextStatus === 'Nonaktif'
            ? 'Perimeter docking dinonaktifkan sementara dari peta penyewa.'
            : 'Stasiun docking kembali online di jaringan Cluster JKT-01.',
          nextStatus === 'Nonaktif' ? 'error' : 'success'
        );
        return { ...h, status: nextStatus };
      })
    );
  };

  const handleRevokeSession = (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    notify(
      'Sesi Akses Dicabut',
      'Token sesi perangkat jarak jauh telah dihentikan seketika.',
      'gold'
    );
  };

  const handleToggleBookmark = (unitId: string) => {
    setCatalog((prev) =>
      prev.map((u) => {
        if (u.id !== unitId) return u;
        const next = !u.bookmarked;
        notify(
          next ? 'Disimpan ke Favorit' : 'Dihapus dari Favorit',
          `${u.model} ${next ? 'ditambahkan ke daftar favorit Anda.' : 'dihapus.'}`,
          'cyan'
        );
        return { ...u, bookmarked: next };
      })
    );
  };

  const handleRentScooter = (unit: ScooterUnit) => {
    setActiveRental(unit);
    setWalletBalance((prev) => Math.max(0, prev - 5000));
    notify(
      `${unit.model} Berhasil Dibuka!`,
      'Biaya buka kunci Rp 5.000 terdebit. Selamat berkendara dengan aman.',
      'gold'
    );
    navigate('/sewa-saya');
  };

  const handleFinishRental = () => {
    if (!activeRental) return;
    const settledCost = 37500;
    const newTrip: TripRecord = {
      id: `#TRX-${Math.floor(9500 + Math.random() * 400)}`,
      invoiceNo: `#INV-2025-0${Math.floor(850 + Math.random() * 99)}-TRX`,
      scooterId: activeRental.id,
      scooterModel: activeRental.model.toUpperCase(),
      customerName: 'Rayhan Ardiansyah',
      customerInitials: 'RA',
      customerTier: 'VOLT Elite Club · Tier Gold',
      customerEmail: 'rayhan.ardiansyah@corporate.id',
      customerUserId: 'USR-8921-X9',
      customerKtpMasked: '3174**********02',
      durationLabel: '1 Jam 24 Mnt',
      distanceKm: 11.4,
      originHub: 'SCBD Koridor 8',
      originTime: '16:10 WIB',
      destinationHub: 'Pacific Place Hub 2',
      destinationTime: '17:34 WIB',
      dateLabel: 'Hari Ini',
      status: 'Selesai',
      paymentMethod: 'VOLT Pay (Auto-debit)',
      totalAmount: settledCost,
      barcodeCode: 'VLTSCT01-NEWTRIP',
      lineItems: [
        {
          label: 'Biaya Buka Kunci Unit (Base Unlock Fee)',
          description: 'Aktivasi sistem motor & GPS Telemetri',
          quantity: '1 Kali',
          amount: 5000,
        },
        {
          label: 'Tarif Durasi Perjalanan Berjalan',
          description: 'Tarif flat dinamis Rp 400 / menit',
          quantity: '84 Menit',
          amount: 33600,
        },
        {
          label: 'Premi Asuransi & PPN',
          description: 'Proteksi perjalanan terpadu',
          quantity: 'Included',
          amount: 2000,
        },
        {
          label: 'Diskon Keanggotaan VOLT Elite Club',
          description: 'Potongan VIP Gold',
          quantity: 'VIP',
          amount: -3100,
          isDiscount: true,
        },
      ],
    };

    setTrips((prev) => [newTrip, ...prev]);
    setWalletBalance((prev) => Math.max(0, prev - settledCost));
    setActiveRental(null);
    notify(
      'Penyewaan Selesai & Lunas',
      `Total ${formatRupiah(settledCost)} terdebit dari VOLT Pay. Nota digital tersedia di Riwayat.`,
      'success'
    );
  };

  const handleTopUpWallet = (amount: number) => {
    setWalletBalance((prev) => Math.max(0, prev + amount));
    if (amount > 0) {
      notify(
        'Top Up VOLT Pay Berhasil',
        `Saldo bertambah ${formatRupiah(amount)} secara instan.`,
        'success'
      );
    }
  };

  const activeFleetCount =
    142 + fleet.filter((u) => u.status === 'in-use').length - 2;

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={['marker']}
      language="id"
      region="ID"
    >
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <AppShell
      currentRoute={currentRoute}
      portalMode={portalMode}
      onNavigate={navigate}
      onSwitchMode={switchMode}
      globalSearch={globalSearch}
      onGlobalSearchChange={setGlobalSearch}
      onOpenNotifications={() => {
        setNotificationsOpen(true);
        setUnreadNotifications(0);
      }}
      unreadNotifications={unreadNotifications}
      activeFleetCount={activeFleetCount}
      totalFleetCount={150}
    >
      {currentRoute === '/admin/armada' && (
        <ArmadaDashboardPage
          fleet={fleet}
          hubs={hubs}
          globalSearch={globalSearch}
          onToggleRemoteLock={handleToggleRemoteLock}
          onSendToWorkshop={handleSendToWorkshop}
          onInspectUnitLogs={handleInspectUnitLogs}
          onNavigate={navigate}
          onNotify={notify}
        />
      )}

      {currentRoute === '/admin/transaksi' && (
        <LogTransaksiPage
          selectedUnit={selectedUnitForLogs}
          trips={trips}
          onBackToFleet={() => navigate('/admin/armada')}
          onNotify={notify}
        />
      )}

      {currentRoute === '/admin/lokasi-hub' && (
        <AdminLokasiHubPage
          hubs={hubs}
          sessions={sessions}
          onSaveHub={handleSaveHub}
          onToggleHubStatus={handleToggleHubStatus}
          onRevokeSession={handleRevokeSession}
          onNotify={notify}
        />
      )}

      {currentRoute === '/sewa-saya' && (
        <SewaSayaPage
          activeRental={activeRental}
          walletBalance={walletBalance}
          onFinishRental={handleFinishRental}
          onTopUpWallet={handleTopUpWallet}
          onNavigate={navigate}
          onNotify={notify}
        />
      )}

      {currentRoute === '/cari' && (
        <CariScooterPage
          catalog={catalog}
          globalSearch={globalSearch}
          onToggleBookmark={handleToggleBookmark}
          onRentScooter={handleRentScooter}
          onNotify={notify}
        />
      )}

      {currentRoute === '/riwayat' && (
        <RiwayatNotaPage
          trips={trips}
          onNavigate={navigate}
          onNotify={notify}
        />
      )}

      {currentRoute === '/akun' && (
        <AkunProfilPage
          walletBalance={walletBalance}
          onTopUpWallet={handleTopUpWallet}
          onNotify={notify}
        />
      )}

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }
      />

      <ModalDialog
        open={notificationsOpen}
        title="Pusat Notifikasi Telemetri"
        subtitle="Pembaruan operasional armada dan akun VIP real-time."
        onClose={() => setNotificationsOpen(false)}
      >
        <div className="flex flex-col gap-3">
          <div className="p-3.5 rounded-xl bg-[#201f21] border border-white/[0.06]">
            <p className="text-xs font-bold text-[#ffd88a]">
              Peringatan BMS #SCT-03 · Pusat Servis Kemang
            </p>
            <p className="text-xs text-[#d4c5ac] mt-1">
              Tegangan sel baterai di bawah ambang normal (14%). Unit dikunci otomatis via OTA.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#201f21] border border-white/[0.06]">
            <p className="text-xs font-bold text-[#80ecff]">
              Voucher VIP Gold Aktif · WEEKENDVOLT
            </p>
            <p className="text-xs text-[#d4c5ac] mt-1">
              Diskon 20% tersedia untuk penyewaan akhir pekan di seluruh hub SCBD &amp; Senayan.
            </p>
          </div>
        </div>
      </ModalDialog>
    </AppShell>
    </APIProvider>
  );
}
