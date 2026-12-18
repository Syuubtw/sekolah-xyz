import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPublicPostBySlug } from '../../../lib/public-api';

export const revalidate = 60;

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublicPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        href="/berita"
        className="inline-flex min-h-[44px] items-center text-sm font-semibold text-blue-700 hover:underline"
      >
        Kembali ke Daftar Berita
      </Link>

      <article className="mt-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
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

        <h1 className="mt-3 font-serif text-3xl text-[#0B192C] sm:text-4xl">{post.title}</h1>
        <p className="mt-4 text-base font-medium text-slate-800">{post.excerpt}</p>
        <div className="mt-6 border-t border-slate-200 pt-6 text-base leading-relaxed text-slate-700 whitespace-pre-line">
          {post.content}
        </div>
      </article>
    </main>
  );
}
