'use client';

import { useEffect, useMemo, useState } from 'react';

interface FacilityItem {
  id: string;
  category: 'Kampus' | 'Akademik' | 'Olahraga';
  title: string;
  subtitle: string;
  image: string;
  alt: string;
}

const FACILITIES: FacilityItem[] = [
  {
    id: 'campus',
    category: 'Kampus',
    title: 'Gedung Utama & Halaman Hijau',
    subtitle: 'Lingkungan belajar modern yang tertata rapi dengan ruang terbuka hijau untuk aktivitas siswa.',
    image: '/images/hero-campus.jpg',
    alt: 'Gedung utama dan halaman hijau SMA Negeri XYZ',
  },
  {
    id: 'lab',
    category: 'Akademik',
    title: 'Laboratorium Sains & STEM',
    subtitle: 'Dilengkapi perangkat praktikum Fisika, mikroskop, dan perangkat komputasi untuk riset siswa.',
    image: '/images/science-lab.jpg',
    alt: 'Laboratorium sains dan komputer SMA Negeri XYZ',
  },
  {
    id: 'cbt',
    category: 'Akademik',
    title: 'Ruang Ujian CBT Terpadu',
    subtitle: 'Lab komputer khusus ujian berbasis server dengan pengawasan langsung dan jaringan terisolasi.',
    image: '/images/computer-cbt.jpg',
    alt: 'Ruang laboratorium komputer untuk ujian CBT SMA Negeri XYZ',
  },
  {
    id: 'library',
    category: 'Kampus',
    title: 'Perpustakaan & Ruang Diskusi Digital',
    subtitle: 'Area baca tenang dan pod diskusi kelompok untuk menunjang literasi serta kerja proyek.',
    image: '/images/library-hall.jpg',
    alt: 'Perpustakaan digital dan ruang diskusi siswa SMA Negeri XYZ',
  },
  {
    id: 'sports',
    category: 'Olahraga',
    title: 'Gelanggang Olahraga & Ekskul',
    subtitle: 'Lapangan basket dan aula serbaguna beratap untuk kegiatan olahraga dan ekstrakurikuler.',
    image: '/images/sports-court.jpg',
    alt: 'Lapangan olahraga indoor SMA Negeri XYZ',
  },
];

const FILTERS = ['Semua', 'Kampus', 'Akademik', 'Olahraga'] as const;

export function FacilityShowcase() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Semua');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visibleItems = useMemo(() => {
    if (filter === 'Semua') return FACILITIES;
    return FACILITIES.filter((item) => item.category === filter);
  }, [filter]);

  useEffect(() => {
    if (activeIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % visibleItems.length));
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length,
        );
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, visibleItems.length]);

  const activeItem = activeIndex !== null ? visibleItems[activeIndex] ?? null : null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6" aria-labelledby="gallery-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-blue-700">Fasilitas &amp; Lingkungan Belajar</p>
          <h2 id="gallery-heading" className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Galeri Kampus SMA Negeri XYZ
          </h2>
          <p className="mt-1 text-sm text-slate-700">
            Pilih kategori atau klik foto untuk melihat tampilan penuh.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter Fasilitas">
          {FILTERS.map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFilter(tab);
                  setActiveIndex(null);
                }}
                className={`min-h-[44px] cursor-pointer rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  active
                    ? 'border-blue-700 bg-blue-700 text-white shadow-sm'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <div className="overflow-hidden bg-slate-100">
              <img
                src={item.image}
                alt={item.alt}
                width={1280}
                height={720}
                className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-5">
              <span className="inline-block rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">
                {item.category}
              </span>
              <h3 className="mt-2.5 text-lg font-bold text-slate-900 group-hover:text-blue-700">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{item.subtitle}</p>
            </div>
          </button>
        ))}
      </div>

      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-sky-300">
                  {activeItem.category}
                </p>
                <h3 className="text-lg font-bold text-white">{activeItem.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Tutup galeri"
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                Tutup (Esc)
              </button>
            </div>

            <img
              src={activeItem.image}
              alt={activeItem.alt}
              width={1280}
              height={720}
              className="aspect-video w-full bg-black object-cover"
            />

            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <p className="max-w-xl text-sm text-slate-300">{activeItem.subtitle}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === null ? 0 : (prev - 1 + visibleItems.length) % visibleItems.length,
                    )
                  }
                  className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
                >
                  Sebelumnya
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % visibleItems.length,
                    )
                  }
                  className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
