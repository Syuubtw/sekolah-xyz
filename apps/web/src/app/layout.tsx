import type { Metadata } from 'next';
import { Instrument_Serif, Plus_Jakarta_Sans } from 'next/font/google';
import { SiteFooter } from '../components/site-footer';
import { SiteHeader } from '../components/site-header';
import { getSchoolProfile } from '../lib/public-api';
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
  title: 'SMA Negeri XYZ | Portal Resmi Sekolah',
  description:
    'Website profil resmi SMA Negeri XYZ: informasi akademik, direktori guru, berita, PPDB, dan akses LMS.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const data = await getSchoolProfile();
  const schoolName = data?.profile?.name ?? 'SMA Negeri XYZ';
  const address = data?.profile?.address ?? 'Alamat sekolah belum tersedia';
  const phone = data?.profile?.phone ?? '-';
  const email = data?.profile?.email ?? 'info@sekolahxyz.sch.id';

  return (
    <html lang="id" className={`${plusJakarta.variable} ${instrumentSerif.variable}`}>
      <body className="flex min-h-screen flex-col bg-[#F4F7FB] font-sans text-[#0B192C] antialiased">
        <SiteHeader schoolName={schoolName} />
        <div className="flex-1">{children}</div>
        <SiteFooter schoolName={schoolName} address={address} phone={phone} email={email} />
      </body>
    </html>
  );
}
