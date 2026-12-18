'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { RoleName, type AuthUserDto } from '@sekolah-xyz/types';
import { Button } from '@sekolah-xyz/ui';
import { LmsShell } from '../../components/lms-shell';
import {
  apiFetch,
  type AssignmentItem,
  type ClassItem,
  type MaterialItem,
  type SubjectItem,
} from '../../lib/api';

function PembelajaranContent({ user }: { user: AuthUserDto }) {
  const isTeacher = user.roles.some((r) =>
    [RoleName.GURU_MAPEL, RoleName.WALI_KELAS, RoleName.SUPER_ADMIN].includes(r.roleName),
  );
  const isStudent = user.roles.some((r) => r.roleName === RoleName.MURID);

  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [classId, setClassId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [matTitle, setMatTitle] = useState('');
  const [matUrl, setMatUrl] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDue, setTaskDue] = useState('2026-12-30');
  const [submissionUrls, setSubmissionUrls] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    const [m, a, c, s] = await Promise.all([
      apiFetch<MaterialItem[]>('/academic/materials'),
      apiFetch<AssignmentItem[]>('/academic/assignments'),
      apiFetch<ClassItem[]>('/academic/classes'),
      apiFetch<SubjectItem[]>('/academic/subjects'),
    ]);
    setMaterials(m);
    setAssignments(a);
    setClasses(c);
    setSubjects(s);
    if (c[0]) setClassId((prev) => prev || c[0].id);
    if (s[0]) setSubjectId((prev) => prev || s[0].id);
  }, []);

  useEffect(() => {
    loadData()
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat pembelajaran'))
      .finally(() => setLoading(false));
  }, [loadData]);

  async function onCreateMaterial(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    await apiFetch('/academic/materials', {
      method: 'POST',
      body: JSON.stringify({ classId, subjectId, title: matTitle, fileUrl: matUrl }),
    });
    setMatTitle('');
    setMatUrl('');
    setFeedback('Materi berhasil ditambahkan.');
    await loadData();
  }

  async function onCreateAssignment(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    await apiFetch('/academic/assignments', {
      method: 'POST',
      body: JSON.stringify({
        classId,
        subjectId,
        title: taskTitle,
        dueDate: new Date(taskDue).toISOString(),
      }),
    });
    setTaskTitle('');
    setFeedback('Tugas berhasil dibuat.');
    await loadData();
  }

  async function onSubmitAssignment(assignmentId: string) {
    const fileUrl = submissionUrls[assignmentId];
    if (!fileUrl) return;
    setFeedback(null);
    await apiFetch(`/academic/assignments/${assignmentId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ fileUrl }),
    });
    setFeedback('Tugas berhasil dikumpulkan.');
    await loadData();
  }

  if (loading) return <p className="text-sm text-stone-700">Memuat materi dan tugas...</p>;
  if (error) {
    return (
      <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-900">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div role="status" className="rounded-md border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      {isTeacher && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={onCreateMaterial} className="space-y-3 rounded-lg border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-stone-900">Unggah Materi Baru</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                aria-label="Kelas Materi"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select
                aria-label="Mapel Materi"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              required
              placeholder="Judul Materi (misal: Modul Hukum Newton)"
              value={matTitle}
              onChange={(e) => setMatTitle(e.target.value)}
              className="min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              type="url"
              required
              placeholder="URL Dokumen / MinIO (https://...)"
              value={matUrl}
              onChange={(e) => setMatUrl(e.target.value)}
              className="min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
            />
            <Button type="submit">Publikasikan Materi</Button>
          </form>

          <form onSubmit={onCreateAssignment} className="space-y-3 rounded-lg border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-stone-900">Buat Tugas Kelas</h2>
            <input
              type="text"
              required
              placeholder="Judul Tugas"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
            />
            <div>
              <label htmlFor="due-date" className="block text-xs font-medium text-stone-700">
                Batas Pengumpulan
              </label>
              <input
                id="due-date"
                type="date"
                required
                value={taskDue}
                onChange={(e) => setTaskDue(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <Button type="submit">Buat Tugas</Button>
          </form>
        </div>
      )}

      <section className="rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-stone-900">Daftar Materi</h2>
        {materials.length === 0 ? (
          <p className="mt-3 text-sm text-stone-700">Belum ada materi yang diunggah.</p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-200">
            {materials.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-medium text-stone-900">{m.title}</p>
                  <p className="text-xs text-stone-600">
                    {m.subject.name} · Kelas {m.class.name} · {m.teacher.name}
                  </p>
                </div>
                <a
                  href={m.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-emerald-800 underline"
                >
                  Buka Materi
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-stone-900">Daftar Tugas</h2>
        {assignments.length === 0 ? (
          <p className="mt-3 text-sm text-stone-700">Belum ada tugas aktif.</p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-200">
            {assignments.map((a) => {
              const submitted = a.submissions && a.submissions.length > 0;
              return (
                <li key={a.id} className="space-y-2 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-stone-900">{a.title}</p>
                      <p className="text-xs text-stone-600">
                        {a.subject.name} · Kelas {a.class.name} · Tenggat:{' '}
                        {new Date(a.dueDate).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                    <span className="rounded bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-800">
                      {submitted ? 'Sudah Dikumpulkan' : `${a._count.submissions} pengumpulan`}
                    </span>
                  </div>
                  {isStudent && (
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="url"
                        placeholder="Link file jawaban (https://...)"
                        value={submissionUrls[a.id] ?? ''}
                        onChange={(e) =>
                          setSubmissionUrls((prev) => ({ ...prev, [a.id]: e.target.value }))
                        }
                        className="min-h-[44px] flex-1 rounded-md border border-stone-300 px-3 py-2 text-sm"
                      />
                      <Button size="sm" onClick={() => void onSubmitAssignment(a.id)}>
                        {submitted ? 'Perbarui Jawaban' : 'Kumpulkan'}
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function PembelajaranPage() {
  return (
    <LmsShell title="Materi & Tugas">
      {(user) => <PembelajaranContent user={user} />}
    </LmsShell>
  );
}
