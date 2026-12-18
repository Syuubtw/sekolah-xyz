import Link from 'next/link';
import { AuthBridgeButton } from '../components/auth-bridge-button';
import { FacilityShowcase } from '../components/facility-showcase';
import { FaqAccordion } from '../components/faq-accordion';
import { HeroSearch } from '../components/hero-search';
import { ProgramExplorer } from '../components/program-explorer';
import { getPublicPosts, getSchoolProfile } from '../lib/public-api';

export const revalidate = 60;

const PPDB_FLOW = [
  {
    step: '01',
    title: 'Isi Formulir Online',
    desc: 'Lengkapi data calon siswa, NISN, asal sekolah, dan kontak orang tua pada halaman PPDB.',
  },
  {
    step: '02',
    title: 'Verifikasi Humas',
    desc: 'Tim Admin Humas memeriksa kelengkapan data pendaftar langsung melalui portal LMS.',
  },
  {
    step: '03',
    title: 'Status Diterima',
    desc: 'Pendaftar yang dinyatakan DITERIMA otomatis dikonversi menjadi akun Murid aktif.',
  },
  {
    step: '04',
    title: 'Akses Portal LMS',
    desc: 'Siswa dan Orang Tua langsung mendapat akses jadwal, materi, presensi, dan tagihan SPP.',
  },
] as const;

export default async function HomePage() {
  const [profileData, posts] = await Promise.all([
    getSchoolProfile(),
    getPublicPosts(3),
  ]);

  const profile = profileData?.profile;
  const stats = profileData?.stats;

  return (
    <main>
      {/* Hero Section: School Crest + Headline + Search + Campus Photo */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-blue-50 via-white to-sky-50">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 shadow-sm">
              <img
                src="/images/logo-sekolah.svg"
                alt={`Lambang ${profile?.name ?? 'SMA Negeri XYZ'}`}
                width={28}
                height={28}
                className="h-7 w-7 shrink-0"
              />
              <span className="text-xs font-bold text-blue-900">
                {profile
                  ? `NPSN ${profile.npsn} · Akreditasi ${profile.accreditation}`
                  : 'Portal Resmi Sekolah'}
              </span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.12]">
              {profile?.name ?? 'SMA Negeri XYZ'}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg">
              {profile?.vision ??
                'Pusat informasi akademik, direktori pendidik, dan layanan pembelajaran digital terpadu.'}
            </p>

            <HeroSearch />

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <AuthBridgeButton />
              <Link
                href="/ppdb"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
              >
                Daftar PPDB Online
              </Link>
              <Link
                href="/tentang"
                className="inline-flex min-h-[44px] items-center justify-center px-3 py-2 text-sm font-semibold text-blue-800 hover:underline"
              >
                Profil Sekolah
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-blue-950/10">
              <img
                src="/images/hero-campus.jpg"
                alt="Gedung utama dan halaman SMA Negeri XYZ"
                width={1280}
                height={720}
                fetchPriority="high"
                className="aspect-video w-full rounded-xl object-cover"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900 px-4 py-3 text-white">
                <div>
                  <p className="text-xs font-medium text-sky-300">Lokasi Kampus</p>
                  <p className="text-sm font-semibold">
                    {profile?.address ?? 'Jl. Pendidikan No. 45, Jakarta Selatan'}
                  </p>
                </div>
                <Link
                  href="/kontak"
                  className="inline-flex min-h-[36px] items-center rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-600"
                >
                  Hubungi TU
                </Link>
              </div>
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

      {/* Interactive Program Explorer */}
      <ProgramExplorer />

      {/* Sambutan Kepala Sekolah & Misi Pendidikan */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6" aria-labelledby="sambutan-heading">
        <div className="grid items-center gap-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
              <img
                src="/images/library-hall.jpg"
                alt="Perpustakaan dan ruang akademik SMA Negeri XYZ"
                width={1280}
                height={720}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex items-center gap-3">
              <img
                src="/images/logo-sekolah.svg"
                alt="Logo SMA Negeri XYZ"
                width={32}
                height={32}
                className="h-8 w-8 shrink-0"
              />
              <p className="text-sm font-semibold text-blue-700">Sambutan Kepala Sekolah</p>
            </div>
            <h2 id="sambutan-heading" className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Membangun Budaya Belajar Terukur dan Transparan
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-700">
              {profile?.mission ??
                'Menyelenggarakan pembelajaran berbasis proyek dan evaluasi terukur serta mengintegrasikan teknologi dalam tata kelola akademik.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
              <div>
                <p className="text-base font-bold text-slate-900">Dr. Suryadi, M.Pd.</p>
                <p className="text-xs font-medium text-slate-600">
                  Kepala Sekolah · {profile?.name ?? 'SMA Negeri XYZ'}
                </p>
              </div>
              <Link
                href="/guru"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-900 hover:bg-blue-100"
              >
                Lihat Direktori Pengajar
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Facility Gallery + Lightbox */}
      <FacilityShowcase />

      {/* Alur PPDB Online */}
      <section className="border-y border-slate-200 bg-blue-950 py-14 text-white" aria-labelledby="ppdb-flow-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-sky-300">Penerimaan Peserta Didik Baru</p>
              <h2 id="ppdb-flow-heading" className="mt-1 text-2xl font-extrabold sm:text-3xl">
                Alur Pendaftaran PPDB Online
              </h2>
            </div>
            <Link
              href="/ppdb"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-blue-950 shadow-sm hover:bg-blue-50"
            >
              Isi Formulir PPDB
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PPDB_FLOW.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-blue-800/80 bg-blue-900/50 p-6"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-sm font-extrabold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-blue-100">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest News Grid */}
      <section className="border-b border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-blue-700">Kabar Sekolah</p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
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
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-6 transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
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

      {/* Interactive FAQ */}
      <FaqAccordion />

      {/* Navy CTA Banner */}
      <section className="bg-gradient-to-r from-blue-950 via-blue-900 to-slate-900 py-14 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Siap Menggunakan Portal Akademik SMA Negeri XYZ?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-blue-100 sm:text-base">
              Calon siswa dapat mendaftar melalui formulir PPDB, dan siswa, guru, maupun Orang Tua dapat masuk ke dashboard LMS sesuai hak akses masing-masing.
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
