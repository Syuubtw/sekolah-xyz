'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { AuthUserDto } from '@sekolah-xyz/types';
import { Button } from '@sekolah-xyz/ui';
import { fetchCurrentUser, logoutRequest } from '../lib/api';

const LMS_NAV = [
  { href: '/', label: 'Dashboard' },
  { href: '/akademik', label: 'Akademik' },
  { href: '/pembelajaran', label: 'Materi' },
  { href: '/presensi', label: 'Presensi' },
  { href: '/cbt', label: 'CBT' },
  { href: '/bk', label: 'BK' },
  { href: '/rapor', label: 'Rapor' },
  { href: '/kas-kelas', label: 'Kas Kelas' },
  { href: '/keuangan', label: 'SPP' },
  { href: '/ppdb', label: 'PPDB' },
] as const;

const WEB_URL = process.env.NEXT_PUBLIC_WEB_URL ?? 'http://localhost:3000';

export function LmsShell({
  title,
  children,
}: {
  title: string;
  children: (user: AuthUserDto) => ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUserDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((current) => {
        if (!active) return;
        if (!current) {
          router.replace('/login');
          return;
        }
        setUser(current);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Gagal memuat sesi LMS');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutRequest();
      router.replace('/login');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal keluar');
      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-6">
        <p className="text-sm font-medium text-slate-700">Memuat portal LMS...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-start justify-center px-6">
        <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </div>
        <Button className="mt-4" onClick={() => router.push('/login')}>
          Ke Halaman Login
        </Button>
      </main>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-2.5 text-base font-bold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <img
              src="/images/logo-sekolah.svg"
              alt="Logo SMA Negeri XYZ"
              width={34}
              height={34}
              className="h-8 w-8 shrink-0"
            />
            <span>Portal SMA Negeri XYZ</span>
          </Link>

          <div className="hidden items-center gap-3 md:flex">
            <a
              href={WEB_URL}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Website Profil
            </a>
            <Button variant="destructive" size="sm" disabled={loggingOut} onClick={handleLogout}>
              {loggingOut ? 'Keluar...' : 'Keluar'}
            </Button>
          </div>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="lms-mobile-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 md:hidden"
          >
            {menuOpen ? 'Tutup' : 'Menu'}
          </button>
        </div>

        {/* Desktop Sub-Navbar */}
        <nav aria-label="Navigasi LMS" className="hidden border-t border-slate-200 bg-white md:block">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-1 px-4 py-1.5 sm:px-6">
            {LMS_NAV.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-[40px] items-center rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-700 font-semibold text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {menuOpen && (
          <nav id="lms-mobile-nav" aria-label="Navigasi LMS Mobile" className="border-t border-slate-200 bg-white px-4 py-3 text-slate-900 md:hidden">
            <ul className="space-y-1">
              {LMS_NAV.map((item) => {
                const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium ${
                        active ? 'bg-blue-700 font-semibold text-white' : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-200 pt-3">
              <a
                href={WEB_URL}
                className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900"
              >
                Website Profil
              </a>
              <Button variant="destructive" disabled={loggingOut} onClick={handleLogout}>
                {loggingOut ? 'Keluar...' : 'Keluar'}
              </Button>
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 border-b border-slate-200 pb-4">
          <h1 className="font-serif text-3xl tracking-tight text-[#0B192C] sm:text-4xl">{title}</h1>
          <p className="mt-1 text-sm text-slate-700">
            Masuk sebagai <span className="font-semibold text-[#0B192C]">{user.name}</span> ({user.email})
          </p>
        </div>
        {children(user)}
      </main>
    </div>
  );
}
