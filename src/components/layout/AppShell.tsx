import React, { useState } from 'react';
import { AppRoute, PortalMode } from '../../types/fleet';
import { MaterialIcon } from '../ui/MaterialIcon';

interface AppShellProps {
  currentRoute: AppRoute;
  portalMode: PortalMode;
  onNavigate: (route: AppRoute) => void;
  onSwitchMode: (mode: PortalMode) => void;
  globalSearch: string;
  onGlobalSearchChange: (val: string) => void;
  onOpenNotifications: () => void;
  unreadNotifications: number;
  activeFleetCount: number;
  totalFleetCount: number;
  children: React.ReactNode;
}

interface NavItem {
  route: AppRoute;
  label: string;
  shortLabel: string;
  iconName: string;
}

const OPERATOR_NAV: NavItem[] = [
  { route: '/admin/armada', label: 'Armada & Unit Status', shortLabel: 'Armada', iconName: 'grid_view' },
  { route: '/admin/transaksi', label: 'Log & Transaksi', shortLabel: 'Transaksi', iconName: 'receipt_long' },
  { route: '/admin/lokasi-hub', label: 'Admin & Lokasi Hub', shortLabel: 'Lokasi Hub', iconName: 'tune' },
];

const TENANT_NAV: NavItem[] = [
  { route: '/sewa-saya', label: 'Sewa Saya', shortLabel: 'Sewa Saya', iconName: 'electric_scooter' },
  { route: '/cari', label: 'Cari Skuter', shortLabel: 'Cari', iconName: 'search' },
  { route: '/riwayat', label: 'Riwayat & Nota', shortLabel: 'Riwayat', iconName: 'receipt_long' },
  { route: '/akun', label: 'Akun & Profil', shortLabel: 'Akun', iconName: 'account_circle' },
];

export const AppShell: React.FC<AppShellProps> = ({
  currentRoute,
  portalMode,
  onNavigate,
  onSwitchMode,
  globalSearch,
  onGlobalSearchChange,
  onOpenNotifications,
  unreadNotifications,
  activeFleetCount,
  totalFleetCount,
  children,
}) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const currentTenantTab =
    TENANT_NAV.find((item) => item.route === currentRoute)?.shortLabel || 'Sewa Saya';
  const currentOperatorTitle =
    OPERATOR_NAV.find((item) => item.route === currentRoute)?.label || 'Armada & Unit Status';

  const handleNavClick = (route: AppRoute) => {
    onNavigate(route);
    setMobileDrawerOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#131315] text-[#e5e1e4] flex flex-col lg:flex-row">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-72 bg-[#0e0e10] border-r border-white/[0.06] z-40 flex-col justify-between py-6 px-4 shadow-[4px_0_24px_rgba(0,0,0,0.45)]">
        <div className="flex flex-col gap-6">
          {/* Brand Lockup matching screenshot */}
          <div className="flex items-center gap-3 px-2">
            {portalMode === 'operator' ? (
              <div className="h-10 w-10 rounded-xl bg-[#f5b700] text-[#261a00] flex items-center justify-center shadow-[0_0_20px_rgba(245,183,0,0.3)] shrink-0">
                <MaterialIcon name="electric_scooter" className="text-[22px]" filled />
              </div>
            ) : (
              <div className="h-10 w-10 rounded-xl bg-[#2a2a2c] border border-white/[0.08] text-[#f5b700] flex items-center justify-center shadow-[0_0_20px_rgba(245,183,0,0.18)] shrink-0">
                <MaterialIcon name="bolt" className="text-[22px]" filled />
              </div>
            )}
            <div className="min-w-0">
              <span className="block text-base font-bold tracking-tight text-[#e5e1e4] truncate">
                {portalMode === 'operator' ? 'VOLT FLEET' : 'VOLT MOBILITY'}
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-widest text-[#ffd88a]">
                {portalMode === 'operator' ? 'COMMAND CONSOLE' : 'VIP RIDER PORTAL'}
              </span>
            </div>
          </div>

          {/* Role Switcher */}
          <div className="bg-[#201f21] border border-white/[0.06] rounded-full p-1 flex items-center">
            <button
              type="button"
              onClick={() => onSwitchMode('tenant')}
              className={`flex-1 py-1.5 px-3 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                portalMode === 'tenant'
                  ? 'bg-[#f5b700] text-[#261a00] shadow-[0_0_12px_rgba(245,183,0,0.25)]'
                  : 'text-[#d4c5ac] hover:text-[#e5e1e4]'
              }`}
            >
              Tenant
            </button>
            <button
              type="button"
              onClick={() => onSwitchMode('operator')}
              className={`flex-1 py-1.5 px-3 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                portalMode === 'operator'
                  ? 'bg-[#f5b700] text-[#261a00] shadow-[0_0_12px_rgba(245,183,0,0.25)]'
                  : 'text-[#d4c5ac] hover:text-[#e5e1e4]'
              }`}
            >
              Operator
            </button>
          </div>

          <div className="px-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#9c8f78]">
              {portalMode === 'operator'
                ? 'MANAJEMEN ARMADA & OPERASIONAL'
                : 'NAVIGASI PENYEWA EKSEKUTIF'}
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5">
            {(portalMode === 'operator' ? OPERATOR_NAV : TENANT_NAV).map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavClick(item.route)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all text-left whitespace-nowrap ${
                    active
                      ? 'bg-[#f5b700] text-[#261a00] font-semibold shadow-[0_0_16px_rgba(245,183,0,0.22)]'
                      : 'text-[#d4c5ac] hover:bg-[#201f21] hover:text-[#e5e1e4]'
                  }`}
                >
                  <MaterialIcon
                    name={item.iconName}
                    className="text-[20px] shrink-0"
                    filled={active}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Status & Identity */}
        <div className="flex flex-col gap-4">
          <div className="bg-[#1b1b1d] border border-white/[0.06] rounded-xl p-4 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#9c8f78]">
                {portalMode === 'operator' ? 'HUB TELEMETRI' : 'STATUS KEANGGOTAAN'}
              </span>
              <span className="h-2 w-2 rounded-full bg-[#80ecff] animate-pulse" />
            </div>
            <p className="text-sm font-bold text-[#e5e1e4] tabular-nums">
              {portalMode === 'operator'
                ? `${activeFleetCount} / ${totalFleetCount} Unit Aktif`
                : 'TIER 4 · VIP SOVEREIGN'}
            </p>
            <p className="text-xs text-[#d4c5ac]">
              {portalMode === 'operator'
                ? 'Optimalitas Baterai 94.2%'
                : '820 / 1.000 XP menuju Apex'}
            </p>
          </div>

          <div className="flex items-center gap-3 px-2">
            <div className="h-9 w-9 rounded-full bg-[#ffd88a] text-[#402d00] flex items-center justify-center shrink-0">
              <MaterialIcon name="person" className="text-[20px]" filled />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#e5e1e4] truncate">
                {portalMode === 'operator' ? 'Bambang FleetOps' : 'Rayhan Ardiansyah'}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#ffd88a]">
                {portalMode === 'operator' ? 'LEAD CONTROLLER' : 'VIP GOLD RIDER'}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile & Tablet Slide-over Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/75 backdrop-blur-sm flex"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] h-full bg-[#0e0e10] border-r border-white/[0.08] p-5 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-[#f5b700] text-[#261a00] flex items-center justify-center">
                    <MaterialIcon name="electric_scooter" className="text-[20px]" filled />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#e5e1e4]">
                      {portalMode === 'operator' ? 'VOLT FLEET' : 'VOLT MOBILITY'}
                    </p>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#ffd88a]">
                      {portalMode === 'operator' ? 'COMMAND CONSOLE' : 'VIP RIDER PORTAL'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Tutup menu"
                  className="h-10 w-10 rounded-xl bg-[#201f21] text-[#e5e1e4] flex items-center justify-center"
                >
                  <MaterialIcon name="close" className="text-[20px]" />
                </button>
              </div>

              <div className="bg-[#201f21] border border-white/[0.06] rounded-full p-1 flex items-center">
                <button
                  type="button"
                  onClick={() => {
                    onSwitchMode('tenant');
                    setMobileDrawerOpen(false);
                  }}
                  className={`flex-1 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                    portalMode === 'tenant'
                      ? 'bg-[#f5b700] text-[#261a00]'
                      : 'text-[#d4c5ac]'
                  }`}
                >
                  Tenant
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSwitchMode('operator');
                    setMobileDrawerOpen(false);
                  }}
                  className={`flex-1 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                    portalMode === 'operator'
                      ? 'bg-[#f5b700] text-[#261a00]'
                      : 'text-[#d4c5ac]'
                  }`}
                >
                  Operator
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#9c8f78] px-2 mb-1">
                  Halaman {portalMode === 'operator' ? 'Operator' : 'Penyewa'}
                </span>
                {(portalMode === 'operator' ? OPERATOR_NAV : TENANT_NAV).map((item) => {
                  const active = currentRoute === item.route;
                  return (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => handleNavClick(item.route)}
                      className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm transition-colors ${
                        active
                          ? 'bg-[#f5b700] text-[#261a00] font-semibold'
                          : 'text-[#d4c5ac] hover:bg-[#201f21]'
                      }`}
                    >
                      <MaterialIcon
                        name={item.iconName}
                        className="text-[20px] shrink-0"
                        filled={active}
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#1b1b1d] border border-white/[0.06]">
              <p className="text-xs font-semibold text-[#e5e1e4]">
                {portalMode === 'operator' ? 'Bambang FleetOps' : 'Rayhan Ardiansyah'}
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#ffd88a] mt-0.5">
                {portalMode === 'operator'
                  ? 'Lead Controller · Cluster JKT-01'
                  : 'VIP Sovereign · #USR-8921-X9'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen w-full">
        {/* Top Sticky Header */}
        <header className="sticky top-0 z-30 pt-safe bg-[#0e0e10]/90 backdrop-blur-xl border-b border-white/[0.06]">
          <div className="h-14 lg:h-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            {/* Left: Mobile Logo + Title OR Desktop Search */}
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Mobile Brand Logo matching screenshots */}
              {portalMode === 'tenant' ? (
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  aria-label="Buka menu navigasi"
                  className="lg:hidden flex items-center gap-2.5 min-w-0 text-left group"
                >
                  <div className="h-9 w-9 rounded-xl bg-[#2a2a2c] border border-white/[0.08] flex items-center justify-center shrink-0 group-active:scale-95 transition-transform">
                    <MaterialIcon
                      name="bolt"
                      className="text-[20px] text-[#f5b700]"
                      filled
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#f5b700] leading-tight">
                      VOLT MOBILITY
                    </span>
                    <h1 className="text-sm font-bold text-[#e5e1e4] truncate leading-tight">
                      {currentTenantTab}
                    </h1>
                  </div>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  aria-label="Buka menu navigasi"
                  className="lg:hidden flex items-center gap-2.5 min-w-0 text-left group"
                >
                  <div className="h-9 w-9 rounded-xl bg-[#f5b700] text-[#261a00] flex items-center justify-center shrink-0 group-active:scale-95 transition-transform">
                    <MaterialIcon
                      name="electric_scooter"
                      className="text-[20px]"
                      filled
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#f5b700] leading-tight">
                      VOLT FLEET
                    </span>
                    <h1 className="text-sm font-bold text-[#e5e1e4] truncate leading-tight">
                      {currentOperatorTitle}
                    </h1>
                  </div>
                </button>
              )}

              {/* Desktop Search Input */}
              <div className="hidden lg:flex items-center gap-2.5 bg-[#1b1b1d] border border-white/[0.06] px-4 py-2.5 rounded-full w-96 focus-within:border-[#f5b700]/60 transition-colors">
                <MaterialIcon name="search" className="text-[18px] text-[#9c8f78] shrink-0" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => onGlobalSearchChange(e.target.value)}
                  placeholder={
                    portalMode === 'operator'
                      ? 'Cari ID Scooter, Pelat, atau No. Transaksi...'
                      : 'Cari model skuter, hub SCBD, atau riwayat trip...'
                  }
                  className="bg-transparent border-none text-sm text-[#e5e1e4] placeholder:text-[#9c8f78] focus:outline-none w-full"
                />
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {/* Quick Mode Switch Pill on Mobile/Tablet */}
              <button
                type="button"
                onClick={() =>
                  onSwitchMode(portalMode === 'tenant' ? 'operator' : 'tenant')
                }
                className="lg:hidden px-3 py-1.5 rounded-full bg-[#201f21] border border-white/[0.08] text-[10px] font-bold uppercase tracking-wider text-[#ffd88a] hover:bg-[#2a2a2c] whitespace-nowrap"
              >
                {portalMode === 'tenant' ? 'Operator' : 'Tenant'}
              </button>

              <div className="hidden md:flex items-center gap-2 bg-[#1b1b1d] border border-white/[0.06] px-3.5 py-2 rounded-full">
                <span className="h-2 w-2 rounded-full bg-[#f5b700]" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#e5e1e4] whitespace-nowrap">
                  GPS Geofence: Aktif
                </span>
              </div>

              <button
                type="button"
                onClick={onOpenNotifications}
                aria-label="Notifikasi"
                className="relative h-9 w-9 rounded-full bg-[#1b1b1d] border border-white/[0.06] flex items-center justify-center text-[#d4c5ac] hover:text-[#e5e1e4] hover:bg-[#2a2a2c] transition-colors shrink-0"
              >
                <MaterialIcon name="notifications" className="text-[20px]" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#ffb4ab]" />
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  handleNavClick(
                    portalMode === 'operator' ? '/admin/lokasi-hub' : '/akun'
                  )
                }
                aria-label="Profil pengguna"
                className="h-9 w-9 rounded-full bg-[#ffd88a] text-[#402d00] flex items-center justify-center shrink-0 hover:bg-[#f5b700] transition-colors"
              >
                <MaterialIcon name="person" className="text-[20px]" filled />
              </button>
            </div>
          </div>
        </header>

        {/* Main View Canvas */}
        <main
          className={`flex-1 w-full bg-[#131315] ${
            portalMode === 'tenant' ? 'pb-24 lg:pb-10' : 'pb-20 lg:pb-10'
          }`}
        >
          {children}
        </main>
      </div>

      {/* Mobile & Tablet Fixed Bottom Tab Bar */}
      <nav
        aria-label="Navigasi utama"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe bg-[#1b1b1d]/95 backdrop-blur-xl border-t border-white/[0.08] shadow-[0_-6px_24px_rgba(0,0,0,0.65)]"
      >
        <div
          className={`grid h-16 px-2 ${
            portalMode === 'tenant' ? 'grid-cols-4' : 'grid-cols-3'
          }`}
        >
          {(portalMode === 'tenant' ? TENANT_NAV : OPERATOR_NAV).map((item) => {
            const active = currentRoute === item.route;
            const label = item.shortLabel;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNavClick(item.route)}
                className={`flex flex-col items-center justify-center min-h-[44px] transition-colors ${
                  active
                    ? 'text-[#f5b700] font-semibold'
                    : 'text-[#d4c5ac] hover:text-[#e5e1e4]'
                }`}
              >
                <MaterialIcon
                  name={item.iconName}
                  className="text-[22px]"
                  filled={active}
                />
                <span className="text-[11px] mt-0.5 whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
