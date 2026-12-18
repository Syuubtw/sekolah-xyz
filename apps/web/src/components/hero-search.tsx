'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [target, setTarget] = useState<'guru' | 'berita'>('guru');

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      router.push(`/${target}`);
      return;
    }
    router.push(`/${target}?q=${encodeURIComponent(q)}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mt-7 rounded-2xl border border-blue-200/80 bg-white p-2 shadow-md shadow-blue-950/5"
      role="search"
      aria-label="Pencarian cepat informasi sekolah"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label htmlFor="hero-search-target" className="sr-only">
          Kategori Pencarian
        </label>
        <select
          id="hero-search-target"
          value={target}
          onChange={(e) => setTarget(e.target.value as 'guru' | 'berita')}
          className="min-h-[44px] cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-800 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700"
        >
          <option value="guru">Direktori Guru</option>
          <option value="berita">Berita Sekolah</option>
        </select>

        <label htmlFor="hero-search-input" className="sr-only">
          Kata kunci pencarian
        </label>
        <input
          id="hero-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            target === 'guru'
              ? 'Cari nama guru atau mata pelajaran (misal: Fisika)...'
              : 'Cari berita, pengumuman, atau prestasi...'
          }
          className="min-h-[44px] flex-1 rounded-xl px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none"
        />

        <button
          type="submit"
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl bg-blue-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        >
          Cari
        </button>
      </div>
    </form>
  );
}
