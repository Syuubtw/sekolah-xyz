import { Button } from '@sekolah-xyz/ui';

export default function LmsHomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-6 py-16">
      <p className="text-sm font-medium text-emerald-800">Portal Operasional LMS</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-stone-900">
        LMS & Keuangan SMA Negeri XYZ
      </h1>
      <p className="mt-4 max-w-2xl text-base text-stone-700">
        Fondasi portal LMS aktif pada port 3001. Autentikasi multi-role dan modul akademik akan dibangun pada tahap berikutnya.
      </p>
      <div className="mt-8 flex gap-4">
        <a href="http://localhost:3000">
          <Button variant="outline">Kembali ke Website Profil</Button>
        </a>
      </div>
    </main>
  );
}
