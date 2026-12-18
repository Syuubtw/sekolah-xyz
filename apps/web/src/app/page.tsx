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
    num: '01',
    title: 'Peminatan Matematika & Ilmu Alam (MIPA)',
    body: 'Pendalaman Matematika, Fisika, Kimia, dan Biologi berbasis praktikum laboratorium serta pembinaan olimpiade sains secara berkala.',
  },
  {
    num: '02',
    title: 'Peminatan Ilmu Sosial & Humaniora (IPS)',
    body: 'Penguatan Ekonomi, Sosiologi, Geografi, dan Sejarah melalui studi kasus, riset lapangan, serta diskusi kebijakan publik.',
  },
  {
    num: '03',
    title: 'Tata Kelola Pembelajaran & Ujian CBT Digital',
    body: 'Materi ajar, tugas kelas, presensi QR dua lapisan, hingga ujian CBT terjadwal terhubung rapi dalam satu portal LMS.',
  },
  {
    num: '04',
    title: 'Kemitraan Sekolah, Wali Kelas & Orang Tua',
    body: 'Orang Tua dapat memantau kehadiran anak, perkembangan nilai rapor, catatan BK, dan status tagihan SPP secara langsung.',
  },
] as const;

const PPDB_FLOW = [
  {
    step: '01',
    title: 'Isi Formulir Online',
    desc: 'Calon siswa mengisi biodata, NISN, asal sekolah, dan kontak wali di halaman PPDB.',
  },
  {
    step: '02',
    title: 'Verifikasi Tim Humas',
    desc: 'Admin Humas memeriksa keabsahan data pendaftar melalui portal administrasi.',
  },
  {
    step: '03',
    title: 'Konversi Akun Otomatis',
    desc: 'Pendaftar berstatus DITERIMA langsung memperoleh akun Murid aktif di LMS.',
  },
  {
    step: '04',
    title: 'Mulai Belajar di LMS',
    desc: 'Siswa dan Orang Tua mengakses jadwal, materi, presensi, dan rapor semester.',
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
      {/* Full-Bleed Architectural Campus Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <img
          src="/images/hero-campus.jpg"
          alt="Gedung utama dan halaman SMA Negeri XYZ"
          width={1920}
          height={1080}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-slate-950 via-blue-950/90 to-blue-950/45"
        />

        <div className="relative mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 lg:pb-28 lg:pt-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-blue-400/40 bg-slate-950/70 px-4 py-1.5 backdrop-blur-sm">
              <img
                src="/images/logo-sekolah.svg"
                alt={`Lambang ${profile?.name ?? 'SMA Negeri XYZ'}`}
                width={22}
                height={22}
                className="h-5 w-5 shrink-0"
              />
              <span className="text-xs font-semibold tracking-wide text-sky-200">
                {profile
                  ? `NPSN ${profile.npsn} · Akreditasi ${profile.accreditation}`
                  : 'Portal Resmi Sekolah Menengah Atas'}
              </span>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              {profile?.name ?? 'SMA Negeri XYZ'}
            </h1>

            <p className="mt-5 text-base leading-relaxed text-slate-100 sm:text-lg">
              Institusi pendidikan menengah atas di Jakarta Selatan yang memadukan keteguhan karakter, pendalaman sains dan humaniora, serta layanan pembelajaran digital terpadu bagi guru, siswa, dan orang tua.
            </p>

            <div className="text-slate-900">
              <HeroSearch />
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <AuthBridgeButton />
              <Link
                href="/ppdb"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-slate-900 shadow-sm transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                Daftar PPDB Online
              </Link>
              <Link
                href="/tentang"
                className="inline-flex min-h-[44px] items-center justify-center px-3 py-2 text-sm font-semibold text-sky-200 hover:text-white hover:underline"
              >
                Profil Sekolah
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Architectural Stats Ribbon */}
      {stats && (
        <section className="relative z-10 mx-auto -mt-12 max-w-6xl px-4 sm:px-6" aria-label="Statistik Sekolah">
          <dl className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-950/10 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="p-6">
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Tenaga Pendidik
              </dt>
              <dd className="mt-1.5 text-3xl font-extrabold text-blue-800">
                {stats.totalTeachers}
              </dd>
            </div>
            <div className="p-6">
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Siswa Terdaftar
              </dt>
              <dd className="mt-1.5 text-3xl font-extrabold text-blue-800">
                {stats.totalStudents}
              </dd>
            </div>
            <div className="p-6">
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Rombongan Belajar
              </dt>
              <dd className="mt-1.5 text-3xl font-extrabold text-blue-800">
                {stats.totalClasses}
              </dd>
            </div>
            <div className="p-6">
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Tahun Ajaran Aktif
              </dt>
              <dd className="mt-1.5 text-lg font-extrabold text-slate-900">
                {stats.activeAcademicYear ?? 'Belum ditetapkan'}
              </dd>
            </div>
          </dl>
        </section>
      )}

      {/* Editorial Section: Mengenal Sekolah & Pilar Akademik (Hairline Rows) */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6" aria-labelledby="about-school-heading">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
              Tentang Institusi
            </p>
            <h2 id="about-school-heading" className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Pendidikan Menengah yang Terukur, Disiplin, dan Terbuka
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-700">
              {profile?.vision ??
                'Mewujudkan lulusan yang berintegritas, unggul dalam sains dan teknologi, serta siap berkontribusi bagi masyarakat.'}
            </p>
            <p className="mt-4 text-base leading-relaxed text-slate-700">
              {profile?.mission ??
                'Menyelenggarakan pembelajaran berbasis proyek dan evaluasi terukur serta mengintegrasikan teknologi dalam tata kelola akademik.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/tentang"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Profil Lengkap Sekolah
              </Link>
              <Link
                href="/guru"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
              >
                Direktori Pengajar
              </Link>
            </div>
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200 lg:col-span-7">
            {ACADEMIC_PILLARS.map((pillar) => (
              <div key={pillar.num} className="flex gap-5 py-6">
                <span className="font-mono text-lg font-extrabold text-blue-700">
                  {pillar.num}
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

      {/* Dark Interactive Program Explorer */}
      <ProgramExplorer />

      {/* Sambutan Kepala Sekolah */}
      <section className="bg-white py-20" aria-labelledby="sambutan-heading">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl bg-slate-100 shadow-lg">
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
            <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
              Sambutan Kepala Sekolah
            </p>
            <h2 id="sambutan-heading" className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              Membangun Budaya Belajar yang Jujur dan Kolaboratif
            </h2>
            <blockquote className="mt-5 border-l-4 border-blue-700 pl-5 text-base leading-relaxed text-slate-700">
              “Portal resmi {profile?.name ?? 'SMA Negeri XYZ'} hadir agar setiap informasi akademik, direktori pengajar, pendaftaran peserta didik baru, hingga layanan pembelajaran digital dapat diakses secara terbuka dan akurat dari satu sumber.”
            </blockquote>
            <p className="mt-4 text-sm leading-relaxed text-slate-700">
              Bersama para guru, wali kelas, dan orang tua, kami terus menjaga kualitas pembelajaran di kelas maupun laboratorium agar setiap siswa tumbuh dengan disiplin, rasa ingin tahu, dan kesiapan melanjutkan pendidikan ke jenjang yang lebih tinggi.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
              <div>
                <p className="text-base font-bold text-slate-900">Dr. Suryadi, M.Pd.</p>
                <p className="text-xs font-medium text-slate-600">
                  Kepala Sekolah · {profile?.name ?? 'SMA Negeri XYZ'}
                </p>
              </div>
              <Link
                href="/kontak"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50"
              >
                Hubungi Tata Usaha
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric Mosaic Facility Gallery + Lightbox */}
      <FacilityShowcase />

      {/* Alur PPDB Online Timeline */}
      <section className="border-y border-slate-200 bg-white py-20" aria-labelledby="ppdb-flow-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
                Penerimaan Peserta Didik Baru
              </p>
              <h2 id="ppdb-flow-heading" className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                Alur Pendaftaran PPDB Online
              </h2>
            </div>
            <Link
              href="/ppdb"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Buka Formulir PPDB
            </Link>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PPDB_FLOW.map((item) => (
              <div key={item.step} className="relative border-t-2 border-blue-700 pt-5">
                <span className="font-mono text-sm font-extrabold text-blue-700">
                  LANGKAH {item.step}
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest News Grid */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
                Kabar &amp; Prestasi Sekolah
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                Berita &amp; Pengumuman Terbaru
              </h2>
            </div>
            <Link
              href="/berita"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
            >
              Lihat Semua Berita
            </Link>
          </div>

          {!posts || posts.length === 0 ? (
            <p className="mt-6 text-sm text-slate-700">Belum ada berita yang dipublikasikan.</p>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col justify-between rounded-2xl bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="rounded-md bg-blue-50 px-2.5 py-1 font-bold text-blue-800">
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
                    className="mt-5 inline-flex items-center text-sm font-semibold text-blue-700 hover:underline"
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

      {/* Final Navy CTA Banner */}
      <section className="bg-gradient-to-r from-slate-950 via-blue-950 to-blue-900 py-16 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              Mulai Pendaftaran PPDB atau Masuk ke Portal LMS
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-blue-100 sm:text-base">
              Akses layanan akademik, presensi, ujian CBT, dan administrasi sekolah secara terpadu.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/ppdb"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-slate-900 shadow-sm hover:bg-blue-50"
            >
              Formulir PPDB Online
            </Link>
            <a
              href="http://localhost:3001/login"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-blue-400/70 bg-blue-900/60 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Masuk Portal LMS
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
