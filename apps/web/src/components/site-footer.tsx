import Link from 'next/link';

export function SiteFooter({
  schoolName,
  address,
  phone,
  email,
}: {
  schoolName: string;
  address: string;
  phone: string;
  email: string;
}) {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-700">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-sekolah.svg"
              alt={`Logo ${schoolName}`}
              width={36}
              height={36}
              className="h-9 w-9 shrink-0"
            />
            <p className="text-base font-bold text-slate-900">{schoolName}</p>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{address}</p>
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900">Halaman Publik</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/tentang" className="text-slate-700 hover:text-blue-700 hover:underline">
                Tentang Sekolah
              </Link>
            </li>
            <li>
              <Link href="/guru" className="text-slate-700 hover:text-blue-700 hover:underline">
                Direktori Guru
              </Link>
            </li>
            <li>
              <Link href="/berita" className="text-slate-700 hover:text-blue-700 hover:underline">
                Berita &amp; Pengumuman
              </Link>
            </li>
            <li>
              <Link href="/ppdb" className="text-slate-700 hover:text-blue-700 hover:underline">
                Pendaftaran PPDB
              </Link>
            </li>
            <li>
              <Link href="/kontak" className="text-slate-700 hover:text-blue-700 hover:underline">
                Kontak Resmi
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900">Hubungi Tata Usaha</p>
          <p className="mt-3 text-sm text-slate-700">Telepon: {phone}</p>
          <p className="mt-1.5 text-sm text-slate-700">
            Email:{' '}
            <a href={`mailto:${email}`} className="font-semibold text-blue-700 underline hover:text-blue-900">
              {email}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
