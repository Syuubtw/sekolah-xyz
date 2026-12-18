import type { Metadata } from 'next';
import { TeacherDirectory } from '../../components/teacher-directory';
import { getPublicTeachers } from '../../lib/public-api';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Direktori Guru | SMA Negeri XYZ',
  description: 'Daftar tenaga pendidik resmi SMA Negeri XYZ yang tersinkronisasi dari database LMS.',
};

export default async function GuruPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q }, teachers] = await Promise.all([searchParams, getPublicTeachers()]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold text-blue-700">Tenaga Pendidik</p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Direktori Guru</h1>
      <p className="mt-2 text-base text-slate-700">
        Data pengajar berikut disinkronkan langsung dari basis data akademik sekolah.
      </p>

      {teachers === null ? (
        <p className="mt-8 text-sm text-red-800">Gagal memuat direktori guru dari server.</p>
      ) : (
        <TeacherDirectory teachers={teachers} initialQuery={q ?? ''} />
      )}
    </main>
  );
}
