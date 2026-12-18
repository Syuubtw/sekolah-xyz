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
      {/* Hero Section: Split Editorial with Campus Photo */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-blue-50 via-white to-sky-50">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
              {profile
                ? `NPSN ${profile.npsn} · Akreditasi ${profile.accreditation}`
                : 'Portal Resmi Sekolah'}
            </p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.12]">
              {profile?.name ?? 'SMA Negeri XYZ'}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg">
              {profile?.vision ??
                'Pusat informasi akademik, direktori pendidik, dan layanan pembelajaran digital terpadu.'}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <AuthBridgeButton />
              <Link
                href="/ppdb"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
              >
                Daftar PPDB Online
              </Link>
              <Link
                href="/guru"
                className="inline-flex min-h-[44px] items-center justify-center px-3 py-2 text-sm font-semibold text-blue-800 hover:underline"
              >
                Direktori Guru
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-blue-950/10">
              <img
                src="/images/hero-campus.jpg"
                alt="Gedung utama dan halaman SMA Negeri XYZ"
                width={1280}
                height={720}
                fetchPriority="high"
                className="aspect-video w-full rounded-xl object-cover"
              />
            </div>
          </div>
        </div>

        {stats && (
          <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
            <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-blue-100 bg-white p-6 shadow-md shadow-blue-950/5 sm:grid-cols-4">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Guru Aktif
                </dt>
                <dd className="mt-1 text-3xl font-extrabold text-blue-900">
                  {stats.totalTeachers}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Siswa Terdaftar
                </dt>
                <dd className="mt-1 text-3xl font-extrabold text-blue-900">
                  {stats.totalStudents}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Rombongan Belajar
                </dt>
                <dd className="mt-1 text-3xl font-extrabold text-blue-900">
                  {stats.totalClasses}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Tahun Ajaran Aktif
                </dt>
                <dd className="mt-1 text-lg font-bold text-blue-700">
                  {stats.activeAcademicYear ?? 'Belum ditetapkan'}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </section>

      {/* Academic Ecosystem & Lab Visual Section */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-900/5">
              <img
                src="/images/science-lab.jpg"
                alt="Laboratorium sains dan komputer SMA Negeri XYZ"
                width={1280}
                height={720}
                className="aspect-video w-full rounded-xl object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="text-sm font-semibold text-blue-700">Tata Kelola Akademik Digital</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Misi &amp; Ekosistem Belajar Terpadu
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-700">
              {profile?.mission ?? 'Informasi misi sekolah belum tersedia.'}
            </p>

            <ul className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-blue-700" aria-hidden="true" />
                <span>
                  <strong className="text-slate-900">Ujian CBT Terjadwal:</strong> Timer server-authoritative, pengacakan soal otomatis, dan monitoring pindah tab.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-blue-700" aria-hidden="true" />
                <span>
                  <strong className="text-slate-900">Presensi 2 Lapisan:</strong> Presensi harian dan QR dinamis 30 detik per mata pelajaran dengan deteksi bolos otomatis.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-blue-700" aria-hidden="true" />
                <span>
                  <strong className="text-slate-900">Transparansi Kas &amp; SPP:</strong> Buku kas kelas terbuka untuk siswa dan integrasi status tagihan SPP untuk Orang Tua.
                </span>
              </li>
            </ul>

            <Link
              href="/tentang"
              className="mt-6 inline-flex min-h-[44px] items-center text-sm font-semibold text-blue-700 underline underline-offset-4 hover:text-blue-900"
            >
              Pelajari Profil Lengkap Sekolah
            </Link>
          </div>
        </div>
      </section>

      {/* Latest News Grid */}
      <section className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-blue-700">Kabar Sekolah</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                Berita &amp; Pengumuman Terbaru
              </h2>
            </div>
            <Link
              href="/berita"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              Lihat Semua Berita
            </Link>
          </div>

          {!posts || posts.length === 0 ? (
            <p className="mt-6 text-sm text-slate-700">Belum ada berita yang dipublikasikan.</p>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-6 transition-shadow hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="rounded-md bg-blue-100 px-2.5 py-1 font-semibold text-blue-900">
                        {post.category}
                      </span>
                      {post.publishedAt && (
                        <time dateTime={post.publishedAt}>
                          {new Date(post.publishedAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </time>
                      )}
                    </div>
                    <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900">
                      <Link
                        href={`/berita/${post.slug}`}
                        className="hover:text-blue-700 hover:underline"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">{post.excerpt}</p>
                  </div>
                  <Link
                    href={`/berita/${post.slug}`}
                    className="mt-4 inline-flex items-center text-sm font-semibold text-blue-700 hover:underline"
                  >
                    Baca Selengkapnya
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Navy CTA Banner */}
      <section className="bg-gradient-to-r from-blue-950 via-blue-900 to-slate-900 py-14 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Penerimaan Peserta Didik Baru &amp; Portal Orang Tua
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-blue-100 sm:text-base">
              Calon siswa dapat mendaftar secara daring melalui formulir PPDB, dan Orang Tua dapat memantau presensi, nilai rapor, serta tagihan SPP anak melalui portal LMS.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/ppdb"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-blue-950 shadow-sm hover:bg-blue-50"
            >
              Buka Formulir PPDB
            </Link>
            <a
              href="http://localhost:3001/login"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-blue-400 bg-blue-900/60 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Masuk Portal LMS
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
