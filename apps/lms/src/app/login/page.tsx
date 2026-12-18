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
    <main className="grid min-h-screen lg:grid-cols-12">
      {/* Left Brand Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 p-10 text-white lg:col-span-5 lg:flex">
        <div>
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-sm font-extrabold text-white shadow-sm"
            >
              XYZ
            </span>
            <div>
              <p className="text-base font-bold">SMA Negeri XYZ</p>
              <p className="text-xs text-blue-200">Learning Management &amp; Finance Portal</p>
            </div>
          </div>

          <h1 className="mt-10 text-3xl font-extrabold leading-tight">
            Satu Portal Terpadu untuk Akademik, CBT, Presensi, dan Keuangan.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-blue-100">
            Akses jadwal pelajaran, ujian CBT terjadwal, presensi QR 2 lapisan, buku kas kelas transparan, hingga rapor dan tagihan SPP.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-blue-700/60 bg-blue-950/60 p-2 shadow-xl">
          <img
            src="/images/hero-campus.jpg"
            alt="Gedung sekolah SMA Negeri XYZ"
            width={1280}
            height={720}
            className="aspect-video w-full rounded-xl object-cover"
          />
        </div>
      </aside>

      {/* Right Login Form */}
      <section className="flex items-center justify-center bg-slate-50 px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <header className="border-b border-slate-200 pb-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Portal Akademik &amp; Keuangan
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
              Masuk ke LMS Sekolah XYZ
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Gunakan akun sekolah Anda untuk mengakses dashboard sesuai hak akses.
            </p>
          </header>

          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-900">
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
                className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-900">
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
                className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
            </Button>
          </form>

          <section className="mt-6 border-t border-slate-200 pt-5" aria-label="Akun Demo">
            <p className="text-xs font-medium text-slate-700">
              Login Cepat (Akun Demo Ter-seed, password: <code className="font-mono font-semibold">Password123!</code>):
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

          <footer className="mt-6 border-t border-slate-200 pt-4 text-center">
            <a
              href={WEB_URL}
              className="text-sm font-semibold text-blue-700 underline underline-offset-4 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              Kembali ke Website Profil Sekolah
            </a>
          </footer>
        </div>
      </section>
    </main>
  );
}
