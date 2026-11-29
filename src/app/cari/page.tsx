'use client';

import { useVoltApp } from '../../components/providers/VoltAppProvider';
import { CariScooterPage } from '../../views/tenant/CariScooterPage';

export default function CariScooterRoute() {
  const {
    catalog,
    globalSearch,
    handleToggleBookmark,
    handleRentScooter,
    notify,
  } = useVoltApp();

  return (
    <CariScooterPage
      catalog={catalog}
      globalSearch={globalSearch}
      onToggleBookmark={handleToggleBookmark}
      onRentScooter={handleRentScooter}
      onNotify={notify}
    />
  );
}
