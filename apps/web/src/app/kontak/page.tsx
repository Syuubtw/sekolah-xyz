import type { Metadata } from 'next';
import { getSchoolProfile } from '../../lib/public-api';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Kontak | SMA Negeri XYZ',
  description: 'Alamat resmi, nomor telepon, dan email Tata Usaha SMA Negeri XYZ.',
};

export default async function KontakPage() {
  const data = await getSchoolProfile();
  const profile = data?.profile;

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold text-blue-700">Layanan Informasi</p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Kontak Sekolah</h1>
      <p className="mt-2 text-base text-slate-700">
        Hubungi Tata Usaha untuk informasi akademik, surat menyurat, dan administrasi siswa.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Alamat &amp; Saluran Resmi</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="font-medium text-slate-600">Alamat</dt>
              <dd className="mt-0.5 text-slate-900">{profile?.address ?? '-'}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-600">Telepon</dt>
              <dd className="mt-0.5 text-slate-900">{profile?.phone ?? '-'}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-600">Email</dt>
              <dd className="mt-0.5">
                {profile?.email ? (
                  <a href={`mailto:${profile.email}`} className="font-medium text-blue-700 underline">
                    {profile.email}
                  </a>
                ) : (
                  '-'
                )}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Jam Layanan Tata Usaha</h2>
          <dl className="mt-4 space-y-2 text-sm text-slate-700">
            <div className="flex justify-between">
              <dt>Senin - Kamis</dt>
              <dd className="font-semibold text-slate-900">07.00 - 15.00 WIB</dd>
            </div>
            <div className="flex justify-between">
              <dt>Jumat</dt>
              <dd className="font-semibold text-slate-900">07.00 - 14.30 WIB</dd>
            </div>
            <div className="flex justify-between">
              <dt>Sabtu - Minggu</dt>
              <dd className="font-semibold text-slate-900">Tutup</dd>
            </div>
          </dl>
        </section>
      </div>
    </main>
  );
}
