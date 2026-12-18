'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { RoleName, type AuthUserDto } from '@sekolah-xyz/types';
import { Button } from '@sekolah-xyz/ui';
import { LmsShell } from '../../components/lms-shell';
import { apiFetch, type AcademicYearItem, type SubjectItem } from '../../lib/api';

interface ReportCardData {
  academicYear: string;
  student: { id: string; name: string; nisnNip: string | null; email: string };
  className: string;
  homeroomTeacher: string;
  grades: Array<{
    id: string;
    taskScore: string;
    examScore: string;
    attendanceScore: string;
    finalScore: string;
    gradeLetter: string;
    subject: { code: string; name: string };
  }>;
  attendanceSummary: Array<{ status: string; count: number }>;
}

interface StudentOption {
  id: string;
  name: string;
  nisnNip: string | null;
}

function RaporContent({ user }: { user: AuthUserDto }) {
  const isTeacher = user.roles.some((r) =>
    [RoleName.GURU_MAPEL, RoleName.WALI_KELAS, RoleName.SUPER_ADMIN].includes(r.roleName),
  );

  const [report, setReport] = useState<ReportCardData | null>(null);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [years, setYears] = useState<AcademicYearItem[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [academicYearId, setAcademicYearId] = useState('');
  const [taskScore, setTaskScore] = useState(85);
  const [examScore, setExamScore] = useState(88);
  const [attendanceScore, setAttendanceScore] = useState(95);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadReport = useCallback(async (studentId?: string) => {
    const query = studentId ? `?studentId=${studentId}` : '';
    const data = await apiFetch<ReportCardData>(`/grading/report-card${query}`);
    setReport(data);
  }, []);

  useEffect(() => {
    if (isTeacher) {
      Promise.all([
        apiFetch<StudentOption[]>('/grading/students'),
        apiFetch<SubjectItem[]>('/academic/subjects'),
        apiFetch<AcademicYearItem[]>('/academic/years'),
      ]).then(([stu, sub, yr]) => {
        setStudents(stu);
        setSubjects(sub);
        setYears(yr);
        if (stu[0]) {
          setSelectedStudentId(stu[0].id);
          void loadReport(stu[0].id);
        }
        if (sub[0]) setSubjectId(sub[0].id);
        if (yr[0]) setAcademicYearId(yr[0].id);
      });
    } else {
      void loadReport();
    }
  }, [isTeacher, loadReport]);

  async function onSaveGrade(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    await apiFetch('/grading/grades', {
      method: 'POST',
      body: JSON.stringify({
        studentId: selectedStudentId,
        subjectId,
        academicYearId,
        taskScore: Number(taskScore),
        examScore: Number(examScore),
        attendanceScore: Number(attendanceScore),
      }),
    });
    setFeedback('Nilai berhasil dihitung berdasarkan bobot (30% Tugas, 50% Ujian, 20% Presensi) dan disimpan.');
    await loadReport(selectedStudentId);
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div role="status" className="rounded-md border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      {isTeacher && (
        <form onSubmit={onSaveGrade} className="space-y-4 rounded-lg border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-stone-900">Input &amp; Kalkulasi Nilai Siswa</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <select
              aria-label="Pilih Siswa"
              value={selectedStudentId}
              onChange={(e) => {
                setSelectedStudentId(e.target.value);
                void loadReport(e.target.value);
              }}
              className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select
              aria-label="Mata Pelajaran"
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <input type="number" min={0} max={100} value={taskScore} onChange={(e) => setTaskScore(Number(e.target.value))} aria-label="Nilai Tugas" placeholder="Tugas" className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm" />
            <input type="number" min={0} max={100} value={examScore} onChange={(e) => setExamScore(Number(e.target.value))} aria-label="Nilai Ujian" placeholder="Ujian" className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm" />
            <input type="number" min={0} max={100} value={attendanceScore} onChange={(e) => setAttendanceScore(Number(e.target.value))} aria-label="Nilai Presensi" placeholder="Presensi" className="min-h-[44px] rounded-md border border-stone-300 px-3 py-2 text-sm" />
          </div>
          <Button type="submit">Hitung &amp; Simpan Nilai</Button>
        </form>
      )}

      {report && (
        <section className="rounded-lg border border-stone-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
            <div>
              <h2 className="text-xl font-bold text-stone-900">Rapor Hasil Belajar</h2>
              <p className="text-sm text-stone-700">
                {report.student.name} ({report.student.nisnNip ?? '-'}) · Kelas {report.className} ·{' '}
                {report.academicYear}
              </p>
              <p className="text-xs text-stone-600">Wali Kelas: {report.homeroomTeacher}</p>
            </div>
            <Button variant="outline" onClick={() => window.print()}>
              Cetak / Simpan Rapor PDF
            </Button>
          </div>

          {report.grades.length === 0 ? (
            <p className="mt-4 text-sm text-stone-700">Belum ada nilai yang diinput untuk semester ini.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 text-xs uppercase text-stone-600">
                  <tr>
                    <th className="py-2 pr-4">Mata Pelajaran</th>
                    <th className="py-2 pr-4">Tugas</th>
                    <th className="py-2 pr-4">Ujian</th>
                    <th className="py-2 pr-4">Presensi</th>
                    <th className="py-2 pr-4">Nilai Akhir</th>
                    <th className="py-2">Predikat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {report.grades.map((g) => (
                    <tr key={g.id}>
                      <td className="py-3 pr-4 font-medium text-stone-900">
                        {g.subject.name} ({g.subject.code})
                      </td>
                      <td className="py-3 pr-4">{g.taskScore}</td>
                      <td className="py-3 pr-4">{g.examScore}</td>
                      <td className="py-3 pr-4">{g.attendanceScore}</td>
                      <td className="py-3 pr-4 font-bold text-emerald-900">{g.finalScore}</td>
                      <td className="py-3 font-bold">{g.gradeLetter}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function RaporPage() {
  return (
    <LmsShell title="Nilai & Rapor">
      {(user) => <RaporContent user={user} />}
    </LmsShell>
  );
}
