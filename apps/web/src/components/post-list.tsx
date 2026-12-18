'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { PostCategory } from '@sekolah-xyz/types';
import type { PublicPostSummary } from '../lib/public-api';

const CATEGORIES: Array<{ value: 'ALL' | PostCategory; label: string }> = [
  { value: 'ALL', label: 'Semua' },
  { value: PostCategory.BERITA, label: 'Berita' },
  { value: PostCategory.PENGUMUMAN, label: 'Pengumuman' },
  { value: PostCategory.PRESTASI, label: 'Prestasi' },
  { value: PostCategory.EVENT, label: 'Event' },
];

export function PostList({ posts }: { posts: PublicPostSummary[] }) {
  const [selected, setSelected] = useState<'ALL' | PostCategory>('ALL');

  const filtered = useMemo(() => {
    if (selected === 'ALL') return posts;
    return posts.filter((p) => p.category === selected);
  }, [posts, selected]);

  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter Kategori Berita">
        {CATEGORIES.map((cat) => {
          const active = selected === cat.value;
          return (
            <button
              key={cat.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelected(cat.value)}
              className={`min-h-[44px] cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                active
                  ? 'border-blue-700 bg-blue-700 text-white shadow-sm'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
          Belum ada publikasi pada kategori ini.
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-6 shadow-sm">
          {filtered.map((post) => (
            <li key={post.id} className="py-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="rounded-md bg-blue-100 px-2.5 py-0.5 font-semibold text-blue-900">
                  {post.category}
                </span>
                {post.publishedAt && (
                  <time dateTime={post.publishedAt}>
                    {new Date(post.publishedAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </time>
                )}
                <span>· Oleh {post.author.name}</span>
              </div>
              <h2 className="mt-1.5 text-xl font-bold text-slate-900">
                <Link
                  href={`/berita/${post.slug}`}
                  className="hover:text-blue-700 hover:underline"
                >
                  {post.title}
                </Link>
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{post.excerpt}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
