import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApprovalStatus,
  AttendanceStatus,
  AuthUserDto,
  RoleName,
  ScopeType,
} from '@sekolah-xyz/types';
import { PrismaService } from '../../prisma/prisma.service';
import {
  ApproveLeaveRequestDto,
  CreateLeaveRequestDto,
} from './dto/attendance.dto';

interface QrPayload {
  scheduleId: string;
  exp: number;
}

@Injectable()
export class AttendanceService {
  private readonly qrSecret: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.qrSecret =
      this.configService.get<string>('JWT_SECRET') ?? 'dev-sekolah-xyz-qr-secret';
  }

  async listAttendances(studentId?: string, scheduleId?: string) {
    return this.prisma.attendance.findMany({
      where: {
        ...(studentId ? { studentId } : {}),
        ...(scheduleId ? { scheduleId } : {}),
      },
      include: {
        student: { select: { id: true, name: true, nisnNip: true } },
        schedule: {
          select: {
            id: true,
            dayOfWeek: true,
            startTime: true,
            endTime: true,
            subject: { select: { name: true } },
            class: { select: { name: true } },
          },
        },
      },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      take: 50,
    });
  }

  async createQrSession(scheduleId: string) {
    const schedule = await this.prisma.schedule.findUnique({
      where: { id: scheduleId },
      include: { subject: { select: { name: true } }, class: { select: { name: true } } },
    });
    if (!schedule) {
      throw new NotFoundException('Jadwal pelajaran tidak ditemukan');
    }

    const exp = Date.now() + 30_000;
    const payloadStr = Buffer.from(JSON.stringify({ scheduleId, exp })).toString('base64url');
    const sig = this.sign(payloadStr);
    const token = `${payloadStr}.${sig}`;

    return {
      token,
      expiresAt: new Date(exp).toISOString(),
      schedule,
    };
  }

  async scanQr(studentId: string, token: string) {
    const payload = this.verifyQrToken(token);
    const today = new Date();
    const dateOnly = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));

    const existing = await this.prisma.attendance.findFirst({
      where: {
        studentId,
        scheduleId: payload.scheduleId,
        date: dateOnly,
      },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.attendance.create({
      data: {
        studentId,
        scheduleId: payload.scheduleId,
        date: dateOnly,
        status: AttendanceStatus.HADIR,
        notes: 'Presensi QR dinamis',
        recordedById: studentId,
      },
    });
  }

  listLeaveRequests(studentId?: string) {
    return this.prisma.leaveRequest.findMany({
      where: studentId ? { studentId } : undefined,
      include: {
        student: { select: { id: true, name: true, nisnNip: true } },
        approvedBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  createLeaveRequest(studentId: string, dto: CreateLeaveRequestDto) {
    return this.prisma.leaveRequest.create({
      data: {
        studentId,
        date: new Date(dto.date),
        statusType: dto.statusType,
        reason: dto.reason,
        attachmentUrl: dto.attachmentUrl ?? null,
      },
    });
  }

  async approveLeaveRequest(
    id: string,
    approver: AuthUserDto,
    dto: ApproveLeaveRequestDto,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const leave = await tx.leaveRequest.findUnique({ where: { id } });
      if (!leave) {
        throw new NotFoundException('Pengajuan izin tidak ditemukan');
      }
      if (leave.statusApproval !== ApprovalStatus.PENDING) {
        throw new BadRequestException('Pengajuan izin sudah diproses sebelumnya');
      }

      const isSuperAdmin = approver.roles.some(
        (r) => r.roleName === RoleName.SUPER_ADMIN && r.scopeType === ScopeType.GLOBAL,
      );
      if (!isSuperAdmin) {
        const hasGlobalWali = approver.roles.some(
          (r) => r.roleName === RoleName.WALI_KELAS && r.scopeType === ScopeType.GLOBAL,
        );
        if (!hasGlobalWali) {
          const allowedClassIds = approver.roles
            .filter(
              (r) =>
                r.roleName === RoleName.WALI_KELAS &&
                r.scopeType === ScopeType.CLASS &&
                r.scopeId,
            )
            .map((r) => r.scopeId as string);

          const enrollment = await tx.enrollment.findFirst({
            where: {
              studentId: leave.studentId,
              classId: { in: allowedClassIds },
            },
          });
          if (!enrollment) {
            throw new ForbiddenException(
              'Anda tidak berwenang menyetujui izin siswa di luar kelas perwalian Anda',
            );
          }
        }
      }

      const updated = await tx.leaveRequest.update({
        where: { id },
        data: {
          statusApproval: dto.statusApproval,
          approvedById: approver.id,
        },
      });

      if (dto.statusApproval === ApprovalStatus.APPROVED) {
        await tx.attendance.create({
          data: {
            studentId: leave.studentId,
            date: leave.date,
            status: leave.statusType,
            notes: `Disetujui: ${leave.reason}`,
            recordedById: approver.id,
          },
        });
      }

      return updated;
    });
  }

  verifyQrToken(token: string): QrPayload {
    const parts = token.split('.');
    if (parts.length !== 2) {
      throw new UnauthorizedException('Format token QR tidak valid');
    }
    const [payloadStr, sig] = parts;
    const expectedSig = this.sign(payloadStr);

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
      throw new UnauthorizedException('Signature token QR tidak valid');
    }

    const payload = JSON.parse(Buffer.from(payloadStr, 'base64url').toString('utf8')) as QrPayload;
    if (Date.now() > payload.exp) {
      throw new UnauthorizedException('Token QR sudah kedaluwarsa (lebih dari 30 detik)');
    }

    return payload;
  }

  private sign(data: string): string {
    return createHmac('sha256', this.qrSecret).update(data).digest('base64url');
  }
}
