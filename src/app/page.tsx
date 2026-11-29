'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useVoltApp } from '../components/providers/VoltAppProvider';
import { ArmadaDashboardPage } from '../views/admin/ArmadaDashboardPage';

export default function HomePage() {
  const router = useRouter();
  const {
    fleet,
    hubs,
    globalSearch,
    handleToggleRemoteLock,
    handleSendToWorkshop,
    handleInspectUnitLogs,
    navigate,
    notify,
  } = useVoltApp();

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      router.replace('/sewa-saya');
    } else {
      router.replace('/admin/armada');
    }
  }, [router]);

  return (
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
  );
}
