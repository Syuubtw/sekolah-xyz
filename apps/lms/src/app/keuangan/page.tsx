'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { RoleName, type AuthUserDto } from '@sekolah-xyz/types';
import { Button } from '@sekolah-xyz/ui';
import { LmsShell } from '../../components/lms-shell';
import { apiFetch } from '../../lib/api';

interface SppInvoiceItem {
  id: string;
  month: number;
  year: number;
  amount: string;
  status: 'UNPAID' | 'PAID';
  paymentRef: string | null;
  paidAt: string | null;
  student: { id: string; name: string; nisnNip: string | null };
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

function KeuanganContent({ user }: { user: AuthUserDto }) {
  const isFinance = user.roles.some((r) =>
    [RoleName.BENDAHARA_SEKOLAH, RoleName.SUPER_ADMIN].includes(r.roleName),
  );

  const [invoices, setInvoices] = useState<SppInvoiceItem[]>([]);
  const [month, setMonth] = useState(12);
  const [year, setYear] = useState(2026);
  const [amount, setAmount] = useState(350000);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadInvoices = useCallback(async () => {
    const data = await apiFetch<SppInvoiceItem[]>('/finance/spp');
    setInvoices(data);
  }, []);

  useEffect(() => {
    void loadInvoices();
  }, [loadInvoices]);

  async function onGenerate(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await apiFetch<{ createdCount: number }>('/finance/spp/generate', {
      method: 'POST',
      body: JSON.stringify({ month: Number(month), year: Number(year), amount: Number(amount) }),
    });
    setFeedback(`Berhasil menerbitkan ${res.createdCount} tagihan SPP baru.`);
    await loadInvoices();
  }

  async function onSimulateWebhookPay(inv: SppInvoiceItem) {
    setFeedback(null);
    const res = await fetch(`${API_URL}/webhooks/payment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-webhook-signature': 'sandbox-demo-signature',
      },
      body: JSON.stringify({
        invoiceId: inv.id,
        idempotencyKey: `spp-${inv.id}`,
        paymentRef: `SANDBOX-${inv.month}${inv.year}-${inv.id.slice(0, 6)}`,
        status: 'SETTLEMENT',
      }),
    });
    const body = (await res.json()) as { message?: string };
    setFeedback(body.message ?? 'Pembayaran SPP diproses.');
    await loadInvoices();
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div role="status" className="rounded-md border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      {isFinance && (
        <form onSubmit={onGenerate} className="space-y-4 rounded-lg border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-stone-900">Generate Tagihan SPP Massal</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <input type="number" min={1} max={12} value={month} onChange={(e) => setMonth(Number(e.target.value))} aria-label="Bulan" className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm" />
            <input type="number" min={2024} value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label="Tahun" className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm" />
            <input type="number" min={1000} value={amount} onChange={(e) => setAmount(Number(e.target.value))} aria-label="Nominal SPP" className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm" />
          </div>
          <Button type="submit">Terbitkan Tagihan SPP</Button>
        </form>
      )}

      <section className="rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-stone-900">Tagihan &amp; Riwayat Pembayaran SPP</h2>
        {invoices.length === 0 ? (
          <p className="mt-3 text-sm text-stone-700">Belum ada tagihan SPP.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase text-stone-600">
                <tr>
                  <th className="py-2 pr-4">Siswa</th>
                  <th className="py-2 pr-4">Periode</th>
                  <th className="py-2 pr-4">Nominal</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-3 pr-4 font-medium text-stone-900">{inv.student.name}</td>
                    <td className="py-3 pr-4">{inv.month}/{inv.year}</td>
                    <td className="py-3 pr-4 font-semibold">Rp {Number(inv.amount).toLocaleString('id-ID')}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-semibold ${
                          inv.status === 'PAID'
                            ? 'bg-emerald-50 text-emerald-900'
                            : 'bg-amber-50 text-amber-900'
                        }`}
                      >
                        {inv.status === 'PAID' ? 'LUNAS' : 'BELUM BAYAR'}
                      </span>
                    </td>
                    <td className="py-3">
                      {inv.status === 'UNPAID' ? (
                        <Button size="sm" onClick={() => void onSimulateWebhookPay(inv)}>
                          Bayar SPP (Sandbox Webhook)
                        </Button>
                      ) : (
                        <span className="text-xs text-stone-600">Ref: {inv.paymentRef}</span>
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

export default function KeuanganPage() {
  return (
    <LmsShell title="Keuangan SPP & Payment Gateway">
      {(user) => <KeuanganContent user={user} />}
    </LmsShell>
  );
}
