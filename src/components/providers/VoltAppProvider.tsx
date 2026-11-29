'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { APIProvider } from '@vis.gl/react-google-maps';
import { AnimatePresence, motion } from 'motion/react';
import { AppShell } from '../layout/AppShell';
import { ModalDialog, ToastContainer } from '../ui/FeedbackOverlays';
import {
  INITIAL_ADMIN_SESSIONS,
  INITIAL_DEALER_HUBS,
  INITIAL_FLEET_UNITS,
  INITIAL_TRIPS,
  TENANT_CATALOG_UNITS,
  formatRupiah,
} from '../../data/mockFleetData';
import {
  ActiveSessionLog,
  AppRoute,
  DealerHub,
  PortalMode,
  ScooterUnit,
  ToastMessage,
  TripRecord,
} from '../../types/fleet';

// Tier 1 Google Maps Platform quota & auth failure guard at module root
if (typeof window !== 'undefined') {
  const win = window as unknown as {
    gm_authFailure?: () => void;
    __voltMapsGuardInstalled?: boolean;
  };
  if (!win.__voltMapsGuardInstalled) {
    win.__voltMapsGuardInstalled = true;
    win.gm_authFailure = () => {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    };

    const origConsoleError = console.error;
    console.error = (...args: unknown[]) => {
      origConsoleError.apply(console, args);
      const msg = args.map((a) => String(a)).join(' ');
      if (
        msg.includes('OverQuotaMapError') ||
        msg.includes('QuotaExceededError')
      ) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
    };
  }
}

const VALID_ROUTES: AppRoute[] = [
  '/sewa-saya',
  '/cari',
  '/riwayat',
  '/akun',
  '/admin/armada',
  '/admin/transaksi',
  '/admin/lokasi-hub',
];

const MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';

interface VoltAppContextValue {
  currentRoute: AppRoute;
  fleet: ScooterUnit[];
  catalog: ScooterUnit[];
  trips: TripRecord[];
  hubs: DealerHub[];
  sessions: ActiveSessionLog[];
  selectedUnitForLogs: ScooterUnit;
  activeRental: ScooterUnit | null;
  walletBalance: number;
  globalSearch: string;
  navigate: (route: AppRoute) => void;
  switchMode: (mode: PortalMode) => void;
  notify: (
    title: string,
    description: string,
    variant?: ToastMessage['variant']
  ) => void;
  handleToggleRemoteLock: (unitId: string) => void;
  handleSendToWorkshop: (unitId: string) => void;
  handleInspectUnitLogs: (unit: ScooterUnit) => void;
  handleSaveHub: (hub: DealerHub, isEdit: boolean) => void;
  handleToggleHubStatus: (hubId: string) => void;
  handleRevokeSession: (sessionId: string) => void;
  handleToggleBookmark: (unitId: string) => void;
  handleRentScooter: (unit: ScooterUnit) => void;
  handleFinishRental: () => void;
  handleTopUpWallet: (amount: number) => void;
}

const VoltAppContext = createContext<VoltAppContextValue | null>(null);

export function useVoltApp(): VoltAppContextValue {
  const ctx = useContext(VoltAppContext);
  if (!ctx) {
    throw new Error('useVoltApp must be used inside VoltAppProvider');
  }
  return ctx;
}

export const VoltAppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const pathname = usePathname();
  const router = useRouter();

  const currentRoute: AppRoute = useMemo(() => {
    if (pathname && VALID_ROUTES.includes(pathname as AppRoute)) {
      return pathname as AppRoute;
    }
    return '/admin/armada';
  }, [pathname]);

  const portalMode: PortalMode = currentRoute.startsWith('/admin')
    ? 'operator'
    : 'tenant';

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

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () =>
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const navigate = useCallback(
    (route: AppRoute) => {
      if (pathname !== route) {
        router.push(route);
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [pathname, router]
  );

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

  const handleToggleRemoteLock = useCallback(
    (unitId: string) => {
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
    },
    [notify]
  );

  const handleSendToWorkshop = useCallback(
    (unitId: string) => {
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
            statusNote: alreadyService
              ? 'Siap Sewa / On-Dock'
              : 'Jadwal Inspeksi Bengkel',
            subStatusNote: alreadyService
              ? 'Lolos QC Bengkel'
              : 'Staging Area Kemang',
            isLockedRemote: !alreadyService,
          };
        })
      );
    },
    [notify]
  );

  const handleInspectUnitLogs = useCallback(
    (unit: ScooterUnit) => {
      setSelectedUnitForLogs(unit);
      navigate('/admin/transaksi');
    },
    [navigate]
  );

  const handleSaveHub = useCallback((hub: DealerHub, isEdit: boolean) => {
    setHubs((prev) =>
      isEdit ? prev.map((h) => (h.id === hub.id ? hub : h)) : [...prev, hub]
    );
  }, []);

  const handleToggleHubStatus = useCallback(
    (hubId: string) => {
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
    },
    [notify]
  );

  const handleRevokeSession = useCallback(
    (sessionId: string) => {
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      notify(
        'Sesi Akses Dicabut',
        'Token sesi perangkat jarak jauh telah dihentikan seketika.',
        'gold'
      );
    },
    [notify]
  );

  const handleToggleBookmark = useCallback(
    (unitId: string) => {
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
    },
    [notify]
  );

  const handleRentScooter = useCallback(
    (unit: ScooterUnit) => {
      setActiveRental(unit);
      setWalletBalance((prev) => Math.max(0, prev - 5000));
      notify(
        `${unit.model} Berhasil Dibuka!`,
        'Biaya buka kunci Rp 5.000 terdebit. Selamat berkendara dengan aman.',
        'gold'
      );
      navigate('/sewa-saya');
    },
    [navigate, notify]
  );

  const handleFinishRental = useCallback(() => {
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
  }, [activeRental, notify]);

  const handleTopUpWallet = useCallback(
    (amount: number) => {
      setWalletBalance((prev) => Math.max(0, prev + amount));
      if (amount > 0) {
        notify(
          'Top Up VOLT Pay Berhasil',
          `Saldo bertambah ${formatRupiah(amount)} secara instan.`,
          'success'
        );
      }
    },
    [notify]
  );

  const activeFleetCount =
    142 + fleet.filter((u) => u.status === 'in-use').length - 2;

  const contextValue = useMemo<VoltAppContextValue>(
    () => ({
      currentRoute,
      fleet,
      catalog,
      trips,
      hubs,
      sessions,
      selectedUnitForLogs,
      activeRental,
      walletBalance,
      globalSearch,
      navigate,
      switchMode,
      notify,
      handleToggleRemoteLock,
      handleSendToWorkshop,
      handleInspectUnitLogs,
      handleSaveHub,
      handleToggleHubStatus,
      handleRevokeSession,
      handleToggleBookmark,
      handleRentScooter,
      handleFinishRental,
      handleTopUpWallet,
    }),
    [
      currentRoute,
      fleet,
      catalog,
      trips,
      hubs,
      sessions,
      selectedUnitForLogs,
      activeRental,
      walletBalance,
      globalSearch,
      navigate,
      switchMode,
      notify,
      handleToggleRemoteLock,
      handleSendToWorkshop,
      handleInspectUnitLogs,
      handleSaveHub,
      handleToggleHubStatus,
      handleRevokeSession,
      handleToggleBookmark,
      handleRentScooter,
      handleFinishRental,
      handleTopUpWallet,
    ]
  );

  return (
    <VoltAppContext.Provider value={contextValue}>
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
          {/* Molten Gold Route Sweep Shimmer */}
          <motion.div
            key={`sweep-${currentRoute}`}
            initial={{ scaleX: 0, opacity: 0.95 }}
            animate={{ scaleX: 1, opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left center' }}
            className="pointer-events-none sticky top-14 lg:top-20 z-20 h-[2px] w-full bg-gradient-to-r from-[#f5b700] via-[#ffd88a] to-[#80ecff] shadow-[0_0_16px_rgba(245,183,0,0.85)]"
          />

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentRoute}
              initial={{ opacity: 0, y: 18, scale: 0.992, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, scale: 0.995, filter: 'blur(4px)' }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>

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
                  Tegangan sel baterai di bawah ambang normal (14%). Unit dikunci
                  otomatis via OTA.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#201f21] border border-white/[0.06]">
                <p className="text-xs font-bold text-[#80ecff]">
                  Voucher VIP Gold Aktif · WEEKENDVOLT
                </p>
                <p className="text-xs text-[#d4c5ac] mt-1">
                  Diskon 20% tersedia untuk penyewaan akhir pekan di seluruh hub
                  SCBD &amp; Senayan.
                </p>
              </div>
            </div>
          </ModalDialog>
        </AppShell>
      </APIProvider>
    </VoltAppContext.Provider>
  );
};
