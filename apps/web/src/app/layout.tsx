import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SMA Negeri XYZ | Portal Resmi Sekolah',
  description: 'Website profil resmi SMA Negeri XYZ: informasi akademik, direktori guru, berita, dan PPDB.',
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
