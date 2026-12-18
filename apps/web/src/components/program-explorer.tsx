'use client';

import { useState } from 'react';
import Link from 'next/link';

interface ProgramTab {
  id: string;
  label: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  highlights: string[];
  ctaLabel: string;
  ctaHref: string;
}

const PROGRAMS: ProgramTab[] = [
  {
    id: 'cbt',
    label: 'Ujian CBT Digital',
    title: 'Evaluasi CBT Tahan Banting & Anti-Curang',
    description:
      'Setiap paket soal diverifikasi Kepala Sekolah sebelum ujian dimulai. Soal dan opsi diacak per siswa dengan timer server-authoritative dan penyimpanan jawaban otomatis.',
    image: '/images/computer-cbt.jpg',
    alt: 'Ruang ujian CBT SMA Negeri XYZ',
    highlights: [
      'Pengacakan urutan soal dan pilihan jawaban per peserta',
      'Deteksi pindah tab secara langsung di dashboard pengawas',
      'Penilaian otomatis dan sinkronisasi langsung ke buku nilai',
    ],
    ctaLabel: 'Masuk ke Modul CBT',
    ctaHref: 'http://localhost:3001/cbt',
  },
  {
    id: 'presensi',
    label: 'Presensi & BK',
    title: 'Presensi 2 Lapisan & Deteksi Bolos Otomatis',
    description:
      'Kombinasi presensi harian pagi bersama Wali Kelas dan presensi QR dinamis 30 detik di setiap jam mata pelajaran untuk mencegah siswa membolos di tengah hari.',
    image: '/images/hero-campus.jpg',
    alt: 'Aktivitas siswa di halaman SMA Negeri XYZ',
    highlights: [
      'Token QR berganti setiap 30 detik dengan tanda tangan HMAC',
      'Pengajuan surat izin atau sakit langsung diverifikasi Wali Kelas',
      'Alert otomatis ke Wali Kelas, Guru BK, dan Orang Tua',
    ],
    ctaLabel: 'Lihat Portal Presensi',
    ctaHref: 'http://localhost:3001/presensi',
  },
  {
    id: 'stem',
    label: 'Sains & Literasi',
    title: 'Pembelajaran Berbasis Riset & Perpustakaan Digital',
    description:
      'Guru mengunggah modul materi dan tugas terstruktur per kelas. Siswa mengerjakan praktikum di laboratorium sains dan ruang diskusi perpustakaan.',
    image: '/images/library-hall.jpg',
    alt: 'Perpustakaan dan ruang belajar SMA Negeri XYZ',
    highlights: [
      'Distribusi materi dan pengumpulan tugas terorganisir per mapel',
      'Pembinaan olimpiade sains bersama pengampu bidang studi',
      'Kalkulasi nilai akhir transparan dengan bobot tugas, ujian, dan presensi',
    ],
    ctaLabel: 'Kenali Tenaga Pendidik',
    ctaHref: '/guru',
  },
  {
    id: 'keuangan',
    label: 'Transparansi Kas & SPP',
    title: 'Buku Kas Kelas Terbuka & Pembayaran SPP Terintegrasi',
    description:
      'Pencatatan iuran dan pengeluaran kas kelas dilengkapi bukti nota serta persetujuan Wali Kelas untuk transaksi di atas Rp 100.000, terpisah dari tagihan SPP sekolah.',
    image: '/images/science-lab.jpg',
    alt: 'Fasilitas pendidikan SMA Negeri XYZ',
    highlights: [
      'Murid dapat memantau saldo dan mutasi kas kelas secara terbuka',
      'Jejak audit permanen tanpa penghapusan data transaksi (Void/Reversal)',
      'Orang Tua dapat memantau tagihan SPP dan rapor anak secara langsung',
    ],
    ctaLabel: 'Buka Portal Keuangan',
    ctaHref: 'http://localhost:3001/kas-kelas',
  },
];

export function ProgramExplorer() {
  const [activeId, setActiveId] = useState<string>(PROGRAMS[0].id);
  const current = PROGRAMS.find((p) => p.id === activeId) ?? PROGRAMS[0];

  return (
    <section className="border-y border-slate-200 bg-white py-14" aria-labelledby="programs-heading">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-700">Ekosistem Sekolah Terpadu</p>
          <h2 id="programs-heading" className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Jelajahi Layanan Akademik &amp; Tata Kelola
          </h2>
        </div>

        <div
          className="mt-6 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Pilih Layanan Sekolah"
        >
          {PROGRAMS.map((tab) => {
            const active = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveId(tab.id)}
                className={`min-h-[44px] cursor-pointer rounded-xl border px-4 py-2 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  active
                    ? 'border-blue-700 bg-blue-700 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid items-center gap-8 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-md">
              <img
                src={current.image}
                alt={current.alt}
                width={1280}
                height={720}
                className="aspect-video w-full rounded-lg object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <h3 className="text-2xl font-bold text-slate-900">{current.title}</h3>
            <p className="mt-3 text-base leading-relaxed text-slate-700">{current.description}</p>

            <ul className="mt-5 space-y-2.5 text-sm text-slate-800">
              {current.highlights.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-blue-700"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6">
              {current.ctaHref.startsWith('http') ? (
                <a
                  href={current.ctaHref}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
                >
                  {current.ctaLabel}
                </a>
              ) : (
                <Link
                  href={current.ctaHref}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
                >
                  {current.ctaLabel}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
