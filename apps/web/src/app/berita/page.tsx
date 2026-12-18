import type { Metadata } from 'next';
import { PostList } from '../../components/post-list';
import { getPublicPosts } from '../../lib/public-api';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Berita & Pengumuman | SMA Negeri XYZ',
  description: 'Kabar terbaru, pengumuman akademik, dan prestasi siswa SMA Negeri XYZ.',
};

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q }, posts] = await Promise.all([searchParams, getPublicPosts(30)]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold text-blue-700">Informasi Sekolah</p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Berita &amp; Pengumuman</h1>
      <p className="mt-2 text-base text-slate-700">
        Arsip publikasi resmi sekolah yang diperbarui dari portal admin.
      </p>

      {posts === null ? (
        <p className="mt-8 text-sm text-red-800">Gagal memuat daftar berita dari server.</p>
      ) : (
        <PostList posts={posts} initialQuery={q ?? ''} />
      )}
    </main>
  );
}
