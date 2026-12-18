'use client';

import { useState } from 'react';
import Link from 'next/link';

interface ProgramTab {
  id: string;
  tag: string;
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
    tag: 'Evaluasi Digital',
    label: 'Ujian CBT Digital',
    title: 'Ujian Berbasis Komputer yang Terjadwal & Terpantau',
    description:
      'Setiap paket soal diverifikasi Kepala Sekolah sebelum ujian dibuka. Urutan soal dan opsi jawaban diacak per peserta dengan timer server dan penyimpanan jawaban otomatis.',
    image: '/images/computer-cbt.jpg',
    alt: 'Ruang ujian CBT SMA Negeri XYZ',
    highlights: [
      'Pengacakan urutan soal dan pilihan jawaban per siswa',
      'Deteksi pindah tab secara langsung di halaman pengawas',
      'Penilaian otomatis yang langsung masuk ke buku nilai rapor',
    ],
    ctaLabel: 'Buka Modul CBT',
    ctaHref: 'http://localhost:3001/cbt',
  },
  {
    id: 'presensi',
    tag: 'Kedisiplinan',
    label: 'Presensi 2 Lapisan',
    title: 'Presensi Harian & QR Dinamis 30 Detik per Mapel',
    description:
      'Menggabungkan presensi pagi bersama Wali Kelas dengan pemindaian QR dinamis pada tiap jam mata pelajaran untuk mencegah siswa meninggalkan kelas tanpa izin.',
    image: '/images/hero-campus.jpg',
    alt: 'Aktivitas siswa di halaman SMA Negeri XYZ',
    highlights: [
      'Token QR bertanda tangan HMAC yang berganti tiap 30 detik',
      'Pengajuan surat izin atau sakit langsung diverifikasi Wali Kelas',
      'Alert otomatis kepada Wali Kelas, Guru BK, dan Orang Tua',
    ],
    ctaLabel: 'Buka Portal Presensi',
    ctaHref: 'http://localhost:3001/presensi',
  },
  {
    id: 'stem',
    tag: 'Akademik & Riset',
    label: 'Sains & Perpustakaan',
    title: 'Praktikum Laboratorium, Materi Ajar & Literasi Digital',
    description:
      'Guru mengunggah modul materi dan tugas per kelas. Siswa memperdalam pemahaman melalui praktikum sains, diskusi kelompok di perpustakaan, serta pembinaan olimpiade.',
    image: '/images/library-hall.jpg',
    alt: 'Perpustakaan dan ruang belajar SMA Negeri XYZ',
    highlights: [
      'Distribusi materi dan pengumpulan tugas terorganisir per kelas',
      'Pembinaan olimpiade sains bersama guru bidang studi',
      'Perhitungan nilai akhir berbobot untuk tugas, ujian, dan presensi',
    ],
    ctaLabel: 'Lihat Direktori Guru',
    ctaHref: '/guru',
  },
  {
    id: 'keuangan',
    tag: 'Transparansi',
    label: 'Kas Kelas & SPP',
    title: 'Buku Kas Kelas Terbuka & Tagihan SPP Terintegrasi',
    description:
      'Bendahara kelas mencatat iuran dan pengeluaran beserta bukti nota. Pengeluaran di atas Rp 100.000 memerlukan persetujuan Wali Kelas sebelum saldo berkurang.',
    image: '/images/science-lab.jpg',
    alt: 'Fasilitas laboratorium sains SMA Negeri XYZ',
    highlights: [
      'Siswa dapat memantau mutasi kas kelas secara terbuka (read-only)',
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
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="programs-heading">
      <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
              Layanan Akademik &amp; Tata Kelola
            </p>
            <h2
              id="programs-heading"
              className="mt-2 font-serif text-3xl tracking-tight text-[#0B192C] sm:text-4xl"
            >
              Ekosistem Digital Sekolah XYZ
            </h2>
          </div>

          <div
            className="flex flex-wrap gap-2"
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
                  className={`min-h-[42px] cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                    active
                      ? 'bg-blue-700 text-white shadow-sm'
                      : 'bg-[#F4F7FB] text-slate-700 hover:bg-blue-50 hover:text-blue-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid items-center gap-8 rounded-2xl bg-[#F4F7FB] p-5 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-md">
              <img
                src={current.image}
                alt={current.alt}
                width={1280}
                height={720}
                className="aspect-video w-full rounded-xl object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-900">
              {current.tag}
            </span>
            <h3 className="mt-3 text-2xl font-extrabold text-[#0B192C]">{current.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
              {current.description}
            </p>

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
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
                >
                  {current.ctaLabel}
                </a>
              ) : (
                <Link
                  href={current.ctaHref}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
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
