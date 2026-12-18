'use client';

import { useState } from 'react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'ppdb-akun',
    question: 'Bagaimana alur pendaftaran PPDB hingga mendapat akun LMS?',
    answer:
      'Calon siswa mengisi formulir PPDB online di menu PPDB dengan NISN dan email aktif. Setelah tim Admin Humas memverifikasi berkas dan mengubah status menjadi DITERIMA, sistem otomatis membuatkan akun Murid untuk masuk ke portal LMS.',
  },
  {
    id: 'ortu-akses',
    question: 'Bagaimana Orang Tua memantau presensi, nilai rapor, dan SPP anak?',
    answer:
      'Akun Orang Tua tertaut langsung ke NISN anak. Melalui portal LMS, Orang Tua dapat melihat riwayat presensi harian dan mapel, menerima alert jika anak terdeteksi bolos, mengunduh rapor semester, serta memeriksa status tagihan SPP bulanan.',
  },
  {
    id: 'cbt-resilient',
    question: 'Apa yang terjadi jika koneksi siswa terputus saat mengerjakan ujian CBT?',
    answer:
      'Setiap pilihan jawaban siswa disimpan otomatis ke server. Selama batas waktu server (server_end_time) belum habis, siswa dapat memuat ulang halaman dan melanjutkan ujian dari jawaban terakhir yang tersimpan.',
  },
  {
    id: 'kas-kelas',
    question: 'Bagaimana pengawasan pengeluaran Kas Kelas oleh Wali Kelas?',
    answer:
      'Bendahara Kelas mencatat iuran dan pengeluaran beserta tautan bukti nota. Pengeluaran di atas Rp 100.000 otomatis berstatus PENDING dan baru mengurangi saldo setelah disetujui oleh Wali Kelas. Seluruh murid di kelas dapat memantau mutasi secara read-only.',
  },
];

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6" aria-labelledby="faq-heading">
      <div className="text-center">
        <p className="text-sm font-semibold text-blue-700">Pusat Bantuan</p>
        <h2 id="faq-heading" className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Pertanyaan Umum Layanan Sekolah
        </h2>
      </div>

      <div className="mt-8 space-y-3">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-base font-bold text-slate-900 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-700"
                >
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                      isOpen ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
              </h3>
              {isOpen && (
                <div
                  id={`faq-panel-${item.id}`}
                  className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 text-sm leading-relaxed text-slate-700"
                >
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
