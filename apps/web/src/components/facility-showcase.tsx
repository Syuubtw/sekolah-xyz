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
    <section className="py-16" aria-labelledby="gallery-heading">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
              Fasilitas &amp; Lingkungan Belajar
            </p>
            <h2 id="gallery-heading" className="mt-2 font-serif text-3xl tracking-tight text-[#0B192C] sm:text-4xl">
              Galeri Kampus SMA Negeri XYZ
            </h2>
            <p className="mt-2 text-sm text-slate-700">
              Klik foto mana saja untuk melihat detail fasilitas dalam tampilan layar penuh.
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
                  className={`min-h-[44px] cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                    active
                      ? 'bg-blue-700 text-white shadow-sm'
                      : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Mosaic Grid */}
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item, idx) => {
            const isFeatured = idx === 0 && visibleItems.length >= 3;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`group relative cursor-pointer overflow-hidden rounded-2xl bg-slate-900 text-left shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  isFeatured ? 'md:col-span-2 lg:row-span-2' : ''
                }`}
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  width={1280}
                  height={720}
                  className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                    isFeatured ? 'aspect-[16/10] lg:h-full' : 'aspect-video'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <span className="inline-block rounded-md bg-blue-600/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                    {item.category}
                  </span>
                  <h3
                    className={`mt-2 font-bold text-white ${
                      isFeatured ? 'text-xl sm:text-2xl' : 'text-lg'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
                    {item.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-blue-700">
                  {activeItem.category}
                </p>
                <h3 className="text-lg font-bold text-slate-900">{activeItem.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Tutup galeri"
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
              >
                Tutup (Esc)
              </button>
            </div>

            <div className="bg-[#F4F7FB] p-3">
              <img
                src={activeItem.image}
                alt={activeItem.alt}
                width={1280}
                height={720}
                className="aspect-video w-full rounded-2xl object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-6 py-4">
              <p className="max-w-xl text-sm text-slate-700">{activeItem.subtitle}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === null ? 0 : (prev - 1 + visibleItems.length) % visibleItems.length,
                    )
                  }
                  className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50"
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
                  className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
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
