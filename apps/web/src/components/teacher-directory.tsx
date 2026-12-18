'use client';

import { useMemo, useState } from 'react';
import type { PublicTeacher } from '../lib/public-api';

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function TeacherDirectory({
  teachers,
  initialQuery = '',
}: {
  teachers: PublicTeacher[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);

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
        <label htmlFor="teacher-search" className="block text-sm font-medium text-slate-900">
          Cari Nama atau Jabatan Guru
        </label>
        <input
          id="teacher-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Contoh: Matematika atau Ratna"
          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
          Tidak ada guru yang cocok dengan pencarian Anda.
        </p>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2">
          {filtered.map((teacher) => (
            <li
              key={teacher.id}
              className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-sm font-bold text-white"
              >
                {getInitials(teacher.name)}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{teacher.name}</h2>
                {teacher.publicTitle && (
                  <p className="mt-0.5 text-sm font-semibold text-blue-700">
                    {teacher.publicTitle}
                  </p>
                )}
                {teacher.publicBio && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {teacher.publicBio}
                  </p>
                )}
                {teacher.nisnNip && (
                  <p className="mt-3 text-xs font-medium text-slate-600">
                    NIP: {teacher.nisnNip}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
