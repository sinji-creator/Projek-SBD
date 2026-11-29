'use client';

import { useVoltApp } from '../../components/providers/VoltAppProvider';
import { SewaSayaPage } from '../../views/tenant/SewaSayaPage';

export default function SewaSayaRoute() {
  const {
    activeRental,
    walletBalance,
    handleFinishRental,
    handleTopUpWallet,
    navigate,
    notify,
  } = useVoltApp();

  return (
    <SewaSayaPage
      activeRental={activeRental}
      walletBalance={walletBalance}
      onFinishRental={handleFinishRental}
      onTopUpWallet={handleTopUpWallet}
      onNavigate={navigate}
      onNotify={notify}
    />
  );
}
