'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { RoleName, type AuthUserDto } from '@sekolah-xyz/types';
import { Button } from '@sekolah-xyz/ui';
import { LmsShell } from '../../components/lms-shell';
import { apiFetch, type ClassItem, type ScheduleItem } from '../../lib/api';

interface BehaviorLogItem {
  id: string;
  type: 'VIOLATION' | 'ACHIEVEMENT';
  points: number;
  description: string;
  createdAt: string;
  student: { id: string; name: string; nisnNip: string | null };
  recordedBy: { id: string; name: string };
}

interface TruancyAlertItem {
  id: string;
  date: string;
  status: string;
  notifiedRoles: string[];
  student: { id: string; name: string; nisnNip: string | null };
}

interface StudentOption {
  id: string;
  name: string;
  nisnNip: string | null;
}

function BkContent({ user }: { user: AuthUserDto }) {
  const isStaff = user.roles.some((r) =>
    [RoleName.GURU_BK, RoleName.WALI_KELAS, RoleName.GURU_MAPEL, RoleName.SUPER_ADMIN].includes(
      r.roleName,
    ),
  );

  const [logs, setLogs] = useState<BehaviorLogItem[]>([]);
  const [alerts, setAlerts] = useState<TruancyAlertItem[]>([]);
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState('');
  const [studentId, setStudentId] = useState('');
  const [type, setType] = useState<'VIOLATION' | 'ACHIEVEMENT'>('ACHIEVEMENT');
  const [points, setPoints] = useState(10);
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const [logList, alertList, classes] = await Promise.all([
      apiFetch<BehaviorLogItem[]>('/bk/logs'),
      apiFetch<TruancyAlertItem[]>('/bk/alerts'),
      apiFetch<ClassItem[]>('/academic/classes'),
    ]);
    setLogs(logList);
    setAlerts(alertList);
    if (classes[0]) {
      const scheds = await apiFetch<ScheduleItem[]>(`/academic/classes/${classes[0].id}/schedules`);
      setSchedules(scheds);
      if (scheds[0]) setSelectedScheduleId((p) => p || scheds[0].id);
    }
    if (isStaff) {
      const stu = await apiFetch<StudentOption[]>('/grading/students');
      setStudents(stu);
      if (stu[0]) setStudentId((p) => p || stu[0].id);
    }
  }, [isStaff]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function onDetectTruancy() {
    if (!selectedScheduleId) return;
    setFeedback(null);
    const res = await apiFetch<{ detectedCount: number }>('/bk/detect-truancy', {
      method: 'POST',
      body: JSON.stringify({ scheduleId: selectedScheduleId }),
    });
    setFeedback(
      `Pemeriksaan selesai: ${res.detectedCount} siswa terdeteksi bolos (notifikasi ke Wali Kelas, Guru BK, dan Orang Tua).`,
    );
    await loadData();
  }

  async function onAddLog(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    await apiFetch('/bk/logs', {
      method: 'POST',
      body: JSON.stringify({ studentId, type, points: Number(points), description }),
    });
    setDescription('');
    setFeedback('Catatan poin siswa berhasil disimpan.');
    await loadData();
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div role="status" className="rounded-md border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      {isStaff && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-4 rounded-lg border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-stone-900">
              Deteksi Bolos Otomatis (2-Layer Attendance)
            </h2>
            <p className="text-xs text-stone-600">
              Membandingkan presensi hadir pagi terhadap presensi mapel tanpa surat izin yang disetujui.
            </p>
            <div className="flex flex-wrap gap-3">
              <select
                aria-label="Jadwal Mapel"
                value={selectedScheduleId}
                onChange={(e) => setSelectedScheduleId(e.target.value)}
                className="min-h-[44px] flex-1 rounded-md border border-stone-300 px-3 py-2 text-sm"
              >
                {schedules.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.subject.name} ({s.startTime}-{s.endTime})
                  </option>
                ))}
              </select>
              <Button onClick={() => void onDetectTruancy()}>Jalankan Cek Bolos</Button>
            </div>
          </section>

          <form onSubmit={onAddLog} className="space-y-3 rounded-lg border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-stone-900">Catat Poin Prestasi / Pelanggaran</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                aria-label="Siswa"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <select
                aria-label="Tipe Catatan"
                value={type}
                onChange={(e) => setType(e.target.value as 'VIOLATION' | 'ACHIEVEMENT')}
                className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm"
              >
                <option value="ACHIEVEMENT">Prestasi (+)</option>
                <option value="VIOLATION">Pelanggaran (-)</option>
              </select>
              <input
                type="number"
                min={1}
                value={points}
                onChange={(e) => setPoints(Number(e.target.value))}
                aria-label="Poin"
                className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Keterangan prestasi atau pelanggaran..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
            />
            <Button type="submit">Simpan Catatan BK</Button>
          </form>
        </div>
      )}

      <section className="rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-stone-900">Alert Indikasi Bolos</h2>
        {alerts.length === 0 ? (
          <p className="mt-3 text-sm text-stone-700">Tidak ada alert bolos yang tercatat.</p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-200">
            {alerts.map((al) => (
              <li key={al.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div>
                  <p className="font-semibold text-stone-900">{al.student.name}</p>
                  <p className="text-xs text-stone-600">
                    Tanggal {new Date(al.date).toLocaleDateString('id-ID')} · Notifikasi:{' '}
                    {al.notifiedRoles.join(', ')}
                  </p>
                </div>
                <span className="rounded bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-900">
                  {al.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-stone-900">Riwayat Poin Perilaku &amp; Prestasi</h2>
        {logs.length === 0 ? (
          <p className="mt-3 text-sm text-stone-700">Belum ada catatan poin siswa.</p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-200">
            {logs.map((log) => (
              <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div>
                  <p className="font-medium text-stone-900">{log.student.name}</p>
                  <p className="text-xs text-stone-600">{log.description}</p>
                </div>
                <span
                  className={`rounded px-2.5 py-1 text-xs font-semibold ${
                    log.type === 'ACHIEVEMENT'
                      ? 'bg-emerald-50 text-emerald-900'
                      : 'bg-red-50 text-red-900'
                  }`}
                >
                  {log.type === 'ACHIEVEMENT' ? `+${log.points}` : `-${log.points} poin`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function BkPage() {
  return (
    <LmsShell title="Bimbingan Konseling & Deteksi Bolos">
      {(user) => <BkContent user={user} />}
    </LmsShell>
  );
}
