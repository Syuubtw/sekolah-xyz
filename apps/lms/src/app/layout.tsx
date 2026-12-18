import type { Metadata } from 'next';
import { Instrument_Serif, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LMS & Keuangan | SMA Negeri XYZ',
  description: 'Portal operasional akademik, presensi, CBT, pembelajaran, dan keuangan sekolah.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${plusJakarta.variable} ${instrumentSerif.variable}`}>
      <body className="min-h-screen bg-[#F4F7FB] font-sans text-[#0B192C] antialiased">
        {children}
      </body>
    </html>
  );
}
