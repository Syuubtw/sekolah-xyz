'use client';

import Link from 'next/link';
import { LmsShell } from '../components/lms-shell';

const MODULES = [
  { href: '/akademik', title: 'Akademik & Jadwal', desc: 'Tahun ajaran, daftar kelas, mata pelajaran, dan jadwal pelajaran.' },
  { href: '/pembelajaran', title: 'Materi & Tugas', desc: 'Akses materi pembelajaran serta unggah dan kumpulkan tugas kelas.' },
  { href: '/presensi', title: 'Presensi & Izin', desc: 'Sesi QR dinamis per mapel, pengajuan izin/sakit, dan persetujuan wali kelas.' },
  { href: '/cbt', title: 'Ujian CBT', desc: 'Bank soal, persetujuan paket ujian, timer server, auto-save, dan monitoring.' },
  { href: '/bk', title: 'BK & Deteksi Bolos', desc: 'Poin pelanggaran/prestasi dan alert otomatis siswa bolos jam pelajaran.' },
  { href: '/rapor', title: 'Nilai & Rapor', desc: 'Kalkulasi nilai berbobot dan cetak rapor hasil belajar siswa.' },
  { href: '/kas-kelas', title: 'Kas Kelas', desc: 'Mutasi iuran, pengeluaran dengan nota, dan persetujuan wali kelas.' },
  { href: '/keuangan', title: 'Keuangan SPP', desc: 'Tagihan SPP bulanan dan verifikasi pembayaran webhook.' },
  { href: '/ppdb', title: 'Verifikasi PPDB', desc: 'Verifikasi pendaftar baru dan konversi otomatis menjadi akun Murid.' },
] as const;

export default function LmsDashboardPage() {
  return (
    <LmsShell title="Dashboard Operasional">
      {(user) => (
        <div className="space-y-6">
          <section
            aria-labelledby="roles-heading"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 id="roles-heading" className="text-lg font-bold text-slate-900">
              Identitas &amp; Hak Akses Aktif
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-600">Nama</dt>
                <dd className="mt-1 text-sm font-bold text-slate-900">{user.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-600">Email</dt>
                <dd className="mt-1 text-sm text-slate-900">{user.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-600">NISN / NIP</dt>
                <dd className="mt-1 text-sm text-slate-900">{user.nisnNip ?? '-'}</dd>
              </div>
            </dl>
            <div className="mt-5 border-t border-slate-200 pt-4">
              <h3 className="text-sm font-semibold text-slate-900">Role &amp; Scope</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {user.roles.map((role) => (
                  <li
                    key={role.id}
                    className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-900"
                  >
                    {role.roleName} ({role.scopeType}
                    {role.scopeId ? `: ${role.scopeId.slice(0, 8)}...` : ''})
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section aria-label="Menu Modul LMS" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((mod) => (
              <Link
                key={mod.href}
                href={mod.href}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-blue-600 hover:shadow-md"
              >
                <h3 className="text-base font-bold text-slate-900">{mod.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{mod.desc}</p>
              </Link>
            ))}
          </section>
        </div>
      )}
    </LmsShell>
  );
}
