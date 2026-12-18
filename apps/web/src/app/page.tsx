import Link from 'next/link';
import { AuthBridgeButton } from '../components/auth-bridge-button';
import { FacilityShowcase } from '../components/facility-showcase';
import { FaqAccordion } from '../components/faq-accordion';
import { HeroSearch } from '../components/hero-search';
import { ProgramExplorer } from '../components/program-explorer';
import { getPublicPosts, getSchoolProfile } from '../lib/public-api';

export const revalidate = 60;

const ACADEMIC_PILLARS = [
  {
    code: 'MIPA',
    title: 'Peminatan Matematika & Ilmu Alam',
    body: 'Kurikulum terstruktur untuk Matematika, Fisika, Kimia, dan Biologi dengan dukungan praktikum laboratorium serta pembinaan olimpiade sains tingkat kota hingga nasional.',
  },
  {
    code: 'IPS',
    title: 'Peminatan Ilmu Sosial & Humaniora',
    body: 'Pendalaman Ekonomi, Sosiologi, Geografi, dan Sejarah melalui studi kasus, diskusi riset sosial, serta penguatan literasi kebijakan publik dan kewirausahaan.',
  },
  {
    code: 'IT',
    title: 'Literasi Digital & Tata Kelola LMS',
    body: 'Seluruh proses belajar, pengumpulan tugas, ujian CBT, hingga presensi kelas terhubung dalam satu sistem digital sehingga perkembangan siswa terpantau secara transparan.',
  },
] as const;

const PPDB_FLOW = [
  {
    step: '01',
    title: 'Isi Formulir Online',
    desc: 'Calon peserta didik melengkapi biodata, NISN, asal SMP/MTs, serta kontak orang tua melalui halaman PPDB Online.',
  },
  {
    step: '02',
    title: 'Verifikasi Tim Humas',
    desc: 'Admin Humas memeriksa keabsahan berkas dan data pendaftar secara terpusat melalui dashboard verifikasi.',
  },
  {
    step: '03',
    title: 'Penetapan & Konversi Akun',
    desc: 'Pendaftar yang dinyatakan DITERIMA otomatis dibuatkan akun Murid aktif tanpa perlu mendaftar ulang secara manual.',
  },
  {
    step: '04',
    title: 'Orientasi & Akses LMS',
    desc: 'Siswa dan Orang Tua langsung memperoleh akses jadwal pelajaran, materi ajar, presensi, rapor, dan tagihan SPP.',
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
      {/* Hero Section: Deep Navy Architectural Canvas + Editorial Collage */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 rounded-xl border border-blue-700/80 bg-blue-900/60 px-3.5 py-2">
              <img
                src="/images/logo-sekolah.svg"
                alt={`Lambang ${profile?.name ?? 'SMA Negeri XYZ'}`}
                width={26}
                height={26}
                className="h-6 w-6 shrink-0"
              />
              <span className="text-xs font-semibold tracking-wide text-sky-200">
                {profile
                  ? `NPSN ${profile.npsn} · Akreditasi ${profile.accreditation}`
                  : 'Portal Resmi Sekolah Menengah Atas'}
              </span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:leading-[1.12]">
              Membentuk Generasi Berintegritas, Kritis, dan Siap Masa Depan.
            </h1>

            <p className="mt-4 text-base leading-relaxed text-blue-100 sm:text-lg">
              {profile?.name ?? 'SMA Negeri XYZ'} merupakan institusi pendidikan menengah atas di Jakarta Selatan yang memadukan pembinaan karakter, penguatan sains dan literasi, serta sistem Learning Management System (LMS) terpadu bagi guru, siswa, dan orang tua.
            </p>

            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {profile?.vision ??
                'Mewujudkan lulusan yang berintegritas, unggul dalam sains dan teknologi, serta siap berkontribusi bagi masyarakat.'}
            </p>

            <div className="text-slate-900">
              <HeroSearch />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <AuthBridgeButton />
              <Link
                href="/ppdb"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-blue-400/70 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                Daftar PPDB Online
              </Link>
              <Link
                href="/tentang"
                className="inline-flex min-h-[44px] items-center justify-center px-3 py-2 text-sm font-semibold text-sky-200 hover:text-white hover:underline"
              >
                Pelajari Profil Sekolah
              </Link>
            </div>
          </div>

          {/* 2-Photo Editorial Collage */}
          <div className="lg:col-span-6">
            <div className="grid gap-4 sm:grid-cols-12">
              <div className="overflow-hidden rounded-2xl border border-blue-700/60 bg-slate-900 p-2 shadow-2xl sm:col-span-12">
                <img
                  src="/images/hero-campus.jpg"
                  alt="Gedung utama dan halaman SMA Negeri XYZ"
                  width={1280}
                  height={720}
                  fetchPriority="high"
                  className="aspect-[16/10] w-full rounded-xl object-cover"
                />
              </div>

              <div className="overflow-hidden rounded-2xl border border-blue-700/60 bg-slate-900 p-2 shadow-xl sm:col-span-7">
                <img
                  src="/images/science-lab.jpg"
                  alt="Laboratorium Sains SMA Negeri XYZ"
                  width={1280}
                  height={720}
                  className="aspect-video w-full rounded-xl object-cover"
                />
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-blue-700/70 bg-blue-900/70 p-5 sm:col-span-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                    Lokasi Kampus
                  </p>
                  <p className="mt-1.5 text-sm font-semibold leading-snug text-white">
                    {profile?.address ?? 'Jl. Pendidikan No. 45, Jakarta Selatan'}
                  </p>
                </div>
                <Link
                  href="/kontak"
                  className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-blue-950 hover:bg-blue-50"
                >
                  Jam Layanan &amp; Kontak TU
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Live Database Metrics Strip */}
        {stats && (
          <div className="border-t border-blue-800/80 bg-slate-950/60">
            <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-6 sm:grid-cols-4 sm:px-6">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                  Tenaga Pendidik Aktif
                </dt>
                <dd className="mt-1 text-3xl font-extrabold text-white">{stats.totalTeachers}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                  Siswa Terdaftar
                </dt>
                <dd className="mt-1 text-3xl font-extrabold text-white">{stats.totalStudents}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                  Rombongan Belajar
                </dt>
                <dd className="mt-1 text-3xl font-extrabold text-white">{stats.totalClasses}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                  Tahun Ajaran Berjalan
                </dt>
                <dd className="mt-1 text-lg font-bold text-sky-200">
                  {stats.activeAcademicYear ?? 'Belum ditetapkan'}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </section>

      {/* Mengenal SMA Negeri XYZ: Identitas & Program Peminatan */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="about-school-heading">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-blue-700">Mengenal Sekolah</p>
            <h2 id="about-school-heading" className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              Pendidikan Menengah yang Terstruktur, Disiplin, dan Terbuka
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-700">
              Di {profile?.name ?? 'SMA Negeri XYZ'}, proses belajar tidak berhenti pada penyampaian materi di kelas. Setiap siswa dibimbing untuk memahami konsep secara mendalam melalui praktikum laboratorium, proyek kolaboratif, serta evaluasi berkala yang terukur.
            </p>
            <p className="mt-3 text-base leading-relaxed text-slate-700">
              Kami juga membangun kemitraan aktif dengan orang tua. Melalui portal digital sekolah, wali murid dapat memantau kehadiran harian anak, perkembangan nilai, catatan bimbingan konseling, hingga administrasi SPP secara langsung.
            </p>
            <div className="mt-6">
              <Link
                href="/tentang"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
              >
                Baca Visi, Misi &amp; Profil Lengkap
              </Link>
            </div>
          </div>

          <div className="grid gap-4 lg:col-span-7">
            {ACADEMIC_PILLARS.map((pillar) => (
              <div
                key={pillar.code}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-start"
              >
                <span className="inline-flex h-11 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-extrabold text-blue-800">
                  {pillar.code}
                </span>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{pillar.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{pillar.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Program Explorer */}
      <ProgramExplorer />

      {/* Sambutan Kepala Sekolah */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="sambutan-heading">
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
              Sinergi Disiplin Akademik dan Keterbukaan Informasi
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-700">
              Selamat datang di portal resmi {profile?.name ?? 'SMA Negeri XYZ'}. Website ini kami hadirkan sebagai sumber informasi utama bagi masyarakat, calon siswa, dan keluarga besar sekolah agar seluruh agenda akademik dan pengumuman resmi dapat diakses dari satu pintu yang terpercaya.
            </p>
            <p className="mt-3 text-base leading-relaxed text-slate-700">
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
                Kenali Tim Pengajar Kami
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Facility Gallery + Lightbox */}
      <FacilityShowcase />

      {/* Alur PPDB Online */}
      <section className="border-y border-slate-200 bg-blue-950 py-16 text-white" aria-labelledby="ppdb-flow-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-sky-300">Penerimaan Peserta Didik Baru</p>
              <h2 id="ppdb-flow-heading" className="mt-1 text-2xl font-extrabold sm:text-3xl">
                Alur Pendaftaran PPDB Online Terintegrasi
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-blue-100">
                Proses pendaftaran dirancang ringkas dan transparan mulai dari pengisian formulir daring hingga aktivasi akun LMS bagi peserta didik yang diterima.
              </p>
            </div>
            <Link
              href="/ppdb"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-blue-950 shadow-sm hover:bg-blue-50"
            >
              Buka Formulir PPDB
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
      <section className="border-b border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-blue-700">Kabar &amp; Prestasi Sekolah</p>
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
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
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
              Butuh Informasi Lebih Lanjut atau Akses Portal LMS?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-blue-100 sm:text-base">
              Hubungi Tata Usaha sekolah untuk pertanyaan administrasi, atau masuk ke portal LMS menggunakan akun Guru, Siswa, dan Orang Tua Anda.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/kontak"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-blue-950 shadow-sm hover:bg-blue-50"
            >
              Hubungi Sekolah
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
