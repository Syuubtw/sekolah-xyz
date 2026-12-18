'use client';

import { useState } from 'react';
import Link from 'next/link';

interface ProgramTab {
  id: string;
  num: string;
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
    num: '01',
    label: 'Ujian CBT Digital',
    title: 'Evaluasi CBT Terjadwal & Anti-Curang',
    description:
      'Setiap paket soal diverifikasi oleh Kepala Sekolah sebelum ujian dibuka. Soal dan pilihan jawaban diacak per peserta dengan timer server-authoritative serta penyimpanan jawaban otomatis.',
    image: '/images/computer-cbt.jpg',
    alt: 'Ruang ujian CBT SMA Negeri XYZ',
    highlights: [
      'Pengacakan urutan soal dan opsi jawaban per siswa',
      'Deteksi pindah tab secara langsung pada layar monitoring guru',
      'Penilaian otomatis terhubung ke buku nilai dan rapor semester',
    ],
    ctaLabel: 'Buka Modul CBT',
    ctaHref: 'http://localhost:3001/cbt',
  },
  {
    id: 'presensi',
    num: '02',
    label: 'Presensi & BK',
    title: 'Presensi 2 Lapisan & Deteksi Bolos Otomatis',
    description:
      'Menggabungkan presensi harian pagi bersama Wali Kelas dengan presensi QR dinamis 30 detik di setiap jam pelajaran untuk mendeteksi siswa yang meninggalkan kelas.',
    image: '/images/hero-campus.jpg',
    alt: 'Aktivitas siswa di halaman SMA Negeri XYZ',
    highlights: [
      'Token QR dinamis berganti setiap 30 detik dengan tanda tangan HMAC',
      'Pengajuan surat izin dan sakit langsung diverifikasi Wali Kelas',
      'Alert otomatis ke Wali Kelas, Guru BK, dan Orang Tua',
    ],
    ctaLabel: 'Buka Portal Presensi',
    ctaHref: 'http://localhost:3001/presensi',
  },
  {
    id: 'stem',
    num: '03',
    label: 'Sains & Literasi',
    title: 'Pembelajaran Riset, Laboratorium & Perpustakaan',
    description:
      'Guru membagikan modul materi dan tugas terstruktur per kelas. Siswa melaksanakan praktikum di laboratorium sains serta diskusi proyek di perpustakaan digital.',
    image: '/images/library-hall.jpg',
    alt: 'Perpustakaan dan ruang belajar SMA Negeri XYZ',
    highlights: [
      'Distribusi materi dan pengumpulan tugas per mata pelajaran',
      'Pembinaan olimpiade sains bersama pengampu bidang studi',
      'Kalkulasi nilai akhir berbobot untuk tugas, ujian, dan presensi',
    ],
    ctaLabel: 'Lihat Direktori Guru',
    ctaHref: '/guru',
  },
  {
    id: 'keuangan',
    num: '04',
    label: 'Kas & Keuangan SPP',
    title: 'Buku Kas Kelas Terbuka & Pembayaran SPP',
    description:
      'Bendahara kelas mencatat iuran dan pengeluaran beserta bukti nota. Pengeluaran di atas Rp 100.000 memerlukan persetujuan Wali Kelas sebelum saldo berkurang.',
    image: '/images/science-lab.jpg',
    alt: 'Fasilitas pendidikan SMA Negeri XYZ',
    highlights: [
      'Murid dapat memantau saldo dan mutasi kas kelas secara terbuka',
      'Jejak audit permanen tanpa penghapusan data (Void/Reversal)',
      'Orang Tua dapat memeriksa status tagihan SPP dan rapor anak',
    ],
    ctaLabel: 'Buka Portal Kas Kelas',
    ctaHref: 'http://localhost:3001/kas-kelas',
  },
];

export function ProgramExplorer() {
  const [activeId, setActiveId] = useState<string>(PROGRAMS[0].id);
  const current = PROGRAMS.find((p) => p.id === activeId) ?? PROGRAMS[0];

  return (
    <section className="bg-slate-950 py-20 text-white" aria-labelledby="programs-heading">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-sky-400">
              Ekosistem Sekolah Terpadu
            </p>
            <h2 id="programs-heading" className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Satu Platform untuk Akademik, Presensi, dan Tata Kelola
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-slate-300">
            Pilih layanan di bawah untuk melihat bagaimana sistem sekolah mendukung kegiatan belajar mengajar setiap hari.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left Vertical Selector */}
          <div
            className="flex flex-col gap-2 lg:col-span-4"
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
                  className={`flex min-h-[64px] cursor-pointer items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    active
                      ? 'border-blue-500 bg-blue-900/60 text-white shadow-lg shadow-blue-950/50'
                      : 'border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-700 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <span
                    className={`font-mono text-sm font-bold ${
                      active ? 'text-sky-300' : 'text-slate-500'
                    }`}
                  >
                    {tab.num}
                  </span>
                  <span className="text-base font-bold">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Feature Showcase */}
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 lg:col-span-8">
            <img
              src={current.image}
              alt={current.alt}
              width={1280}
              height={720}
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="p-6 sm:p-8">
              <h3 className="text-2xl font-bold text-white">{current.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                {current.description}
              </p>

              <ul className="mt-5 grid gap-2.5 text-sm text-slate-200 sm:grid-cols-1">
                {current.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-sky-400"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 border-t border-slate-800 pt-5">
                {current.ctaHref.startsWith('http') ? (
                  <a
                    href={current.ctaHref}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                  >
                    {current.ctaLabel}
                  </a>
                ) : (
                  <Link
                    href={current.ctaHref}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                  >
                    {current.ctaLabel}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
