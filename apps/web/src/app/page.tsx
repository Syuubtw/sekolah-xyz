import Link from 'next/link';
import { AuthBridgeButton } from '../components/auth-bridge-button';
import { getPublicPosts, getSchoolProfile } from '../lib/public-api';

export const revalidate = 60;

export default async function HomePage() {
  const [profileData, posts] = await Promise.all([
    getSchoolProfile(),
    getPublicPosts(3),
  ]);

  const profile = profileData?.profile;
  const stats = profileData?.stats;

  return (
    <main>
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-emerald-800">
              {profile ? `NPSN ${profile.npsn} · Akreditasi ${profile.accreditation}` : 'Portal Resmi Sekolah'}
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900 sm:text-5xl">
              {profile?.name ?? 'SMA Negeri XYZ'}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-stone-700 sm:text-lg">
              {profile?.vision ??
                'Pusat informasi akademik, direktori pendidik, dan layanan pembelajaran terpadu.'}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <AuthBridgeButton />
              <Link
                href="/guru"
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-900 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800"
              >
                Lihat Direktori Guru
              </Link>
            </div>
          </div>

          {stats && (
            <dl className="mt-12 grid grid-cols-2 gap-4 border-t border-stone-200 pt-8 sm:grid-cols-4">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-stone-600">
                  Guru Aktif
                </dt>
                <dd className="mt-1 text-2xl font-bold text-stone-900">{stats.totalTeachers}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-stone-600">
                  Siswa Terdaftar
                </dt>
                <dd className="mt-1 text-2xl font-bold text-stone-900">{stats.totalStudents}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-stone-600">
                  Rombongan Belajar
                </dt>
                <dd className="mt-1 text-2xl font-bold text-stone-900">{stats.totalClasses}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-stone-600">
                  Tahun Ajaran Aktif
                </dt>
                <dd className="mt-1 text-lg font-bold text-emerald-900">
                  {stats.activeAcademicYear ?? 'Belum ditetapkan'}
                </dd>
              </div>
            </dl>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-bold text-stone-900">Misi Pendidikan</h2>
            <p className="mt-3 text-base leading-relaxed text-stone-700">
              {profile?.mission ?? 'Informasi misi sekolah belum tersedia.'}
            </p>
            <Link
              href="/tentang"
              className="mt-4 inline-flex min-h-[44px] items-center text-sm font-semibold text-emerald-800 underline underline-offset-4 hover:text-emerald-900"
            >
              Baca Profil Lengkap Sekolah
            </Link>
          </div>

          <div className="lg:col-span-7">
            <div className="flex items-baseline justify-between border-b border-stone-200 pb-3">
              <h2 className="text-2xl font-bold text-stone-900">Berita &amp; Pengumuman</h2>
              <Link
                href="/berita"
                className="text-sm font-semibold text-emerald-800 hover:underline"
              >
                Semua Berita
              </Link>
            </div>

            {!posts || posts.length === 0 ? (
              <p className="mt-4 text-sm text-stone-700">Belum ada berita yang dipublikasikan.</p>
            ) : (
              <ul className="divide-y divide-stone-200">
                {posts.map((post) => (
                  <li key={post.id} className="py-4">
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
                    </div>
                    <h3 className="mt-1.5 text-lg font-semibold text-stone-900">
                      <Link
                        href={`/berita/${post.slug}`}
                        className="hover:text-emerald-800 hover:underline"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-stone-700">{post.excerpt}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
