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
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-xs font-bold text-white"
            >
              XYZ
            </span>
            <p className="text-base font-bold text-white">{schoolName}</p>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{address}</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Halaman Publik</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/tentang" className="text-slate-300 hover:text-white hover:underline">
                Tentang Sekolah
              </Link>
            </li>
            <li>
              <Link href="/guru" className="text-slate-300 hover:text-white hover:underline">
                Direktori Guru
              </Link>
            </li>
            <li>
              <Link href="/berita" className="text-slate-300 hover:text-white hover:underline">
                Berita &amp; Pengumuman
              </Link>
            </li>
            <li>
              <Link href="/ppdb" className="text-slate-300 hover:text-white hover:underline">
                Pendaftaran PPDB
              </Link>
            </li>
            <li>
              <Link href="/kontak" className="text-slate-300 hover:text-white hover:underline">
                Kontak Resmi
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Hubungi Tata Usaha</p>
          <p className="mt-3 text-sm text-slate-300">Telepon: {phone}</p>
          <p className="mt-1.5 text-sm text-slate-300">
            Email:{' '}
            <a href={`mailto:${email}`} className="text-sky-300 underline hover:text-white">
              {email}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
