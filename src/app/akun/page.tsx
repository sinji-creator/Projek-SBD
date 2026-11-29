'use client';

import { useVoltApp } from '../../components/providers/VoltAppProvider';
import { AkunProfilPage } from '../../views/tenant/AkunProfilPage';

export default function AkunProfilRoute() {
  const { walletBalance, handleTopUpWallet, notify } = useVoltApp();

  return (
    <AkunProfilPage
      walletBalance={walletBalance}
      onTopUpWallet={handleTopUpWallet}
      onNotify={notify}
    />
  );
}
