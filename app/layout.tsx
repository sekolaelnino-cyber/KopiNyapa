import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';

export const metadata: Metadata = {
  title: 'Kopi Nyapa | Kopi Terbaik & Suasana Nyaman',
  description:
    'Pesan kopi artisanal Anda dengan nyaman tanpa harus meninggalkan kursi Anda. Nikmat dalam setiap tegukan.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover' as const,
};

const snapScriptUrl =
  process.env.MIDTRANS_IS_PRODUCTION === 'true'
    ? 'https://app.midtrans.com/snap/snap.js'
    : 'https://app.sandbox.midtrans.com/snap/snap.js';
const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* Playfair Display ditambahkan untuk judul serif sesuai desain */}
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      {/* Warna dasar palet cream/brown Kopi Nyapa */}
      <body className="bg-senyap-cream text-senyap-brown antialiased selection:bg-senyap-gold/30 selection:text-senyap-brown">
        {children}
        {/* Midtrans Snap Popup Script */}
        <Script
          src={snapScriptUrl}
          data-client-key={clientKey}
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}