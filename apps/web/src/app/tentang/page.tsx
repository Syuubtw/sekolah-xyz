import type { Metadata } from 'next';
import { getSchoolProfile } from '../../lib/public-api';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Tentang Sekolah | SMA Negeri XYZ',
  description: 'Profil, visi, misi, akreditasi, dan informasi tahun ajaran aktif SMA Negeri XYZ.',
};

export default async function TentangPage() {
  const data = await getSchoolProfile();
  const profile = data?.profile;
  const stats = data?.stats;

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold text-blue-700">Profil Institusi</p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
        Tentang {profile?.name ?? 'SMA Negeri XYZ'}
      </h1>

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

          <dl className="grid gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-3">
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
          </dl>

          <div className="grid gap-6 md:grid-cols-2">
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">Visi</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-700">{profile.vision}</p>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">Misi</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-700">{profile.mission}</p>
            </section>
          </div>
        </div>
      )}
    </main>
  );
}
