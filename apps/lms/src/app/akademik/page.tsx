'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { RoleName } from '@sekolah-xyz/types';
import { Button } from '@sekolah-xyz/ui';
import { LmsShell } from '../../components/lms-shell';
import {
  apiFetch,
  type AcademicYearItem,
  type ClassItem,
  type ScheduleItem,
  type SubjectItem,
  type TeacherItem,
} from '../../lib/api';

const DAYS = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

function AkademikContent({ isAdmin }: { isAdmin: boolean }) {
  const [years, setYears] = useState<AcademicYearItem[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formMsg, setFormMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [subjectId, setSubjectId] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [startTime, setStartTime] = useState('07:30');
  const [endTime, setEndTime] = useState('09:00');
  const [room, setRoom] = useState('Ruang 101');

  const loadSchedules = useCallback(async (classId: string) => {
    if (!classId) return;
    const data = await apiFetch<ScheduleItem[]>(`/academic/classes/${classId}/schedules`);
    setSchedules(data);
  }, []);

  useEffect(() => {
    Promise.all([
      apiFetch<AcademicYearItem[]>('/academic/years'),
      apiFetch<ClassItem[]>('/academic/classes'),
      apiFetch<SubjectItem[]>('/academic/subjects'),
      apiFetch<TeacherItem[]>('/academic/teachers'),
    ])
      .then(([y, c, s, t]) => {
        setYears(y);
        setClasses(c);
        setSubjects(s);
        setTeachers(t);
        if (c[0]) setSelectedClassId(c[0].id);
        if (s[0]) setSubjectId(s[0].id);
        if (t[0]) setTeacherId(t[0].id);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat data akademik'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      void loadSchedules(selectedClassId);
    }
  }, [selectedClassId, loadSchedules]);

  async function onCreateSchedule(e: FormEvent) {
    e.preventDefault();
    setFormMsg(null);
    try {
      await apiFetch('/academic/schedules', {
        method: 'POST',
        body: JSON.stringify({
          classId: selectedClassId,
          subjectId,
          teacherId,
          dayOfWeek: Number(dayOfWeek),
          startTime,
          endTime,
          room,
        }),
      });
      setFormMsg({ type: 'ok', text: 'Jadwal berhasil ditambahkan tanpa bentrok.' });
      await loadSchedules(selectedClassId);
    } catch (err) {
      setFormMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menyimpan jadwal',
      });
    }
  }

  if (loading) return <p className="text-sm text-stone-700">Memuat data akademik...</p>;
  if (error) {
    return (
      <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-900">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium uppercase text-stone-600">Tahun Ajaran Aktif</p>
          <p className="mt-1 text-lg font-bold text-emerald-900">
            {years.find((y) => y.isActive)?.year ?? '-'} ({years.find((y) => y.isActive)?.semester ?? '-'})
          </p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium uppercase text-stone-600">Total Kelas</p>
          <p className="mt-1 text-lg font-bold text-stone-900">{classes.length}</p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium uppercase text-stone-600">Total Mata Pelajaran</p>
          <p className="mt-1 text-lg font-bold text-stone-900">{subjects.length}</p>
        </div>
      </section>

      <section className="rounded-lg border border-stone-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-stone-900">Jadwal Pelajaran per Kelas</h2>
          <div>
            <label htmlFor="class-select" className="sr-only">
              Pilih Kelas
            </label>
            <select
              id="class-select"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="min-h-[44px] rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c._count.enrollments} siswa)
                </option>
              ))}
            </select>
          </div>
        </div>

        {schedules.length === 0 ? (
          <p className="mt-4 text-sm text-stone-700">Belum ada jadwal untuk kelas ini.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase text-stone-600">
                <tr>
                  <th className="py-2 pr-4">Hari</th>
                  <th className="py-2 pr-4">Waktu</th>
                  <th className="py-2 pr-4">Mata Pelajaran</th>
                  <th className="py-2 pr-4">Pengajar</th>
                  <th className="py-2">Ruang</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {schedules.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 pr-4 font-medium text-stone-900">{DAYS[s.dayOfWeek]}</td>
                    <td className="py-3 pr-4 text-stone-700">
                      {s.startTime} - {s.endTime}
                    </td>
                    <td className="py-3 pr-4 font-medium text-stone-900">
                      {s.subject.name} ({s.subject.code})
                    </td>
                    <td className="py-3 pr-4 text-stone-700">{s.teacher.name}</td>
                    <td className="py-3 text-stone-700">{s.room}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isAdmin && (
        <section className="rounded-lg border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-stone-900">
            Tambah Jadwal (Deteksi Bentrok Otomatis)
          </h2>
          {formMsg && (
            <div
              role="alert"
              className={`mt-4 rounded-md border px-4 py-3 text-sm ${
                formMsg.type === 'ok'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-red-300 bg-red-50 text-red-900'
              }`}
            >
              {formMsg.text}
            </div>
          )}
          <form onSubmit={onCreateSchedule} className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="sched-subject" className="block text-sm font-medium text-stone-900">
                Mata Pelajaran
              </label>
              <select
                id="sched-subject"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sched-teacher" className="block text-sm font-medium text-stone-900">
                Guru Pengampu
              </label>
              <select
                id="sched-teacher"
                value={teacherId}
                onChange={(e) => setTeacherId(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sched-day" className="block text-sm font-medium text-stone-900">
                Hari
              </label>
              <select
                id="sched-day"
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
              >
                {[1, 2, 3, 4, 5, 6].map((d) => (
                  <option key={d} value={d}>
                    {DAYS[d]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sched-start" className="block text-sm font-medium text-stone-900">
                Jam Mulai (HH:MM)
              </label>
              <input
                id="sched-start"
                type="text"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sched-end" className="block text-sm font-medium text-stone-900">
                Jam Selesai (HH:MM)
              </label>
              <input
                id="sched-end"
                type="text"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sched-room" className="block text-sm font-medium text-stone-900">
                Ruangan
              </label>
              <input
                id="sched-room"
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <Button type="submit">Simpan Jadwal</Button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}

export default function AkademikPage() {
  return (
    <LmsShell title="Akademik & Jadwal">
      {(user) => (
        <AkademikContent
          isAdmin={user.roles.some((r) => r.roleName === RoleName.SUPER_ADMIN)}
        />
      )}
    </LmsShell>
  );
}
