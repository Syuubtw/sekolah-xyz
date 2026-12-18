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
        <p className="text-sm font-medium text-stone-700">Memuat portal LMS...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-start justify-center px-6">
        <div role="alert" className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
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
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="text-base font-bold text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800"
            >
              LMS SMA Negeri XYZ
            </Link>
            <nav aria-label="Navigasi LMS" className="hidden items-center gap-1 md:flex">
              {LMS_NAV.map((item) => {
                const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-[44px] items-center rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-emerald-50 text-emerald-900'
                        : 'text-stone-700 hover:bg-stone-100 hover:text-stone-900'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <a
              href={WEB_URL}
              className="inline-flex min-h-[44px] items-center rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-900 hover:bg-stone-50"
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
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-md border border-stone-300 bg-white px-3 text-sm font-medium text-stone-900 md:hidden"
          >
            {menuOpen ? 'Tutup' : 'Menu'}
          </button>
        </div>

        {menuOpen && (
          <nav id="lms-mobile-nav" aria-label="Navigasi LMS Mobile" className="border-t border-stone-200 bg-white px-4 py-3 md:hidden">
            <ul className="space-y-1">
              {LMS_NAV.map((item) => {
                const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex min-h-[44px] items-center rounded-md px-3 py-2 text-sm font-medium ${
                        active ? 'bg-emerald-50 text-emerald-900' : 'text-stone-700'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2 border-t border-stone-200 pt-3">
              <a
                href={WEB_URL}
                className="inline-flex min-h-[44px] items-center rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-900"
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
        <div className="mb-6 border-b border-stone-200 pb-4">
          <h1 className="text-2xl font-bold text-stone-900">{title}</h1>
          <p className="mt-1 text-sm text-stone-700">
            Masuk sebagai <span className="font-semibold text-stone-900">{user.name}</span> ({user.email})
          </p>
        </div>
        {children(user)}
      </main>
    </div>
  );
}
