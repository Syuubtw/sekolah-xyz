import Link from 'next/link';

const LEADERSHIP_ROSTER = [
  {
    role: 'Operator & Kepala Tata Usaha',
    name: 'Budi Santoso',
    nip: '198001012005011001',
    unit: 'Tata Kelola & Kurikulum',
  },
  {
    role: 'Koordinator Wali Kelas (X-IPA-1)',
    name: 'Ratna Sari Dewi, S.Pd.',
    nip: '198705122012012003',
    unit: 'Pendidikan Matematika',
  },
  {
    role: 'Pembina Olimpiade Sains',
    name: 'Hendra Wijaya, M.Si.',
    nip: '198503202010011007',
    unit: 'Bidang Studi Fisika',
  },
  {
    role: 'Koordinator Bimbingan Konseling',
    name: 'Dra. Maya Kusuma',
    nip: '198209152008012004',
    unit: 'Kesiswaan & BK',
  },
  {
    role: 'Bendahara Sekolah',
    name: 'Rina Marlina, S.E.',
    nip: '198811022014022001',
    unit: 'Keuangan & SPP',
  },
  {
    role: 'Admin Humas & PPDB',
    name: 'Fajar Nugroho, S.I.Kom.',
    nip: '199002142015031004',
    unit: 'Informasi Publik & PPDB',
  },
] as const;

export function LeadershipStructure() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6" aria-labelledby="leadership-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
            Struktur Organisasi
          </p>
          <h2 id="leadership-heading" className="mt-2 font-serif text-3xl text-[#0B192C] sm:text-4xl">
            Struktur Kepemimpinan Sekolah
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-700">
            Tata kelola akademik, kesiswaan, keuangan, dan layanan publik dijalankan oleh pimpinan serta koordinator bidang yang saling terintegrasi.
          </p>
        </div>
        <Link
          href="/guru"
          className="inline-flex min-h-[42px] items-center rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-[#0B192C] hover:bg-slate-50"
        >
          Lihat Direktori Pengajar
        </Link>
      </div>

      {/* Pimpinan Utama (Top Node) */}
      <div className="mt-8 rounded-3xl border border-blue-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div
              aria-hidden="true"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0B192C] text-base font-extrabold text-white"
            >
              DS
            </div>
            <div>
              <span className="inline-block rounded-full bg-blue-100 px-3 py-0.5 text-xs font-bold text-blue-900">
                Kepala Sekolah
              </span>
              <h3 className="mt-1 text-xl font-extrabold text-[#0B192C]">Dr. Suryadi, M.Pd.</h3>
              <p className="text-xs text-slate-600">NIP: 197504102000031002 · Penanggung Jawab Institusi &amp; Persetujuan CBT</p>
            </div>
          </div>
          <span className="rounded-xl bg-[#F4F7FB] px-4 py-2 text-xs font-semibold text-slate-700">
            Pimpinan Eksekutif Sekolah
          </span>
        </div>

        {/* Koordinator Bidang & Manajemen (Tier 2) */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LEADERSHIP_ROSTER.map((person) => (
            <div
              key={person.nip}
              className="rounded-2xl border border-slate-200 bg-[#F4F7FB] p-5"
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-800">
                {person.unit}
              </p>
              <h4 className="mt-1.5 text-base font-bold text-[#0B192C]">{person.name}</h4>
              <p className="mt-0.5 text-sm font-medium text-slate-700">{person.role}</p>
              <p className="mt-2 text-xs text-slate-600">NIP: {person.nip}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
