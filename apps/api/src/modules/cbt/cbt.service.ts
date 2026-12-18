import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ApprovalStatus, AuthUserDto, RoleName } from '@sekolah-xyz/types';
import { PrismaService } from '../../prisma/prisma.service';
import { CachedQuestion, CbtQueueCacheService } from './cbt.cache';
import {
  ApproveCbtExamDto,
  CreateCbtExamDto,
  CreateCbtQuestionDto,
  LogCbtViolationDto,
  SaveCbtAnswerDto,
} from './dto/cbt.dto';

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function calculateExamScore(
  questions: Array<{ id: string; points: number; options: Array<{ id: string; isCorrect: boolean }> }>,
  answers: Array<{ questionId: string; selectedOptionId: string | null }>,
): number {
  const answerMap = new Map(answers.map((a) => [a.questionId, a.selectedOptionId]));
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
  if (totalPoints === 0) return 0;

  let earned = 0;
  for (const q of questions) {
    const chosenId = answerMap.get(q.id);
    const correctOption = q.options.find((o) => o.isCorrect);
    if (chosenId && correctOption && chosenId === correctOption.id) {
      earned += q.points;
    }
  }

  return Math.round((earned / totalPoints) * 10000) / 100;
}

@Injectable()
export class CbtService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CbtQueueCacheService,
  ) {}

  onModuleInit(): void {
    this.cache.registerGradingHandler((sessionId) => this.processGradingJob(sessionId));
  }

  async listExams(user: AuthUserDto) {
    const isStudent = user.roles.some((r) => r.roleName === RoleName.MURID);
    return this.prisma.cbtExam.findMany({
      where: isStudent ? { statusApproval: ApprovalStatus.APPROVED } : undefined,
      include: {
        subject: { select: { id: true, name: true, code: true } },
        teacher: { select: { id: true, name: true } },
        _count: { select: { questions: true, sessions: true } },
        sessions: isStudent
          ? {
              where: { studentId: user.id },
              select: { id: true, status: true, score: true, submittedAt: true, serverEndTime: true },
            }
          : false,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  createExam(teacherId: string, dto: CreateCbtExamDto) {
    return this.prisma.cbtExam.create({
      data: {
        subjectId: dto.subjectId,
        teacherId,
        academicYearId: dto.academicYearId,
        title: dto.title,
        examType: dto.examType,
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
        durationMinutes: dto.durationMinutes,
        statusApproval: ApprovalStatus.PENDING,
      },
      include: {
        subject: { select: { id: true, name: true } },
      },
    });
  }

  async addQuestion(examId: string, dto: CreateCbtQuestionDto) {
    const exam = await this.prisma.cbtExam.findUnique({ where: { id: examId } });
    if (!exam) throw new NotFoundException('Paket ujian tidak ditemukan');

    const correctCount = dto.options.filter((o) => o.isCorrect).length;
    if (correctCount !== 1) {
      throw new BadRequestException('Setiap soal harus memiliki tepat 1 pilihan jawaban benar');
    }

    const existingCount = await this.prisma.cbtQuestion.count({ where: { examId } });

    return this.prisma.cbtQuestion.create({
      data: {
        examId,
        prompt: dto.prompt,
        points: dto.points,
        orderIndex: existingCount + 1,
        options: {
          create: dto.options,
        },
      },
      include: { options: true },
    });
  }

  async approveExam(examId: string, dto: ApproveCbtExamDto) {
    const exam = await this.prisma.cbtExam.findUnique({
      where: { id: examId },
      include: {
        questions: {
          include: { options: true },
          orderBy: { orderIndex: 'asc' },
        },
      },
    });
    if (!exam) throw new NotFoundException('Paket ujian tidak ditemukan');
    if (dto.statusApproval === ApprovalStatus.APPROVED && exam.questions.length === 0) {
      throw new BadRequestException('Paket ujian harus memiliki minimal 1 soal sebelum disetujui');
    }

    const updated = await this.prisma.cbtExam.update({
      where: { id: examId },
      data: { statusApproval: dto.statusApproval },
    });

    if (dto.statusApproval === ApprovalStatus.APPROVED) {
      await this.cacheExamQuestions(examId, exam.questions);
    }

    return updated;
  }

  async startExam(examId: string, studentId: string) {
    const exam = await this.prisma.cbtExam.findUnique({ where: { id: examId } });
    if (!exam) throw new NotFoundException('Ujian tidak ditemukan');
    if (exam.statusApproval !== ApprovalStatus.APPROVED) {
      throw new ForbiddenException('Ujian belum disetujui Kepala Sekolah');
    }

    const now = new Date();
    if (now < exam.startTime || now > exam.endTime) {
      throw new BadRequestException('Ujian berada di luar jendela waktu pelaksanaan');
    }

    const cachedQuestions = await this.getExamQuestions(examId);

    let session = await this.prisma.cbtSession.findUnique({
      where: { examId_studentId: { examId, studentId } },
      include: { answers: true },
    });

    if (!session) {
      const shuffledQuestions = shuffleArray(cachedQuestions.map((q) => q.id));
      const optionOrder: Record<string, string[]> = {};
      for (const q of cachedQuestions) {
        optionOrder[q.id] = shuffleArray(q.options.map((o) => o.id));
      }

      const maxEnd = new Date(now.getTime() + exam.durationMinutes * 60_000);
      const serverEndTime = maxEnd < exam.endTime ? maxEnd : exam.endTime;

      session = await this.prisma.cbtSession.create({
        data: {
          examId,
          studentId,
          serverEndTime,
          questionOrder: shuffledQuestions,
          optionOrder,
        },
        include: { answers: true },
      });
    }

    const qMap = new Map(cachedQuestions.map((q) => [q.id, q]));
    const qOrder = session.questionOrder as string[];
    const optOrder = session.optionOrder as Record<string, string[]>;

    const orderedQuestions = qOrder
      .map((qId) => qMap.get(qId))
      .filter((q): q is CachedQuestion => Boolean(q))
      .map((q) => {
        const optIds = optOrder[q.id] ?? q.options.map((o) => o.id);
        const optMap = new Map(q.options.map((o) => [o.id, o]));
        return {
          id: q.id,
          prompt: q.prompt,
          points: q.points,
          options: optIds
            .map((id) => optMap.get(id))
            .filter((o): o is NonNullable<typeof o> => Boolean(o))
            .map((o) => ({ id: o.id, label: o.label })),
        };
      });

    return {
      sessionId: session.id,
      examTitle: exam.title,
      status: session.status,
      score: session.score,
      serverEndTime: session.serverEndTime.toISOString(),
      violationCount: session.violationCount,
      questions: orderedQuestions,
      savedAnswers: session.answers.map((a) => ({
        questionId: a.questionId,
        selectedOptionId: a.selectedOptionId,
      })),
    };
  }

  async saveAnswer(examId: string, studentId: string, dto: SaveCbtAnswerDto) {
    const session = await this.prisma.cbtSession.findUnique({
      where: { examId_studentId: { examId, studentId } },
    });
    if (!session) throw new NotFoundException('Sesi ujian belum dimulai');
    if (session.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Sesi ujian sudah diselesaikan');
    }
    if (new Date() > session.serverEndTime) {
      throw new BadRequestException('Waktu ujian telah habis');
    }

    await this.cache.setJson(`cbt:ans:${session.id}:${dto.questionId}`, dto.selectedOptionId, 3600);

    return this.prisma.cbtAnswer.upsert({
      where: {
        sessionId_questionId: { sessionId: session.id, questionId: dto.questionId },
      },
      update: { selectedOptionId: dto.selectedOptionId },
      create: {
        sessionId: session.id,
        questionId: dto.questionId,
        selectedOptionId: dto.selectedOptionId,
      },
    });
  }

  async logViolation(examId: string, studentId: string, dto: LogCbtViolationDto) {
    const session = await this.prisma.cbtSession.findUnique({
      where: { examId_studentId: { examId, studentId } },
    });
    if (!session || session.status !== 'IN_PROGRESS') {
      return null;
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.cbtViolationLog.create({
        data: { sessionId: session.id, eventType: dto.eventType },
      });
      return tx.cbtSession.update({
        where: { id: session.id },
        data: { violationCount: { increment: 1 } },
      });
    });
  }

  async submitExam(examId: string, studentId: string) {
    const session = await this.prisma.cbtSession.findUnique({
      where: { examId_studentId: { examId, studentId } },
    });
    if (!session) throw new NotFoundException('Sesi ujian tidak ditemukan');

    if (session.status === 'SUBMITTED') {
      return session;
    }

    const updated = await this.prisma.cbtSession.update({
      where: { id: session.id },
      data: {
        status: 'GRADING',
        submittedAt: new Date(),
      },
    });

    await this.cache.enqueueGrading(session.id);
    return updated;
  }

  async getMonitoring(examId: string) {
    return this.prisma.cbtSession.findMany({
      where: { examId },
      include: {
        student: { select: { id: true, name: true, nisnNip: true } },
        violations: { orderBy: { createdAt: 'desc' }, take: 5 },
      },
      orderBy: { startedAt: 'desc' },
    });
  }

  async processGradingJob(sessionId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const session = await tx.cbtSession.findUnique({
        where: { id: sessionId },
        include: {
          exam: {
            include: {
              questions: { include: { options: true } },
            },
          },
          answers: true,
        },
      });
      if (!session || session.status === 'SUBMITTED') return;

      const score = calculateExamScore(session.exam.questions, session.answers);

      await tx.cbtSession.update({
        where: { id: sessionId },
        data: {
          status: 'SUBMITTED',
          score,
        },
      });

      await tx.grade.upsert({
        where: {
          studentId_subjectId_academicYearId: {
            studentId: session.studentId,
            subjectId: session.exam.subjectId,
            academicYearId: session.exam.academicYearId,
          },
        },
        update: {
          examId: session.examId,
          examScore: score,
        },
        create: {
          studentId: session.studentId,
          subjectId: session.exam.subjectId,
          examId: session.examId,
          academicYearId: session.exam.academicYearId,
          examScore: score,
          finalScore: score,
          gradeLetter: score >= 85 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : 'D',
        },
      });
    });
  }

  private async cacheExamQuestions(examId: string, questions: CachedQuestion[]): Promise<void> {
    await this.cache.setJson(`cbt:exam:${examId}:questions`, questions, 14_400);
  }

  private async getExamQuestions(examId: string): Promise<CachedQuestion[]> {
    const cached = await this.cache.getJson<CachedQuestion[]>(`cbt:exam:${examId}:questions`);
    if (cached && cached.length > 0) {
      return cached;
    }

    const questions = await this.prisma.cbtQuestion.findMany({
      where: { examId },
      include: { options: true },
      orderBy: { orderIndex: 'asc' },
    });
    await this.cacheExamQuestions(examId, questions);
    return questions;
  }
}
