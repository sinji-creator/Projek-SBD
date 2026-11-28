export type AppRoute =
  | '/sewa-saya'
  | '/cari'
  | '/riwayat'
  | '/akun'
  | '/admin/armada'
  | '/admin/transaksi'
  | '/admin/lokasi-hub';

export type PortalMode = 'tenant' | 'operator';

export type FleetStatus = 'in-use' | 'standby' | 'service';

export interface ScooterUnit {
  id: string;
  plate: string;
  model: string;
  tier: string;
  specs: string;
  firmware: string;
  location: string;
  geofenceZone: string;
  dockBay?: string;
  batterySoc: number;
  estRangeKm: number;
  maxSpeedKph: number;
  weightOrCapacity: string;
  weightLabel: string;
  hourlyRate: number;
  dailyPackageRate: number;
  status: FleetStatus;
  statusNote: string;
  subStatusNote: string;
  odometerKm: number;
  image: string;
  categories: string[];
  isLockedRemote?: boolean;
  bookmarked?: boolean;
}

export interface InvoiceLineItem {
  label: string;
  description: string;
  quantity: string;
  amount: number;
  isDiscount?: boolean;
}

export interface TripRecord {
  id: string;
  invoiceNo: string;
  scooterId: string;
  scooterModel: string;
  customerName: string;
  customerInitials: string;
  customerTier: string;
  customerEmail: string;
  customerUserId: string;
  customerKtpMasked: string;
  durationLabel: string;
  distanceKm: number;
  originHub: string;
  originTime: string;
  destinationHub: string;
  destinationTime: string;
  dateLabel: string;
  status: 'Selesai' | 'Dibatalkan';
  paymentMethod: string;
  totalAmount: number;
  barcodeCode: string;
  lineItems: InvoiceLineItem[];
}

export interface DealerHub {
  id: string;
  code: string;
  name: string;
  categoryLabel: string;
  address: string;
  latitude: string;
  longitude: string;
  geofenceMeters: number;
  operatingHours: string;
  occupiedSlots: number;
  maxSlots: number;
  picName: string;
  picPhone: string;
  status: 'Operasional' | 'Hampir Penuh' | 'Nonaktif';
  mapXPercent: number;
  mapYPercent: number;
  accentColor: 'gold' | 'cyan' | 'slate';
}

export interface ActiveSessionLog {
  id: string;
  deviceName: string;
  deviceType: 'desktop' | 'mobile';
  details: string;
  isCurrent: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description: string;
  variant: 'gold' | 'cyan' | 'error' | 'success';
}
