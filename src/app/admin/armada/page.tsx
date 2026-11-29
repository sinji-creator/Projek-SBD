'use client';

import { useVoltApp } from '../../../components/providers/VoltAppProvider';
import { ArmadaDashboardPage } from '../../../views/admin/ArmadaDashboardPage';

export default function ArmadaDashboardRoute() {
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
