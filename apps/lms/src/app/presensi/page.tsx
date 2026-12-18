'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ApprovalStatus, AttendanceStatus, RoleName, type AuthUserDto } from '@sekolah-xyz/types';
import { Button } from '@sekolah-xyz/ui';
import { LmsShell } from '../../components/lms-shell';
import {
  apiFetch,
  type AttendanceItem,
  type ClassItem,
  type LeaveRequestItem,
  type ScheduleItem,
} from '../../lib/api';

function PresensiContent({ user }: { user: AuthUserDto }) {
  const isStaff = user.roles.some((r) =>
    [RoleName.GURU_MAPEL, RoleName.WALI_KELAS, RoleName.SUPER_ADMIN].includes(r.roleName),
  );
  const isApprover = user.roles.some((r) =>
    [RoleName.WALI_KELAS, RoleName.SUPER_ADMIN].includes(r.roleName),
  );
  const isStudent = user.roles.some((r) => r.roleName === RoleName.MURID);

  const [attendances, setAttendances] = useState<AttendanceItem[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequestItem[]>([]);
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState('');
  const [qrToken, setQrToken] = useState<{ token: string; expiresAt: string } | null>(null);
  const [scanInput, setScanInput] = useState('');
  const [leaveDate, setLeaveDate] = useState('2026-12-19');
  const [leaveType, setLeaveType] = useState<AttendanceStatus>(AttendanceStatus.IZIN);
  const [leaveReason, setLeaveReason] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadData = useCallback(async () => {
    const [att, lv, classes] = await Promise.all([
      apiFetch<AttendanceItem[]>('/attendances'),
      apiFetch<LeaveRequestItem[]>('/attendances/leave-requests'),
      apiFetch<ClassItem[]>('/academic/classes'),
    ]);
    setAttendances(att);
    setLeaves(lv);
    if (classes[0]) {
      const scheds = await apiFetch<ScheduleItem[]>(`/academic/classes/${classes[0].id}/schedules`);
      setSchedules(scheds);
      if (scheds[0]) setSelectedScheduleId((prev) => prev || scheds[0].id);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function onOpenQr() {
    if (!selectedScheduleId) return;
    setFeedback(null);
    const res = await apiFetch<{ token: string; expiresAt: string }>('/attendances/qr-session', {
      method: 'POST',
      body: JSON.stringify({ scheduleId: selectedScheduleId }),
    });
    setQrToken(res);
  }

  async function onScanQr(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiFetch('/attendances/qr-scan', {
        method: 'POST',
        body: JSON.stringify({ token: scanInput.trim() }),
      });
      setScanInput('');
      setFeedback({ type: 'ok', text: 'Presensi QR berhasil dicatat sebagai HADIR.' });
      await loadData();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal memindai token QR',
      });
    }
  }

  async function onSubmitLeave(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    await apiFetch('/attendances/leave-requests', {
      method: 'POST',
      body: JSON.stringify({ date: leaveDate, statusType: leaveType, reason: leaveReason }),
    });
    setLeaveReason('');
    setFeedback({ type: 'ok', text: 'Pengajuan izin berhasil dikirim.' });
    await loadData();
  }

  async function onApproveLeave(id: string, statusApproval: ApprovalStatus) {
    setFeedback(null);
    await apiFetch(`/attendances/leave-requests/${id}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ statusApproval }),
    });
    setFeedback({ type: 'ok', text: `Pengajuan izin diubah menjadi ${statusApproval}.` });
    await loadData();
  }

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

      {isStaff && (
        <section className="rounded-lg border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-stone-900">Buka Sesi QR Dinamis (30 Detik)</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <select
              aria-label="Pilih Jadwal Mapel"
              value={selectedScheduleId}
              onChange={(e) => setSelectedScheduleId(e.target.value)}
              className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm"
            >
              {schedules.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.subject.name} ({s.startTime}-{s.endTime})
                </option>
              ))}
            </select>
            <Button onClick={() => void onOpenQr()}>Generate Token QR 30 Detik</Button>
          </div>
          {qrToken && (
            <div className="mt-4 rounded-md border border-emerald-300 bg-emerald-50 p-4">
              <p className="text-xs font-semibold uppercase text-emerald-900">
                Token QR Aktif (Berlaku s/d {new Date(qrToken.expiresAt).toLocaleTimeString('id-ID')})
              </p>
              <code className="mt-1 block break-all font-mono text-xs text-stone-900">
                {qrToken.token}
              </code>
            </div>
          )}
        </section>
      )}

      {isStudent && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={onScanQr} className="space-y-3 rounded-lg border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-stone-900">Presensi QR Mapel</h2>
            <input
              type="text"
              required
              placeholder="Tempel token QR dari guru..."
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              className="min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
            />
            <Button type="submit">Kirim Presensi QR</Button>
          </form>

          <form onSubmit={onSubmitLeave} className="space-y-3 rounded-lg border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-stone-900">Ajukan Surat Izin / Sakit</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="date"
                required
                value={leaveDate}
                onChange={(e) => setLeaveDate(e.target.value)}
                className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm"
              />
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as AttendanceStatus)}
                className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm"
              >
                <option value={AttendanceStatus.IZIN}>IZIN</option>
                <option value={AttendanceStatus.SAKIT}>SAKIT</option>
              </select>
            </div>
            <input
              type="text"
              required
              placeholder="Alasan izin/sakit..."
              value={leaveReason}
              onChange={(e) => setLeaveReason(e.target.value)}
              className="min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
            />
            <Button type="submit">Kirim Pengajuan</Button>
          </form>
        </div>
      )}

      <section className="rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-stone-900">Daftar Pengajuan Izin / Sakit</h2>
        {leaves.length === 0 ? (
          <p className="mt-3 text-sm text-stone-700">Belum ada pengajuan izin.</p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-200">
            {leaves.map((lv) => (
              <li key={lv.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium text-stone-900">
                    {lv.student.name} · {lv.statusType} ({new Date(lv.date).toLocaleDateString('id-ID')})
                  </p>
                  <p className="text-sm text-stone-700">{lv.reason}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-800">
                    {lv.statusApproval}
                  </span>
                  {isApprover && lv.statusApproval === ApprovalStatus.PENDING && (
                    <>
                      <Button size="sm" onClick={() => void onApproveLeave(lv.id, ApprovalStatus.APPROVED)}>
                        Setujui
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => void onApproveLeave(lv.id, ApprovalStatus.REJECTED)}
                      >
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

      <section className="rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-stone-900">Riwayat Presensi Terbaru</h2>
        {attendances.length === 0 ? (
          <p className="mt-3 text-sm text-stone-700">Belum ada catatan presensi.</p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-200">
            {attendances.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div>
                  <span className="font-medium text-stone-900">{a.student.name}</span>
                  <span className="text-stone-600">
                    {' '}· {a.schedule ? a.schedule.subject.name : 'Presensi Harian'} ·{' '}
                    {new Date(a.date).toLocaleDateString('id-ID')}
                  </span>
                </div>
                <span className="rounded bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900">
                  {a.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function PresensiPage() {
  return (
    <LmsShell title="Presensi & Izin">
      {(user) => <PresensiContent user={user} />}
    </LmsShell>
  );
}
