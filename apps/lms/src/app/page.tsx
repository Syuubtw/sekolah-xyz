'use client';

import Link from 'next/link';
import { LmsShell } from '../components/lms-shell';

export default function LmsDashboardPage() {
  return (
    <LmsShell title="Dashboard Operasional">
      {(user) => (
        <div className="space-y-6">
          <section
            aria-labelledby="roles-heading"
            className="rounded-lg border border-stone-200 bg-white p-6"
          >
            <h2 id="roles-heading" className="text-lg font-semibold text-stone-900">
              Identitas &amp; Hak Akses Aktif
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium uppercase text-stone-600">Nama</dt>
                <dd className="mt-1 text-sm font-semibold text-stone-900">{user.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase text-stone-600">Email</dt>
                <dd className="mt-1 text-sm text-stone-900">{user.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase text-stone-600">NISN / NIP</dt>
                <dd className="mt-1 text-sm text-stone-900">{user.nisnNip ?? '-'}</dd>
              </div>
            </dl>
            <div className="mt-5 border-t border-stone-200 pt-4">
              <h3 className="text-sm font-semibold text-stone-900">Role &amp; Scope</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {user.roles.map((role) => (
                  <li
                    key={role.id}
                    className="rounded-md border border-emerald-800 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-900"
                  >
                    {role.roleName} ({role.scopeType}
                    {role.scopeId ? `: ${role.scopeId.slice(0, 8)}...` : ''})
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section aria-label="Menu Modul LMS" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/akademik"
              className="rounded-lg border border-stone-200 bg-white p-5 transition-colors hover:border-emerald-800"
            >
              <h3 className="text-base font-semibold text-stone-900">Akademik &amp; Jadwal</h3>
              <p className="mt-1 text-sm text-stone-700">
                Tahun ajaran, daftar kelas, mata pelajaran, dan jadwal pelajaran.
              </p>
            </Link>
            <Link
              href="/pembelajaran"
              className="rounded-lg border border-stone-200 bg-white p-5 transition-colors hover:border-emerald-800"
            >
              <h3 className="text-base font-semibold text-stone-900">Materi &amp; Tugas</h3>
              <p className="mt-1 text-sm text-stone-700">
                Akses materi pembelajaran serta unggah dan kumpulkan tugas kelas.
              </p>
            </Link>
            <Link
              href="/presensi"
              className="rounded-lg border border-stone-200 bg-white p-5 transition-colors hover:border-emerald-800"
            >
              <h3 className="text-base font-semibold text-stone-900">Presensi &amp; Izin</h3>
              <p className="mt-1 text-sm text-stone-700">
                Sesi QR dinamis per mapel, pengajuan izin/sakit, dan persetujuan wali kelas.
              </p>
            </Link>
            <Link
              href="/cbt"
              className="rounded-lg border border-stone-200 bg-white p-5 transition-colors hover:border-emerald-800"
            >
              <h3 className="text-base font-semibold text-stone-900">Ujian CBT</h3>
              <p className="mt-1 text-sm text-stone-700">
                Bank soal, persetujuan paket ujian, timer server, auto-save, dan monitoring.
              </p>
            </Link>
            <Link
              href="/bk"
              className="rounded-lg border border-stone-200 bg-white p-5 transition-colors hover:border-emerald-800"
            >
              <h3 className="text-base font-semibold text-stone-900">BK &amp; Deteksi Bolos</h3>
              <p className="mt-1 text-sm text-stone-700">
                Poin pelanggaran/prestasi dan alert otomatis siswa bolos jam pelajaran.
              </p>
            </Link>
            <Link
              href="/rapor"
              className="rounded-lg border border-stone-200 bg-white p-5 transition-colors hover:border-emerald-800"
            >
              <h3 className="text-base font-semibold text-stone-900">Nilai &amp; Rapor</h3>
              <p className="mt-1 text-sm text-stone-700">
                Kalkulasi nilai berbobot dan cetak rapor hasil belajar siswa.
              </p>
            </Link>
            <Link
              href="/kas-kelas"
              className="rounded-lg border border-stone-200 bg-white p-5 transition-colors hover:border-emerald-800"
            >
              <h3 className="text-base font-semibold text-stone-900">Kas Kelas</h3>
              <p className="mt-1 text-sm text-stone-700">
                Mutasi iuran, pengeluaran dengan nota, dan persetujuan wali kelas.
              </p>
            </Link>
          </section>
        </div>
      )}
    </LmsShell>
  );
}
