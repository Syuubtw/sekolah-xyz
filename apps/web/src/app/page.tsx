import Link from 'next/link';
import { AuthBridgeButton } from '../components/auth-bridge-button';
import { FacilityShowcase } from '../components/facility-showcase';
import { FaqAccordion } from '../components/faq-accordion';
import { HeroSearch } from '../components/hero-search';
import { LeadershipStructure } from '../components/leadership-structure';
import { ProgramExplorer } from '../components/program-explorer';
import { getPublicPosts, getSchoolProfile } from '../lib/public-api';

export const revalidate = 60;

const ACADEMIC_TRACKS = [
  {
    code: 'MIPA',
    title: 'Matematika & Ilmu Alam',
    desc: 'Fokus pada penalaran matematis, eksperimen laboratorium Fisika-Kimia-Biologi, serta pembinaan olimpiade sains.',
  },
  {
    code: 'IPS',
    title: 'Ilmu Sosial & Humaniora',
    desc: 'Pendalaman Ekonomi, Sosiologi, Geografi, dan Sejarah melalui studi kasus, diskusi riset sosial, dan literasi publik.',
  },
  {
    code: 'LMS',
    title: 'Pembelajaran & CBT Digital',
    desc: 'Materi ajar, pengumpulan tugas, ujian CBT terjadwal, serta presensi QR dua lapisan yang terpantau setiap hari.',
  },
] as const;

const PPDB_STEPS = [
  {
    num: '01',
    title: 'Isi Formulir Daring',
    desc: 'Lengkapi biodata calon siswa, NISN, asal SMP/MTs, dan kontak orang tua.',
  },
  {
    num: '02',
    title: 'Verifikasi Humas',
    desc: 'Tim Admin Humas memeriksa keabsahan data pendaftar melalui dashboard.',
  },
  {
    num: '03',
    title: 'Aktivasi Akun Otomatis',
    desc: 'Status DITERIMA otomatis membuatkan akun Murid aktif di portal LMS.',
  },
  {
    num: '04',
    title: 'Akses Akademik Penuh',
    desc: 'Siswa dan Orang Tua memantau jadwal, materi, presensi, rapor, dan SPP.',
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
      {/* Section A: Crisp Ice-Blue Editorial Hero + Bento Visual Cluster */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 lg:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-blue-900">
              <span className="inline-block h-2 w-2 rounded-full bg-blue-700" aria-hidden="true" />
              <span>
                {profile
                  ? `NPSN ${profile.npsn} · Akreditasi ${profile.accreditation}`
                  : 'Portal Resmi Sekolah Menengah Atas'}
              </span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
              Pendidikan Berintegritas untuk{' '}
              <span className="text-blue-700">Generasi Masa Depan.</span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-slate-700 sm:text-lg">
              {profile?.name ?? 'SMA Negeri XYZ'} memadukan pembinaan karakter, penguatan sains dan humaniora, serta tata kelola pembelajaran digital yang terbuka bagi siswa, guru, dan orang tua di Jakarta Selatan.
            </p>

            <HeroSearch />

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <AuthBridgeButton />
              <Link
                href="/ppdb"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B192C] shadow-sm hover:bg-slate-50"
              >
                Daftar PPDB Online
              </Link>
              <Link
                href="/tentang"
                className="inline-flex min-h-[44px] items-center px-3 py-2 text-sm font-semibold text-blue-800 hover:underline"
              >
                Profil Sekolah
              </Link>
            </div>
          </div>

          {/* Right Bento Photo & Info Cluster */}
          <div className="grid gap-4 sm:grid-cols-12 lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-lg shadow-blue-950/5 sm:col-span-12">
              <img
                src="/images/hero-campus.jpg"
                alt="Gedung utama dan halaman SMA Negeri XYZ"
                width={1280}
                height={720}
                fetchPriority="high"
                className="aspect-[16/10] w-full rounded-2xl object-cover"
              />
            </div>

            <div className="rounded-2xl bg-blue-700 p-5 text-white shadow-sm sm:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-widest text-blue-100">
                Tahun Ajaran Aktif
              </p>
              <p className="mt-1.5 text-xl font-extrabold">
                {stats?.activeAcademicYear ?? '2025/2026 (GANJIL)'}
              </p>
              <p className="mt-1 text-xs text-blue-100">
                {profile?.address ?? 'Jl. Pendidikan No. 45, Jakarta Selatan'}
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:col-span-5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-blue-800">
                Direktori Pengajar
              </p>
              <div>
                <p className="text-3xl font-extrabold text-blue-900">
                  {stats?.totalTeachers ?? 2}
                </p>
                <Link
                  href="/guru"
                  className="mt-1 inline-block text-xs font-bold text-blue-700 hover:underline"
                >
                  Lihat profil guru
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section B: At-a-Glance Bento Grid (Metrics + Admissions + Quick Links) */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6" aria-label="Ringkasan Sekolah">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-3">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-600">
              Siswa Terdaftar
            </p>
            <div className="mt-4">
              <p className="text-4xl font-extrabold text-[#0B192C]">
                {stats?.totalStudents ?? 0}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Tersebar di {stats?.totalClasses ?? 0} rombongan belajar aktif
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl bg-blue-700 p-6 text-white shadow-sm md:col-span-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-sky-200">
                Penerimaan Siswa Baru
              </p>
              <h2 className="mt-2 font-serif text-2xl leading-snug text-white">
                Pendaftaran PPDB Online Terbuka dengan Konversi Akun LMS Otomatis.
              </h2>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-blue-600 pt-4">
              <span className="text-xs text-blue-100">Verifikasi langsung oleh Admin Humas</span>
              <Link
                href="/ppdb"
                className="inline-flex min-h-[38px] items-center rounded-full bg-white px-4 py-1.5 text-xs font-bold text-blue-900 hover:bg-blue-50"
              >
                Daftar Sekarang
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-4">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-600">
              Akses Cepat Portal
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/guru"
                className="rounded-xl bg-[#F4F7FB] px-3.5 py-3 text-xs font-bold text-[#0B192C] hover:bg-blue-50 hover:text-blue-800"
              >
                Direktori Guru
              </Link>
              <Link
                href="/berita"
                className="rounded-xl bg-[#F4F7FB] px-3.5 py-3 text-xs font-bold text-[#0B192C] hover:bg-blue-50 hover:text-blue-800"
              >
                Arsip Berita
              </Link>
              <a
                href="http://localhost:3001/cbt"
                className="rounded-xl bg-[#F4F7FB] px-3.5 py-3 text-xs font-bold text-[#0B192C] hover:bg-blue-50 hover:text-blue-800"
              >
                Ujian CBT
              </a>
              <Link
                href="/kontak"
                className="rounded-xl bg-[#F4F7FB] px-3.5 py-3 text-xs font-bold text-[#0B192C] hover:bg-blue-50 hover:text-blue-800"
              >
                Kontak TU
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section C: Editorial Story + 3 Academic Tracks */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="editorial-heading">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-sm">
              <img
                src="/images/science-lab.jpg"
                alt="Laboratorium Sains dan Riset SMA Negeri XYZ"
                width={1280}
                height={720}
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
              Profil Akademik
            </p>
            <h2
              id="editorial-heading"
              className="mt-2 font-serif text-3xl leading-tight text-[#0B192C] sm:text-4xl"
            >
              Kurikulum Terukur yang Menyeimbangkan Sains, Humaniora, dan Karakter.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-700">
              {profile?.vision ??
                'Mewujudkan lulusan yang berintegritas, unggul dalam sains dan teknologi, serta siap berkontribusi bagi masyarakat.'}{' '}
              {profile?.mission ?? ''}
            </p>

            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              {ACADEMIC_TRACKS.map((track) => (
                <div
                  key={track.code}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <span className="inline-block rounded-md bg-blue-50 px-2.5 py-1 text-xs font-extrabold text-blue-800">
                    {track.code}
                  </span>
                  <h3 className="mt-2.5 text-sm font-bold text-[#0B192C]">{track.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{track.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section D: Interactive Program Explorer */}
      <ProgramExplorer />

      {/* Section E: Sambutan Kepala Sekolah */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6" aria-labelledby="sambutan-heading">
        <div className="grid items-center gap-10 rounded-3xl border border-blue-100 bg-white p-6 text-slate-900 shadow-sm sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F4F7FB] p-1.5">
              <img
                src="/images/library-hall.jpg"
                alt="Perpustakaan digital SMA Negeri XYZ"
                width={1280}
                height={720}
                className="aspect-[4/3] w-full rounded-xl object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
              Sambutan Kepala Sekolah
            </p>
            <h2 id="sambutan-heading" className="mt-2 text-2xl font-extrabold leading-snug tracking-tight text-slate-900 sm:text-3xl">
              Transparansi informasi dan disiplin belajar adalah fondasi kepercayaan antara sekolah dan orang tua.
            </h2>
            <p className="mt-4 border-l-4 border-blue-700 pl-4 text-sm leading-relaxed text-slate-700 sm:text-base">
              Selamat datang di portal resmi {profile?.name ?? 'SMA Negeri XYZ'}. Melalui sistem terpadu ini, calon siswa, peserta didik, guru, dan orang tua dapat mengakses informasi profil sekolah, materi belajar, presensi, rapor, hingga administrasi secara akurat dari satu sumber.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
              <div>
                <p className="text-base font-bold text-slate-900">Dr. Suryadi, M.Pd.</p>
                <p className="text-xs text-slate-600">Kepala Sekolah · {profile?.name ?? 'SMA Negeri XYZ'}</p>
              </div>
              <Link
                href="/tentang"
                className="inline-flex min-h-[42px] items-center rounded-full bg-blue-700 px-5 py-2 text-xs font-bold text-white hover:bg-blue-800"
              >
                Baca Visi &amp; Misi Lengkap
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Struktur Kepemimpinan Sekolah */}
      <LeadershipStructure />

      {/* Section F: Asymmetric Facility Showcase + Lightbox */}
      <FacilityShowcase />

      {/* Section G: PPDB Flow */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6" aria-labelledby="ppdb-flow-heading">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
                Penerimaan Siswa Baru
              </p>
              <h2
                id="ppdb-flow-heading"
                className="mt-2 font-serif text-3xl text-[#0B192C]"
              >
                Alur Pendaftaran PPDB Online
              </h2>
            </div>
            <Link
              href="/ppdb"
              className="inline-flex min-h-[42px] items-center rounded-full bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Isi Formulir PPDB
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PPDB_STEPS.map((item) => (
              <div key={item.num} className="rounded-2xl bg-[#F4F7FB] p-5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-700 text-xs font-bold text-white">
                  {item.num}
                </span>
                <h3 className="mt-3 text-base font-bold text-[#0B192C]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section H: Latest News */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
              Kabar &amp; Prestasi
            </p>
            <h2 className="mt-1 font-serif text-3xl text-[#0B192C]">
              Berita &amp; Pengumuman Terbaru
            </h2>
          </div>
          <Link
            href="/berita"
            className="inline-flex min-h-[42px] items-center rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-[#0B192C] hover:bg-slate-50"
          >
            Semua Berita
          </Link>
        </div>

        {!posts || posts.length === 0 ? (
          <p className="mt-6 text-sm text-slate-700">Belum ada berita yang dipublikasikan.</p>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {posts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="rounded-full bg-blue-50 px-3 py-0.5 font-bold text-blue-800">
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
                  <h3 className="mt-3 text-lg font-bold leading-snug text-[#0B192C]">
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
      </section>

      {/* Section I: FAQ */}
      <FaqAccordion />
    </main>
  );
}
