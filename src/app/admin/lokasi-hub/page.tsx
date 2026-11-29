'use client';

import { useVoltApp } from '../../../components/providers/VoltAppProvider';
import { AdminLokasiHubPage } from '../../../views/admin/AdminLokasiHubPage';

export default function AdminLokasiHubRoute() {
  const {
    hubs,
    sessions,
    handleSaveHub,
    handleToggleHubStatus,
    handleRevokeSession,
    notify,
  } = useVoltApp();

  return (
    <AdminLokasiHubPage
      hubs={hubs}
      sessions={sessions}
      onSaveHub={handleSaveHub}
      onToggleHubStatus={handleToggleHubStatus}
      onRevokeSession={handleRevokeSession}
      onNotify={notify}
    />
  );
}
