'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ApprovalStatus,
  FundType,
  RoleName,
  TransactionType,
  type AuthUserDto,
} from '@sekolah-xyz/types';
import { Button } from '@sekolah-xyz/ui';
import { LmsShell } from '../../components/lms-shell';
import { apiFetch, type ClassItem, type LedgerSummary } from '../../lib/api';

function formatRupiah(value: number | string): string {
  const num = typeof value === 'string' ? Number(value) : value;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
}

function KasKelasContent({ user }: { user: AuthUserDto }) {
  const canRecord = user.roles.some((r) =>
    [RoleName.BENDAHARA_KELAS, RoleName.WALI_KELAS, RoleName.SUPER_ADMIN].includes(r.roleName),
  );
  const canApprove = user.roles.some((r) =>
    [RoleName.WALI_KELAS, RoleName.SUPER_ADMIN].includes(r.roleName),
  );

  const [summary, setSummary] = useState<LedgerSummary>({
    items: [],
    balance: 0,
    pendingExpense: 0,
  });
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [transactionType, setTransactionType] = useState<TransactionType>(TransactionType.INCOME);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadLedgers = useCallback(async (classId?: string) => {
    const query = classId ? `?fundType=KAS_KELAS&classId=${classId}` : '?fundType=KAS_KELAS';
    const data = await apiFetch<LedgerSummary>(`/finance/ledgers${query}`);
    setSummary(data);
  }, []);

  useEffect(() => {
    apiFetch<ClassItem[]>('/academic/classes')
      .then((cls) => {
        setClasses(cls);
        const firstId = cls[0]?.id ?? '';
        setSelectedClassId(firstId);
        return loadLedgers(firstId);
      })
      .finally(() => setLoading(false));
  }, [loadLedgers]);

  async function onCreateLedger(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      const created = await apiFetch<{ statusApproval: ApprovalStatus }>('/finance/ledgers', {
        method: 'POST',
        body: JSON.stringify({
          fundType: FundType.KAS_KELAS,
          transactionType,
          amount: Number(amount),
          description,
          classId: selectedClassId || undefined,
          receiptUrl: receiptUrl.trim() || undefined,
        }),
      });
      setAmount('');
      setDescription('');
      setReceiptUrl('');
      setFeedback({
        type: 'ok',
        text:
          created.statusApproval === ApprovalStatus.PENDING
            ? 'Pengeluaran di atas Rp 100.000 tercatat sebagai PENDING dan menunggu persetujuan Wali Kelas.'
            : 'Transaksi kas berhasil dicatat dan disetujui.',
      });
      await loadLedgers(selectedClassId);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mencatat transaksi',
      });
    }
  }

  async function onApprove(id: string, statusApproval: ApprovalStatus) {
    setFeedback(null);
    try {
      await apiFetch(`/finance/ledgers/${id}/approve`, {
        method: 'PATCH',
        body: JSON.stringify({ statusApproval }),
      });
      setFeedback({ type: 'ok', text: `Transaksi diubah menjadi ${statusApproval}.` });
      await loadLedgers(selectedClassId);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal memproses persetujuan',
      });
    }
  }

  async function onVoid(id: string) {
    setFeedback(null);
    try {
      await apiFetch(`/finance/ledgers/${id}/void`, { method: 'POST' });
      setFeedback({ type: 'ok', text: 'Transaksi di-void dengan jurnal pembalik.' });
      await loadLedgers(selectedClassId);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal melakukan void',
      });
    }
  }

  if (loading) return <p className="text-sm text-stone-700">Memuat buku kas kelas...</p>;

  return (
    <div className="space-y-8">
      {feedback && (
        <div
          role="alert"
          className={`rounded-md border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-red-300 bg-red-50 text-red-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-stone-200 bg-white p-6">
          <p className="text-xs font-medium uppercase text-stone-600">Saldo Kas Kelas Aktif</p>
          <p className="mt-1 text-3xl font-bold text-emerald-900">
            {formatRupiah(summary.balance)}
          </p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-6">
          <p className="text-xs font-medium uppercase text-stone-600">
            Pengeluaran Menunggu Persetujuan
          </p>
          <p className="mt-1 text-3xl font-bold text-amber-800">
            {formatRupiah(summary.pendingExpense)}
          </p>
        </div>
      </section>

      {canRecord && (
        <form
          onSubmit={onCreateLedger}
          className="space-y-4 rounded-lg border border-stone-200 bg-white p-6"
        >
          <div>
            <h2 className="text-lg font-semibold text-stone-900">Catat Transaksi Kas Kelas</h2>
            <p className="mt-1 text-xs text-stone-600">
              Pengeluaran di atas Rp 100.000 otomatis berstatus PENDING sampai disetujui Wali Kelas.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label htmlFor="kas-class" className="block text-xs font-medium text-stone-700">
                Kelas
              </label>
              <select
                id="kas-class"
                value={selectedClassId}
                onChange={(e) => {
                  setSelectedClassId(e.target.value);
                  void loadLedgers(e.target.value);
                }}
                className="mt-1 min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="kas-type" className="block text-xs font-medium text-stone-700">
                Jenis Transaksi
              </label>
              <select
                id="kas-type"
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value as TransactionType)}
                className="mt-1 min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
              >
                <option value={TransactionType.INCOME}>Pemasukan (Iuran)</option>
                <option value={TransactionType.EXPENSE}>Pengeluaran</option>
              </select>
            </div>
            <div>
              <label htmlFor="kas-amount" className="block text-xs font-medium text-stone-700">
                Nominal (Rp)
              </label>
              <input
                id="kas-amount"
                type="number"
                min={1}
                required
                placeholder="150000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="kas-receipt" className="block text-xs font-medium text-stone-700">
                URL Foto Nota (Opsional)
              </label>
              <input
                id="kas-receipt"
                type="url"
                placeholder="https://..."
                value={receiptUrl}
                onChange={(e) => setReceiptUrl(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="kas-desc" className="block text-xs font-medium text-stone-700">
              Keterangan
            </label>
            <input
              id="kas-desc"
              type="text"
              required
              placeholder="Contoh: Iuran kas minggu ke-1 / Beli spidol & penghapus"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <Button type="submit">Simpan Transaksi</Button>
        </form>
      )}

      <section className="rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-stone-900">
          Mutasi Kas Kelas {canRecord ? '' : '(Read-Only)'}
        </h2>
        {summary.items.length === 0 ? (
          <p className="mt-3 text-sm text-stone-700">Belum ada transaksi kas kelas.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase text-stone-600">
                <tr>
                  <th className="py-2 pr-4">Keterangan</th>
                  <th className="py-2 pr-4">Jenis</th>
                  <th className="py-2 pr-4">Nominal</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {summary.items.map((item) => (
                  <tr key={item.id} className={item.isVoided ? 'opacity-60' : ''}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-stone-900">{item.description}</p>
                      <p className="text-xs text-stone-600">
                        Dicatat oleh {item.createdBy.name} ·{' '}
                        {new Date(item.createdAt).toLocaleDateString('id-ID')}
                      </p>
                    </td>
                    <td className="py-3 pr-4 font-medium">
                      {item.transactionType === TransactionType.INCOME ? 'Masuk' : 'Keluar'}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-stone-900">
                      {formatRupiah(item.amount)}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-semibold ${
                          item.isVoided
                            ? 'bg-stone-200 text-stone-700'
                            : item.statusApproval === ApprovalStatus.APPROVED
                              ? 'bg-emerald-50 text-emerald-900'
                              : item.statusApproval === ApprovalStatus.PENDING
                                ? 'bg-amber-50 text-amber-900'
                                : 'bg-red-50 text-red-900'
                        }`}
                      >
                        {item.isVoided ? 'VOIDED' : item.statusApproval}
                      </span>
                    </td>
                    <td className="py-3">
                      {canApprove && item.statusApproval === ApprovalStatus.PENDING && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => void onApprove(item.id, ApprovalStatus.APPROVED)}
                          >
                            Setujui
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => void onApprove(item.id, ApprovalStatus.REJECTED)}
                          >
                            Tolak
                          </Button>
                        </div>
                      )}
                      {canApprove &&
                        !item.isVoided &&
                        item.statusApproval === ApprovalStatus.APPROVED && (
                          <Button size="sm" variant="outline" onClick={() => void onVoid(item.id)}>
                            Void
                          </Button>
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default function KasKelasPage() {
  return (
    <LmsShell title="Kas Kelas">
      {(user) => <KasKelasContent user={user} />}
    </LmsShell>
  );
}
