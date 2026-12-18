import { Injectable, NotFoundException } from '@nestjs/common';
import { ApprovalStatus, AttendanceStatus, AuthUserDto, RoleName } from '@sekolah-xyz/types';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBehaviorLogDto, DetectTruancyDto } from './dto/bk.dto';

export function findTruantStudentIds(
  dailyPresentStudentIds: string[],
  subjectAttendedIds: string[],
  approvedLeaveStudentIds: string[],
): string[] {
  const subjectSet = new Set(subjectAttendedIds);
  const leaveSet = new Set(approvedLeaveStudentIds);
  return dailyPresentStudentIds.filter(
    (id) => !subjectSet.has(id) && !leaveSet.has(id),
  );
}

@Injectable()
export class BkService {
  constructor(private readonly prisma: PrismaService) {}

  async listBehaviorLogs(user: AuthUserDto) {
    const isStaff = user.roles.some((r) =>
      [RoleName.GURU_BK, RoleName.WALI_KELAS, RoleName.KEPALA_SEKOLAH, RoleName.SUPER_ADMIN].includes(
        r.roleName,
      ),
    );
    const studentIds = isStaff ? undefined : await this.resolveAccessibleStudentIds(user);

    return this.prisma.behaviorLog.findMany({
      where: studentIds ? { studentId: { in: studentIds } } : undefined,
      include: {
        student: { select: { id: true, name: true, nisnNip: true } },
        recordedBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  createBehaviorLog(recordedById: string, dto: CreateBehaviorLogDto) {
    return this.prisma.behaviorLog.create({
      data: {
        studentId: dto.studentId,
        recordedById,
        type: dto.type,
        points: dto.points,
        description: dto.description,
      },
      include: {
        student: { select: { id: true, name: true } },
      },
    });
  }

  async listTruancyAlerts(user: AuthUserDto) {
    const isStaff = user.roles.some((r) =>
      [RoleName.GURU_BK, RoleName.WALI_KELAS, RoleName.KEPALA_SEKOLAH, RoleName.SUPER_ADMIN].includes(
        r.roleName,
      ),
    );
    const studentIds = isStaff ? undefined : await this.resolveAccessibleStudentIds(user);

    return this.prisma.truancyAlert.findMany({
      where: studentIds ? { studentId: { in: studentIds } } : undefined,
      include: {
        student: { select: { id: true, name: true, nisnNip: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async detectTruancy(actorId: string, dto: DetectTruancyDto) {
    const schedule = await this.prisma.schedule.findUnique({
      where: { id: dto.scheduleId },
      include: { subject: { select: { name: true } }, class: { select: { name: true } } },
    });
    if (!schedule) {
      throw new NotFoundException('Jadwal tidak ditemukan');
    }

    const baseDate = dto.date ? new Date(dto.date) : new Date();
    const dateOnly = new Date(
      Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), baseDate.getUTCDate()),
    );

    const [enrollments, dailyPresent, subjectPresent, approvedLeaves] = await Promise.all([
      this.prisma.enrollment.findMany({
        where: { classId: schedule.classId },
        select: { studentId: true },
      }),
      this.prisma.attendance.findMany({
        where: {
          scheduleId: null,
          date: dateOnly,
          status: { in: [AttendanceStatus.HADIR, AttendanceStatus.TERLAMBAT] },
        },
        select: { studentId: true },
      }),
      this.prisma.attendance.findMany({
        where: { scheduleId: schedule.id, date: dateOnly },
        select: { studentId: true },
      }),
      this.prisma.leaveRequest.findMany({
        where: { date: dateOnly, statusApproval: ApprovalStatus.APPROVED },
        select: { studentId: true },
      }),
    ]);

    const classStudentSet = new Set(enrollments.map((e) => e.studentId));
    const dailyInClass = dailyPresent
      .map((d) => d.studentId)
      .filter((id) => classStudentSet.has(id));

    const truantIds = findTruantStudentIds(
      dailyInClass,
      subjectPresent.map((s) => s.studentId),
      approvedLeaves.map((l) => l.studentId),
    );

    const alertsCreated: Array<{ studentId: string }> = [];

    await this.prisma.$transaction(async (tx) => {
      for (const studentId of truantIds) {
        const existingAlert = await tx.truancyAlert.findUnique({
          where: {
            studentId_scheduleId_date: {
              studentId,
              scheduleId: schedule.id,
              date: dateOnly,
            },
          },
        });
        if (existingAlert) continue;

        await tx.attendance.create({
          data: {
            studentId,
            scheduleId: schedule.id,
            date: dateOnly,
            status: AttendanceStatus.BOLOS,
            notes: `Deteksi bolos otomatis pada ${schedule.subject.name}`,
            recordedById: actorId,
          },
        });

        await tx.truancyAlert.create({
          data: {
            studentId,
            scheduleId: schedule.id,
            date: dateOnly,
            notifiedRoles: ['WALI_KELAS', 'GURU_BK', 'ORANG_TUA'],
          },
        });

        await tx.behaviorLog.create({
          data: {
            studentId,
            recordedById: actorId,
            type: 'VIOLATION',
            points: 15,
            description: `Indikasi bolos mapel ${schedule.subject.name} (${schedule.class.name})`,
          },
        });

        alertsCreated.push({ studentId });
      }
    });

    return {
      scheduleId: schedule.id,
      date: dateOnly.toISOString().slice(0, 10),
      detectedCount: alertsCreated.length,
      truantStudentIds: alertsCreated.map((a) => a.studentId),
    };
  }

  private async resolveAccessibleStudentIds(user: AuthUserDto): Promise<string[]> {
    const isParent = user.roles.some((r) => r.roleName === RoleName.ORANG_TUA);
    if (!isParent) return [user.id];

    const links = await this.prisma.parentStudentLink.findMany({
      where: { parentId: user.id },
      select: { studentId: true },
    });
    return links.map((l) => l.studentId);
  }
}
