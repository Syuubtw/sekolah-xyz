'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@sekolah-xyz/ui';
import { loginRequest } from '../../lib/api';

const DEMO_ACCOUNTS = [
  { label: 'Super Admin', email: 'admin@sekolahxyz.sch.id' },
  { label: 'Kepala Sekolah', email: 'kepsek@sekolahxyz.sch.id' },
  { label: 'Admin Humas', email: 'humas@sekolahxyz.sch.id' },
  { label: 'Wali Kelas', email: 'ratna.guru@sekolahxyz.sch.id' },
  { label: 'Guru Mapel', email: 'hendra.fisika@sekolahxyz.sch.id' },
  { label: 'Guru BK', email: 'bk@sekolahxyz.sch.id' },
  { label: 'Bendahara Sekolah', email: 'tu.keuangan@sekolahxyz.sch.id' },
  { label: 'Bendahara Kelas', email: 'siti.murid@sekolahxyz.sch.id' },
  { label: 'Murid', email: 'andi.murid@sekolahxyz.sch.id' },
  { label: 'Orang Tua', email: 'ortu.andi@sekolahxyz.sch.id' },
] as const;

const WEB_URL = process.env.NEXT_PUBLIC_WEB_URL ?? 'http://localhost:3000';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin(targetEmail: string, targetPassword: string) {
    setError(null);
    setSubmitting(true);
    try {
      await loginRequest(targetEmail, targetPassword);
      router.push('/');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat login');
    } finally {
      setSubmitting(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void handleLogin(email, password);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-stone-200 bg-white p-6 sm:p-8">
        <header className="border-b border-stone-200 pb-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
            Portal Akademik &amp; Keuangan
          </p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900">
            Masuk ke LMS Sekolah XYZ
          </h1>
          <p className="mt-1 text-sm text-stone-700">
            Gunakan akun sekolah Anda untuk mengakses jadwal, presensi, dan kas kelas.
          </p>
        </header>

        <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-stone-900">
              Email Sekolah
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@sekolahxyz.sch.id"
              className="mt-1.5 block min-h-[44px] w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-500 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-stone-900">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="mt-1.5 block min-h-[44px] w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-500 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800"
            />
          </div>

          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
          </Button>
        </form>

        <section className="mt-6 border-t border-stone-200 pt-5" aria-label="Akun Demo">
          <p className="text-xs font-medium text-stone-700">
            Login Cepat (Akun Demo Ter-seed, password: <code className="font-mono">Password123!</code>):
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <Button
                key={acc.email}
                type="button"
                variant="outline"
                size="sm"
                disabled={submitting}
                onClick={() => {
                  setEmail(acc.email);
                  setPassword('Password123!');
                  void handleLogin(acc.email, 'Password123!');
                }}
              >
                {acc.label}
              </Button>
            ))}
          </div>
        </section>

        <footer className="mt-6 border-t border-stone-200 pt-4 text-center">
          <a
            href={WEB_URL}
            className="text-sm font-medium text-emerald-800 underline underline-offset-4 hover:text-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800"
          >
            Kembali ke Website Profil Sekolah
          </a>
        </footer>
      </div>
    </main>
  );
}
