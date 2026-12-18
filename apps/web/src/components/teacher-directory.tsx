'use client';

import { useMemo, useState } from 'react';
import type { PublicTeacher } from '../lib/public-api';

export function TeacherDirectory({ teachers }: { teachers: PublicTeacher[] }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return teachers;
    return teachers.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.publicTitle?.toLowerCase().includes(q) ?? false),
    );
  }, [query, teachers]);

  return (
    <div className="mt-6">
      <div className="max-w-md">
        <label htmlFor="teacher-search" className="block text-sm font-medium text-stone-900">
          Cari Nama atau Jabatan Guru
        </label>
        <input
          id="teacher-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Contoh: Matematika atau Ratna"
          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-500 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="mt-8 rounded-lg border border-stone-200 bg-white p-6 text-sm text-stone-700">
          Tidak ada guru yang cocok dengan pencarian Anda.
        </p>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {filtered.map((teacher) => (
            <li
              key={teacher.id}
              className="rounded-lg border border-stone-200 bg-white p-5"
            >
              <h2 className="text-lg font-semibold text-stone-900">{teacher.name}</h2>
              {teacher.publicTitle && (
                <p className="mt-1 text-sm font-medium text-emerald-800">{teacher.publicTitle}</p>
              )}
              {teacher.publicBio && (
                <p className="mt-2 text-sm leading-relaxed text-stone-700">{teacher.publicBio}</p>
              )}
              {teacher.nisnNip && (
                <p className="mt-3 text-xs text-stone-600">NIP: {teacher.nisnNip}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
