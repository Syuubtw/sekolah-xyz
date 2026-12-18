'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@sekolah-xyz/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export default function PpdbPublicPage() {
  const [fullName, setFullName] = useState('');
  const [nisn, setNisn] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [previousSchool, setPreviousSchool] = useState('');
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/public/ppdb`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          nisn,
          email,
          phone,
          previousSchool,
          parentName,
          parentPhone,
        }),
      });
      const body = (await res.json()) as { message?: string | string[] };
      if (!res.ok) {
        const msg = Array.isArray(body.message) ? body.message.join(', ') : (body.message ?? 'Pendaftaran gagal');
        throw new Error(msg);
      }
      setStatus({
        type: 'ok',
        text: 'Pendaftaran PPDB berhasil dikirim. Tim Humas akan memverifikasi data Anda.',
      });
      setFullName('');
      setNisn('');
      setEmail('');
      setPhone('');
      setPreviousSchool('');
      setParentName('');
      setParentPhone('');
    } catch (err) {
      setStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Terjadi kesalahan saat mengirim pendaftaran',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold text-blue-700">Penerimaan Peserta Didik Baru</p>
      <h1 className="mt-2 font-serif text-4xl text-[#0B192C]">Formulir Pendaftaran PPDB</h1>
      <p className="mt-2 text-base text-slate-700">
        Lengkapi data calon siswa dengan benar. Calon siswa yang berstatus DITERIMA akan otomatis dibuatkan akun LMS.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {status && (
          <div
            role="alert"
            className={`rounded-md border px-4 py-3 text-sm ${
              status.type === 'ok'
                ? 'border-blue-300 bg-blue-50 text-blue-900'
                : 'border-red-300 bg-red-50 text-red-900'
            }`}
          >
            {status.text}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ppdb-name" className="block text-sm font-medium text-slate-900">Nama Lengkap</label>
            <input id="ppdb-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700" />
          </div>
          <div>
            <label htmlFor="ppdb-nisn" className="block text-sm font-medium text-slate-900">NISN</label>
            <input id="ppdb-nisn" required value={nisn} onChange={(e) => setNisn(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700" />
          </div>
          <div>
            <label htmlFor="ppdb-email" className="block text-sm font-medium text-slate-900">Email Aktif</label>
            <input id="ppdb-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700" />
          </div>
          <div>
            <label htmlFor="ppdb-phone" className="block text-sm font-medium text-slate-900">Nomor HP Siswa</label>
            <input id="ppdb-phone" required value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ppdb-school" className="block text-sm font-medium text-slate-900">Asal Sekolah (SMP/MTs)</label>
            <input id="ppdb-school" required value={previousSchool} onChange={(e) => setPreviousSchool(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700" />
          </div>
          <div>
            <label htmlFor="ppdb-parent" className="block text-sm font-medium text-slate-900">Nama Orang Tua / Wali</label>
            <input id="ppdb-parent" required value={parentName} onChange={(e) => setParentName(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700" />
          </div>
          <div>
            <label htmlFor="ppdb-parent-phone" className="block text-sm font-medium text-slate-900">Nomor HP Orang Tua</label>
            <input id="ppdb-parent-phone" required value={parentPhone} onChange={(e) => setParentPhone(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700" />
          </div>
        </div>

        <Button type="submit" disabled={submitting}>
          {submitting ? 'Mengirim...' : 'Kirim Pendaftaran PPDB'}
        </Button>
      </form>
    </main>
  );
}
