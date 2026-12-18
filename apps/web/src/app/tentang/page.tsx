import type { Metadata } from 'next';
import Link from 'next/link';
import { LeadershipStructure } from '../../components/leadership-structure';
import { getSchoolProfile } from '../../lib/public-api';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Tentang Kami | SMA Negeri XYZ',
  description: 'Profil lengkap, visi, misi, akreditasi, program peminatan, dan tata kelola digital SMA Negeri XYZ.',
};

export default async function TentangPage() {
  const data = await getSchoolProfile();
  const profile = data?.profile;
  const stats = data?.stats;

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold text-blue-700">Profil Institusi</p>
      <h1 className="mt-2 font-serif text-4xl text-[#0B192C] sm:text-5xl">
        Tentang {profile?.name ?? 'SMA Negeri XYZ'}
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-700">
        {profile?.name ?? 'SMA Negeri XYZ'} berkomitmen menyelenggarakan pendidikan menengah atas yang bermutu dengan memadukan pembinaan karakter, penguasaan ilmu pengetahuan, serta keterbukaan informasi akademik bagi seluruh warga sekolah.
      </p>

      {!profile ? (
        <p className="mt-6 text-sm text-slate-700">Data profil sekolah belum tersedia.</p>
      ) : (
        <div className="mt-8 space-y-8">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
            <img
              src="/images/hero-campus.jpg"
              alt="Lingkungan SMA Negeri XYZ"
              width={1280}
              height={720}
              className="aspect-[21/9] w-full rounded-xl object-cover"
            />
          </div>

          <dl className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-4">
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-600">NPSN</dt>
              <dd className="mt-1 text-lg font-bold text-slate-900">{profile.npsn}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-600">Akreditasi</dt>
              <dd className="mt-1 text-lg font-bold text-slate-900">{profile.accreditation}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-600">Tahun Ajaran Aktif</dt>
              <dd className="mt-1 text-lg font-bold text-blue-800">
                {stats?.activeAcademicYear ?? '-'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-600">Guru &amp; Siswa</dt>
              <dd className="mt-1 text-lg font-bold text-slate-900">
                {stats?.totalTeachers ?? 0} Guru · {stats?.totalStudents ?? 0} Siswa
              </dd>
            </div>
          </dl>

          <div className="grid gap-6 md:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">Visi Sekolah</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-700">{profile.vision}</p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">Misi Sekolah</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-700">{profile.mission}</p>
            </section>
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              Pendekatan Pembelajaran &amp; Tata Kelola Digital
            </h2>
            <div className="mt-4 grid gap-6 text-sm leading-relaxed text-slate-700 md:grid-cols-2">
              <p>
                Setiap mata pelajaran diampu oleh tenaga pendidik sesuai bidang keahliannya dengan dukungan ruang kelas yang kondusif, laboratorium sains, laboratorium komputer untuk ujian CBT, perpustakaan digital, serta gelanggang olahraga sekolah.
              </p>
              <p>
                Seluruh catatan presensi harian dan mata pelajaran, tugas belajar, nilai rapor, hingga pengelolaan kas kelas dan pembayaran SPP tercatat rapi dalam satu ekosistem LMS sehingga mudah diawasi oleh Wali Kelas, Guru BK, Kepala Sekolah, dan Orang Tua.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/guru"
                className="inline-flex min-h-[44px] items-center rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Lihat Direktori Guru
              </Link>
              <Link
                href="/ppdb"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50"
              >
                Daftar PPDB Online
              </Link>
            </div>
          </section>

          <LeadershipStructure />
        </div>
      )}
    </main>
  );
}
