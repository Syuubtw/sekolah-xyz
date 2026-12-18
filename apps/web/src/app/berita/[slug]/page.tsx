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
        className="inline-flex min-h-[44px] items-center text-sm font-medium text-emerald-800 hover:underline"
      >
        Kembali ke Daftar Berita
      </Link>

      <article className="mt-4 rounded-lg border border-stone-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600">
          <span className="rounded bg-stone-200 px-2 py-0.5 font-semibold text-stone-900">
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

        <h1 className="mt-3 text-2xl font-bold text-stone-900 sm:text-3xl">{post.title}</h1>
        <p className="mt-4 text-base font-medium text-stone-800">{post.excerpt}</p>
        <div className="mt-6 border-t border-stone-200 pt-6 text-base leading-relaxed text-stone-700 whitespace-pre-line">
          {post.content}
        </div>
      </article>
    </main>
  );
}
