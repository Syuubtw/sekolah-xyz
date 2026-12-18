import type { Metadata } from 'next';
import { SiteFooter } from '../components/site-footer';
import { SiteHeader } from '../components/site-header';
import { getSchoolProfile } from '../lib/public-api';
import './globals.css';

export const metadata: Metadata = {
  title: 'SMA Negeri XYZ | Portal Resmi Sekolah',
  description:
    'Website profil resmi SMA Negeri XYZ: informasi akademik, direktori guru, berita, dan akses LMS.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const data = await getSchoolProfile();
  const schoolName = data?.profile?.name ?? 'SMA Negeri XYZ';
  const address = data?.profile?.address ?? 'Alamat sekolah belum tersedia';
  const phone = data?.profile?.phone ?? '-';
  const email = data?.profile?.email ?? 'info@sekolahxyz.sch.id';

  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col bg-stone-50 text-stone-900 antialiased">
        <SiteHeader schoolName={schoolName} />
        <div className="flex-1">{children}</div>
        <SiteFooter schoolName={schoolName} address={address} phone={phone} email={email} />
      </body>
    </html>
  );
}
