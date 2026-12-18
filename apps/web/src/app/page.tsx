import { Button } from '@sekolah-xyz/ui';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-6 py-16">
      <p className="text-sm font-medium text-emerald-800">Portal Publik Sekolah</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-stone-900">
        SMA Negeri XYZ
      </h1>
      <p className="mt-4 max-w-2xl text-base text-stone-700">
        Fondasi monorepo aktif pada port 3000. Halaman profil lengkap akan dibangun pada tahap Website Profil Sekolah.
      </p>
      <div className="mt-8 flex gap-4">
        <a href="http://localhost:3001">
          <Button>Masuk ke Portal LMS</Button>
        </a>
      </div>
    </main>
  );
}
