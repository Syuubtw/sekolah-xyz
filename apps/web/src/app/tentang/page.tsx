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
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold text-emerald-800">Profil Institusi</p>
      <h1 className="mt-2 text-3xl font-bold text-stone-900">
        Tentang {profile?.name ?? 'SMA Negeri XYZ'}
      </h1>

      {!profile ? (
        <p className="mt-6 text-sm text-stone-700">Data profil sekolah belum tersedia.</p>
      ) : (
        <div className="mt-8 space-y-8">
          <dl className="grid gap-4 rounded-lg border border-stone-200 bg-white p-6 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium uppercase text-stone-600">NPSN</dt>
              <dd className="mt-1 text-base font-semibold text-stone-900">{profile.npsn}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase text-stone-600">Akreditasi</dt>
              <dd className="mt-1 text-base font-semibold text-stone-900">{profile.accreditation}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase text-stone-600">Tahun Ajaran Aktif</dt>
              <dd className="mt-1 text-base font-semibold text-emerald-900">
                {stats?.activeAcademicYear ?? '-'}
              </dd>
            </div>
          </dl>

          <section className="rounded-lg border border-stone-200 bg-white p-6">
            <h2 className="text-xl font-bold text-stone-900">Visi</h2>
            <p className="mt-2 text-base leading-relaxed text-stone-700">{profile.vision}</p>
          </section>

          <section className="rounded-lg border border-stone-200 bg-white p-6">
            <h2 className="text-xl font-bold text-stone-900">Misi</h2>
            <p className="mt-2 text-base leading-relaxed text-stone-700">{profile.mission}</p>
          </section>
        </div>
      )}
    </main>
  );
}
