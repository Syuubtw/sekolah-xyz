import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AuthUserDto, RoleName } from '@sekolah-xyz/types';
import { PrismaService } from '../../prisma/prisma.service';
import { SetGradingWeightDto, UpsertGradeDto } from './dto/grading.dto';

export function computeWeightedFinalScore(
  scores: { taskScore: number; examScore: number; attendanceScore: number },
  weights: { taskWeight: number; examWeight: number; attendanceWeight: number },
): { finalScore: number; gradeLetter: string } {
  const finalScore =
    Math.round(
      ((scores.taskScore * weights.taskWeight +
        scores.examScore * weights.examWeight +
        scores.attendanceScore * weights.attendanceWeight) /
        100) *
        100,
    ) / 100;

  const gradeLetter =
    finalScore >= 85 ? 'A' : finalScore >= 75 ? 'B' : finalScore >= 60 ? 'C' : 'D';

  return { finalScore, gradeLetter };
}

@Injectable()
export class GradingService {
  constructor(private readonly prisma: PrismaService) {}

  async setWeight(dto: SetGradingWeightDto) {
    if (dto.taskWeight + dto.examWeight + dto.attendanceWeight !== 100) {
      throw new BadRequestException('Total bobot tugas + ujian + presensi harus tepat 100%');
    }

    return this.prisma.gradingWeight.upsert({
      where: {
        subjectId_academicYearId: {
          subjectId: dto.subjectId,
          academicYearId: dto.academicYearId,
        },
      },
      update: {
        taskWeight: dto.taskWeight,
        examWeight: dto.examWeight,
        attendanceWeight: dto.attendanceWeight,
      },
      create: dto,
    });
  }

  async upsertGrade(dto: UpsertGradeDto) {
    const weight = await this.prisma.gradingWeight.findUnique({
      where: {
        subjectId_academicYearId: {
          subjectId: dto.subjectId,
          academicYearId: dto.academicYearId,
        },
      },
    });

    const weights = weight ?? { taskWeight: 30, examWeight: 50, attendanceWeight: 20 };
    const { finalScore, gradeLetter } = computeWeightedFinalScore(dto, weights);

    return this.prisma.grade.upsert({
      where: {
        studentId_subjectId_academicYearId: {
          studentId: dto.studentId,
          subjectId: dto.subjectId,
          academicYearId: dto.academicYearId,
        },
      },
      update: {
        taskScore: dto.taskScore,
        examScore: dto.examScore,
        attendanceScore: dto.attendanceScore,
        finalScore,
        gradeLetter,
      },
      create: {
        studentId: dto.studentId,
        subjectId: dto.subjectId,
        academicYearId: dto.academicYearId,
        taskScore: dto.taskScore,
        examScore: dto.examScore,
        attendanceScore: dto.attendanceScore,
        finalScore,
        gradeLetter,
      },
      include: {
        student: { select: { id: true, name: true } },
        subject: { select: { id: true, name: true } },
      },
    });
  }

  async listStudentsForGrading() {
    return this.prisma.user.findMany({
      where: { roles: { some: { roleName: RoleName.MURID } } },
      select: { id: true, name: true, nisnNip: true },
      orderBy: { name: 'asc' },
    });
  }

  async getReportCard(user: AuthUserDto, requestedStudentId?: string) {
    let targetStudentId = requestedStudentId ?? user.id;

    const isParent = user.roles.some((r) => r.roleName === RoleName.ORANG_TUA);
    if (isParent && !requestedStudentId) {
      const link = await this.prisma.parentStudentLink.findFirst({
        where: { parentId: user.id },
      });
      if (link) targetStudentId = link.studentId;
    }

    const activeYear = await this.prisma.academicYear.findFirst({
      where: { isActive: true },
    });
    if (!activeYear) throw new NotFoundException('Tahun ajaran aktif tidak ditemukan');

    const [student, enrollment, grades, attendances] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: targetStudentId },
        select: { id: true, name: true, nisnNip: true, email: true },
      }),
      this.prisma.enrollment.findUnique({
        where: {
          studentId_academicYearId: {
            studentId: targetStudentId,
            academicYearId: activeYear.id,
          },
        },
        include: { class: { select: { name: true, homeroomTeacher: { select: { name: true } } } } },
      }),
      this.prisma.grade.findMany({
        where: { studentId: targetStudentId, academicYearId: activeYear.id },
        include: { subject: { select: { code: true, name: true } } },
        orderBy: { subject: { name: 'asc' } },
      }),
      this.prisma.attendance.groupBy({
        by: ['status'],
        where: { studentId: targetStudentId },
        _count: { status: true },
      }),
    ]);

    if (!student) throw new NotFoundException('Siswa tidak ditemukan');

    return {
      academicYear: `${activeYear.year} (${activeYear.semester})`,
      student,
      className: enrollment?.class.name ?? '-',
      homeroomTeacher: enrollment?.class.homeroomTeacher?.name ?? '-',
      grades,
      attendanceSummary: attendances.map((a) => ({
        status: a.status,
        count: a._count.status,
      })),
    };
  }
}
