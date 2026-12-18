import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LMS & Keuangan | SMA Negeri XYZ',
  description: 'Portal operasional akademik, presensi, pembelajaran, dan kas sekolah.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-stone-50 text-stone-900 antialiased">
        {children}
      </body>
    </html>
  );
}
