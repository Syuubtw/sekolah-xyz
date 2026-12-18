'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@sekolah-xyz/ui';
import { LmsShell } from '../../components/lms-shell';
import { apiFetch } from '../../lib/api';

interface PpdbItem {
  id: string;
  fullName: string;
  nisn: string;
  email: string;
  previousSchool: string;
  status: 'PENDING' | 'VERIFIED' | 'ACCEPTED' | 'REJECTED';
  convertedUserId: string | null;
}

function PpdbAdminContent() {
  const [items, setItems] = useState<PpdbItem[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadItems = useCallback(async () => {
    const data = await apiFetch<PpdbItem[]>('/ppdb/registrations');
    setItems(data);
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  async function onUpdateStatus(id: string, status: 'VERIFIED' | 'ACCEPTED' | 'REJECTED') {
    setFeedback(null);
    await apiFetch(`/ppdb/registrations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setFeedback(
      status === 'ACCEPTED'
        ? 'Pendaftar DITERIMA dan akun Murid LMS berhasil dibuat otomatis.'
        : `Status pendaftar diubah menjadi ${status}.`,
    );
    await loadItems();
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div role="status" className="rounded-md border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      <section className="rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-stone-900">Verifikasi Pendaftar PPDB</h2>
        {items.length === 0 ? (
          <p className="mt-3 text-sm text-stone-700">Belum ada pendaftar PPDB.</p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-200">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <p className="font-semibold text-stone-900">
                    {item.fullName} (NISN: {item.nisn})
                  </p>
                  <p className="text-xs text-stone-600">
                    {item.email} · Asal: {item.previousSchool}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-800">
                    {item.status}
                  </span>
                  {item.status !== 'ACCEPTED' && item.status !== 'REJECTED' && (
                    <>
                      <Button size="sm" onClick={() => void onUpdateStatus(item.id, 'ACCEPTED')}>
                        Terima &amp; Buat Akun
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => void onUpdateStatus(item.id, 'REJECTED')}>
                        Tolak
                      </Button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function PpdbAdminPage() {
  return (
    <LmsShell title="Manajemen PPDB">
      {() => <PpdbAdminContent />}
    </LmsShell>
  );
}
