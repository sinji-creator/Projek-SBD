import type { Metadata, Viewport } from 'next';
import React from 'react';
import './globals.css';
import { VoltAppProvider } from '../components/providers/VoltAppProvider';

export const metadata: Metadata = {
  title: 'VOLT Mobility & Fleet Console — Ekosistem Skuter Listrik Premium',
  description:
    'Portal penyewaan skuter listrik premium dan konsol komando operasional armada VOLT Mobility yang responsif untuk mobile, tablet, dan desktop.',
  openGraph: {
    title: 'VOLT Mobility & Fleet Console',
    description:
      'Portal penyewaan skuter listrik premium dan konsol komando operasional armada VOLT Mobility.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VOLT Mobility & Fleet Console',
    description:
      'Portal penyewaan skuter listrik premium dan konsol komando operasional armada VOLT Mobility.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,300..700,0..1,-50..200"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#0e0e10] text-[#e5e1e4] antialiased selection:bg-[#f5b700] selection:text-[#261a00]">
        <VoltAppProvider>{children}</VoltAppProvider>
      </body>
    </html>
  );
}
