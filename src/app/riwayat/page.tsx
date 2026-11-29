'use client';

import { useVoltApp } from '../../components/providers/VoltAppProvider';
import { RiwayatNotaPage } from '../../views/tenant/RiwayatNotaPage';

export default function RiwayatNotaRoute() {
  const { trips, navigate, notify } = useVoltApp();

  return (
    <RiwayatNotaPage trips={trips} onNavigate={navigate} onNotify={notify} />
  );
}
