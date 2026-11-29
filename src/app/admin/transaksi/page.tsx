'use client';

import { useVoltApp } from '../../../components/providers/VoltAppProvider';
import { LogTransaksiPage } from '../../../views/admin/LogTransaksiPage';

export default function LogTransaksiRoute() {
  const { selectedUnitForLogs, trips, navigate, notify } = useVoltApp();

  return (
    <LogTransaksiPage
      selectedUnit={selectedUnitForLogs}
      trips={trips}
      onBackToFleet={() => navigate('/admin/armada')}
      onNotify={notify}
    />
  );
}
