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
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-base font-bold text-stone-900">{schoolName}</p>
          <p className="mt-2 text-sm text-stone-700">{address}</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-stone-900">Halaman Publik</p>
          <ul className="mt-2 space-y-1.5 text-sm text-stone-700">
            <li>
              <Link href="/tentang" className="hover:text-emerald-800 hover:underline">
                Tentang Sekolah
              </Link>
            </li>
            <li>
              <Link href="/guru" className="hover:text-emerald-800 hover:underline">
                Direktori Guru
              </Link>
            </li>
            <li>
              <Link href="/berita" className="hover:text-emerald-800 hover:underline">
                Berita &amp; Pengumuman
              </Link>
            </li>
            <li>
              <Link href="/kontak" className="hover:text-emerald-800 hover:underline">
                Kontak Resmi
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-stone-900">Hubungi Tata Usaha</p>
          <p className="mt-2 text-sm text-stone-700">Telepon: {phone}</p>
          <p className="mt-1 text-sm text-stone-700">
            Email:{' '}
            <a href={`mailto:${email}`} className="text-emerald-800 underline">
              {email}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
