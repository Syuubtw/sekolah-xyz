'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ApprovalStatus, ExamType, RoleName, type AuthUserDto } from '@sekolah-xyz/types';
import { Button } from '@sekolah-xyz/ui';
import { LmsShell } from '../../components/lms-shell';
import { apiFetch, type AcademicYearItem, type SubjectItem } from '../../lib/api';

interface CbtExamItem {
  id: string;
  title: string;
  examType: ExamType;
  durationMinutes: number;
  statusApproval: ApprovalStatus;
  subject: { id: string; name: string; code: string };
  teacher: { id: string; name: string };
  _count: { questions: number; sessions: number };
  sessions?: Array<{
    id: string;
    status: 'IN_PROGRESS' | 'GRADING' | 'SUBMITTED';
    score: string | null;
    submittedAt: string | null;
  }>;
}

interface ActiveExamSession {
  sessionId: string;
  examTitle: string;
  status: 'IN_PROGRESS' | 'GRADING' | 'SUBMITTED';
  score: string | null;
  serverEndTime: string;
  violationCount: number;
  questions: Array<{
    id: string;
    prompt: string;
    points: number;
    options: Array<{ id: string; label: string }>;
  }>;
  savedAnswers: Array<{ questionId: string; selectedOptionId: string | null }>;
}

interface MonitoringRow {
  id: string;
  status: string;
  score: string | null;
  violationCount: number;
  student: { id: string; name: string; nisnNip: string | null };
}

function CbtContent({ user }: { user: AuthUserDto }) {
  const isTeacher = user.roles.some((r) =>
    [RoleName.GURU_MAPEL, RoleName.WALI_KELAS, RoleName.SUPER_ADMIN].includes(r.roleName),
  );
  const isApprover = user.roles.some((r) =>
    [RoleName.KEPALA_SEKOLAH, RoleName.SUPER_ADMIN].includes(r.roleName),
  );
  const isStudent = user.roles.some((r) => r.roleName === RoleName.MURID);

  const [exams, setExams] = useState<CbtExamItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [years, setYears] = useState<AcademicYearItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Create exam form
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [academicYearId, setAcademicYearId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(45);

  // Add question form
  const [selectedExamId, setSelectedExamId] = useState('');
  const [qPrompt, setQPrompt] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');

  // Monitoring
  const [monitoringRows, setMonitoringRows] = useState<MonitoringRow[] | null>(null);
  const [monitoringTitle, setMonitoringTitle] = useState('');

  // Active exam runner (Student)
  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [runner, setRunner] = useState<ActiveExamSession | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  const loadExams = useCallback(async () => {
    const [examList, subList, yearList] = await Promise.all([
      apiFetch<CbtExamItem[]>('/cbt/exams'),
      apiFetch<SubjectItem[]>('/academic/subjects'),
      apiFetch<AcademicYearItem[]>('/academic/years'),
    ]);
    setExams(examList);
    setSubjects(subList);
    setYears(yearList);
    if (subList[0]) setSubjectId((p) => p || subList[0].id);
    if (yearList[0]) setAcademicYearId((p) => p || yearList[0].id);
    if (examList[0]) setSelectedExamId((p) => p || examList[0].id);
  }, []);

  useEffect(() => {
    loadExams().finally(() => setLoading(false));
  }, [loadExams]);

  // Server-authoritative countdown timer
  useEffect(() => {
    if (!runner || runner.status !== 'IN_PROGRESS') return;
    const endMs = new Date(runner.serverEndTime).getTime();
    const tick = () => {
      const diff = Math.max(0, Math.floor((endMs - Date.now()) / 1000));
      setSecondsLeft(diff);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [runner]);

  // Tab switch detection during active exam
  useEffect(() => {
    if (!activeExamId || !runner || runner.status !== 'IN_PROGRESS') return;
    function onVisibilityChange() {
      if (document.hidden && activeExamId) {
        void apiFetch(`/cbt/exams/${activeExamId}/violations`, {
          method: 'POST',
          body: JSON.stringify({ eventType: 'TAB_SWITCH' }),
        }).then(() => {
          setRunner((prev) =>
            prev ? { ...prev, violationCount: prev.violationCount + 1 } : prev,
          );
        });
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [activeExamId, runner]);

  async function onCreateExam(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const now = new Date();
    const end = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const created = await apiFetch<{ id: string }>('/cbt/exams', {
      method: 'POST',
      body: JSON.stringify({
        subjectId,
        academicYearId,
        title,
        examType: ExamType.UH,
        startTime: now.toISOString(),
        endTime: end.toISOString(),
        durationMinutes: Number(durationMinutes),
      }),
    });
    setTitle('');
    setSelectedExamId(created.id);
    setFeedback({ type: 'ok', text: 'Paket ujian dibuat (PENDING). Tambahkan soal lalu ajukan persetujuan.' });
    await loadExams();
  }

  async function onAddQuestion(e: FormEvent) {
    e.preventDefault();
    if (!selectedExamId) return;
    setFeedback(null);
    await apiFetch(`/cbt/exams/${selectedExamId}/questions`, {
      method: 'POST',
      body: JSON.stringify({
        prompt: qPrompt,
        points: 10,
        options: [
          { label: optA, isCorrect: true },
          { label: optB, isCorrect: false },
          { label: optC, isCorrect: false },
          { label: optD, isCorrect: false },
        ],
      }),
    });
    setQPrompt('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setFeedback({ type: 'ok', text: 'Soal berhasil ditambahkan ke paket ujian.' });
    await loadExams();
  }

  async function onApproveExam(examId: string, statusApproval: ApprovalStatus) {
    setFeedback(null);
    try {
      await apiFetch(`/cbt/exams/${examId}/approve`, {
        method: 'PATCH',
        body: JSON.stringify({ statusApproval }),
      });
      setFeedback({ type: 'ok', text: `Paket ujian diubah menjadi ${statusApproval}.` });
      await loadExams();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal memperbarui status ujian',
      });
    }
  }

  async function onLoadMonitoring(exam: CbtExamItem) {
    const rows = await apiFetch<MonitoringRow[]>(`/cbt/exams/${exam.id}/monitoring`);
    setMonitoringRows(rows);
    setMonitoringTitle(exam.title);
  }

  async function onStartExam(examId: string) {
    setFeedback(null);
    const session = await apiFetch<ActiveExamSession>(`/cbt/exams/${examId}/start`, {
      method: 'POST',
    });
    const initialMap: Record<string, string> = {};
    for (const ans of session.savedAnswers) {
      if (ans.selectedOptionId) {
        initialMap[ans.questionId] = ans.selectedOptionId;
      }
    }
    setAnswers(initialMap);
    setActiveExamId(examId);
    setRunner(session);
  }

  async function onSelectOption(questionId: string, optionId: string) {
    if (!activeExamId) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    await apiFetch(`/cbt/exams/${activeExamId}/answers`, {
      method: 'POST',
      body: JSON.stringify({ questionId, selectedOptionId: optionId }),
    });
  }

  async function onSubmitExam() {
    if (!activeExamId) return;
    await apiFetch(`/cbt/exams/${activeExamId}/submit`, { method: 'POST' });
    setFeedback({ type: 'ok', text: 'Jawaban dikirim ke antrean penilaian otomatis.' });
    setTimeout(() => {
      setRunner(null);
      setActiveExamId(null);
      void loadExams();
    }, 500);
  }

  if (loading) return <p className="text-sm text-stone-700">Memuat modul CBT...</p>;

  if (runner && activeExamId) {
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    return (
      <section className="space-y-6 rounded-lg border border-stone-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-stone-900">{runner.examTitle}</h2>
            <p className="text-xs text-stone-600">
              Pindah tab terdeteksi: {runner.violationCount} kali · Jawaban tersimpan otomatis
            </p>
          </div>
          <div className="rounded-md bg-emerald-50 px-4 py-2 font-mono text-sm font-bold text-emerald-900">
            Sisa Waktu: {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </div>
        </div>

        <ol className="space-y-6">
          {runner.questions.map((q, idx) => (
            <li key={q.id} className="rounded-md border border-stone-200 p-4">
              <p className="font-medium text-stone-900">
                {idx + 1}. {q.prompt}
              </p>
              <div className="mt-3 space-y-2">
                {q.options.map((opt) => {
                  const checked = answers[q.id] === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm ${
                        checked
                          ? 'border-emerald-800 bg-emerald-50 font-medium text-emerald-900'
                          : 'border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        checked={checked}
                        onChange={() => void onSelectOption(q.id, opt.id)}
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </li>
          ))}
        </ol>

        <div className="flex justify-end gap-3 border-t border-stone-200 pt-4">
          <Button variant="outline" onClick={() => { setRunner(null); setActiveExamId(null); }}>
            Keluar Sementara
          </Button>
          <Button onClick={() => void onSubmitExam()}>Kumpulkan Ujian</Button>
        </div>
      </section>
    );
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

      {isTeacher && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={onCreateExam} className="space-y-3 rounded-lg border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-stone-900">Buat Paket Ujian CBT</h2>
            <input
              type="text"
              required
              placeholder="Judul Ujian (misal: UTS Matematika)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                aria-label="Mata Pelajaran CBT"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <input
                type="number"
                min={5}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                aria-label="Durasi Menit"
                className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <Button type="submit">Buat Paket (PENDING)</Button>
          </form>

          <form onSubmit={onAddQuestion} className="space-y-3 rounded-lg border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-stone-900">Tambah Soal Pilihan Ganda</h2>
            <select
              aria-label="Pilih Paket Ujian"
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
            >
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>{ex.title}</option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Pertanyaan soal..."
              value={qPrompt}
              onChange={(e) => setQPrompt(e.target.value)}
              className="min-h-[44px] w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <input type="text" required placeholder="Opsi A (Jawaban Benar)" value={optA} onChange={(e) => setOptA(e.target.value)} className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm" />
              <input type="text" required placeholder="Opsi B" value={optB} onChange={(e) => setOptB(e.target.value)} className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm" />
              <input type="text" required placeholder="Opsi C" value={optC} onChange={(e) => setOptC(e.target.value)} className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm" />
              <input type="text" required placeholder="Opsi D" value={optD} onChange={(e) => setOptD(e.target.value)} className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm" />
            </div>
            <Button type="submit">Simpan Soal</Button>
          </form>
        </div>
      )}

      <section className="rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-stone-900">Daftar Paket Ujian CBT</h2>
        {exams.length === 0 ? (
          <p className="mt-3 text-sm text-stone-700">Belum ada ujian CBT tersedia.</p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-200">
            {exams.map((ex) => {
              const mySession = ex.sessions?.[0];
              return (
                <li key={ex.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-semibold text-stone-900">{ex.title}</p>
                    <p className="text-xs text-stone-600">
                      {ex.subject.name} · {ex.durationMinutes} menit · {ex._count.questions} soal · Guru: {ex.teacher.name}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-800">
                      {ex.statusApproval}
                    </span>
                    {isApprover && ex.statusApproval === ApprovalStatus.PENDING && (
                      <Button size="sm" onClick={() => void onApproveExam(ex.id, ApprovalStatus.APPROVED)}>
                        Setujui Soal
                      </Button>
                    )}
                    {(isTeacher || isApprover) && (
                      <Button size="sm" variant="outline" onClick={() => void onLoadMonitoring(ex)}>
                        Monitoring ({ex._count.sessions})
                      </Button>
                    )}
                    {isStudent && ex.statusApproval === ApprovalStatus.APPROVED && (
                      mySession?.status === 'SUBMITTED' ? (
                        <span className="rounded bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900">
                          Nilai: {mySession.score}
                        </span>
                      ) : (
                        <Button size="sm" onClick={() => void onStartExam(ex.id)}>
                          {mySession ? 'Lanjutkan Ujian' : 'Mulai Ujian'}
                        </Button>
                      )
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {monitoringRows && (
        <section className="rounded-lg border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-stone-900">Live Monitoring: {monitoringTitle}</h2>
          {monitoringRows.length === 0 ? (
            <p className="mt-3 text-sm text-stone-700">Belum ada siswa yang memulai sesi ujian ini.</p>
          ) : (
            <table className="mt-4 w-full text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase text-stone-600">
                <tr>
                  <th className="py-2 pr-4">Siswa</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Pindah Tab</th>
                  <th className="py-2">Nilai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {monitoringRows.map((row) => (
                  <tr key={row.id}>
                    <td className="py-3 pr-4 font-medium text-stone-900">{row.student.name}</td>
                    <td className="py-3 pr-4">{row.status}</td>
                    <td className="py-3 pr-4">{row.violationCount}x</td>
                    <td className="py-3 font-semibold">{row.score ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </div>
  );
}

export default function CbtPage() {
  return (
    <LmsShell title="Ujian CBT">
      {(user) => <CbtContent user={user} />}
    </LmsShell>
  );
}
