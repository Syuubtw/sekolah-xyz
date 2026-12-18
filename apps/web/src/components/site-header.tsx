'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthBridgeButton } from './auth-bridge-button';

const NAV_ITEMS = [
  { href: '/', label: 'Beranda' },
  { href: '/tentang', label: 'Tentang Kami' },
  { href: '/guru', label: 'Direktori Guru' },
  { href: '/berita', label: 'Berita & Prestasi' },
  { href: '/ppdb', label: 'PPDB Online' },
  { href: '/kontak', label: 'Kontak' },
] as const;

export function SiteHeader({
  schoolName,
  phone,
  email,
}: {
  schoolName: string;
  phone?: string;
  email?: string;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Top Info Bar */}
      <div className="hidden border-b border-blue-900 bg-slate-950 text-xs text-slate-300 md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 sm:px-6">
          <p className="font-medium">
            Portal Resmi {schoolName} · Layanan Tata Usaha: Senin–Jumat, 07.00–15.00 WIB
          </p>
          <div className="flex items-center gap-4">
            {phone && <span>Telp: {phone}</span>}
            {email && (
              <a href={`mailto:${email}`} className="text-sky-300 hover:text-white hover:underline">
                {email}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex min-h-[44px] items-center gap-3 text-base font-extrabold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        >
          <img
            src="/images/logo-sekolah.svg"
            alt={`Logo ${schoolName}`}
            width={40}
            height={40}
            className="h-10 w-10 shrink-0"
          />
          <div className="leading-tight">
            <span className="block tracking-tight text-slate-900">{schoolName}</span>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-blue-700">
              Unggul · Berintegritas · Digital
            </span>
          </div>
        </Link>

        <nav aria-label="Navigasi Utama" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  active
                    ? 'bg-blue-50 text-blue-800'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:block">
          <AuthBridgeButton />
        </div>

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 lg:hidden"
        >
          {menuOpen ? 'Tutup' : 'Menu'}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Navigasi Mobile"
          className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden"
        >
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-semibold ${
                      active
                        ? 'bg-blue-50 text-blue-800'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 border-t border-slate-200 pt-3">
            <AuthBridgeButton />
          </div>
        </nav>
      )}
    </header>
  );
}
