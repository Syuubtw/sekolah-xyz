import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RoleName } from '@sekolah-xyz/types';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateAcademicYearDto,
  CreateAssignmentDto,
  CreateClassDto,
  CreateMaterialDto,
  CreateScheduleDto,
  CreateSubjectDto,
  SubmitAssignmentDto,
} from './dto/academic.dto';

export function hasTimeOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string,
): boolean {
  return startA < endB && endA > startB;
}

@Injectable()
export class AcademicService {
  constructor(private readonly prisma: PrismaService) {}

  listAcademicYears() {
    return this.prisma.academicYear.findMany({
      orderBy: [{ isActive: 'desc' }, { year: 'desc' }],
    });
  }

  createAcademicYear(dto: CreateAcademicYearDto) {
    return this.prisma.academicYear.create({
      data: {
        year: dto.year,
        semester: dto.semester,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
      },
    });
  }

  listSubjects() {
    return this.prisma.subject.findMany({
      orderBy: [{ gradeLevel: 'asc' }, { name: 'asc' }],
    });
  }

  createSubject(dto: CreateSubjectDto) {
    return this.prisma.subject.create({ data: dto });
  }

  listClasses() {
    return this.prisma.class.findMany({
      include: {
        academicYear: { select: { id: true, year: true, semester: true, isActive: true } },
        homeroomTeacher: { select: { id: true, name: true } },
        _count: { select: { enrollments: true } },
      },
      orderBy: [{ gradeLevel: 'asc' }, { name: 'asc' }],
    });
  }

  createClass(dto: CreateClassDto) {
    return this.prisma.class.create({
      data: {
        academicYearId: dto.academicYearId,
        name: dto.name,
        gradeLevel: dto.gradeLevel,
        homeroomTeacherId: dto.homeroomTeacherId ?? null,
      },
    });
  }

  listTeachers() {
    return this.prisma.user.findMany({
      where: {
        roles: {
          some: {
            roleName: { in: [RoleName.GURU_MAPEL, RoleName.WALI_KELAS] },
          },
        },
      },
      select: { id: true, name: true, nisnNip: true },
      orderBy: { name: 'asc' },
    });
  }

  listClassSchedules(classId: string) {
    return this.prisma.schedule.findMany({
      where: { classId },
      include: {
        subject: { select: { id: true, code: true, name: true } },
        teacher: { select: { id: true, name: true } },
      },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }

  async createSchedule(dto: CreateScheduleDto) {
    if (dto.startTime >= dto.endTime) {
      throw new BadRequestException('Jam selesai harus lebih besar dari jam mulai');
    }

    const candidates = await this.prisma.schedule.findMany({
      where: {
        dayOfWeek: dto.dayOfWeek,
        OR: [{ classId: dto.classId }, { teacherId: dto.teacherId }, { room: dto.room }],
      },
      include: {
        class: { select: { name: true } },
        teacher: { select: { name: true } },
      },
    });

    for (const existing of candidates) {
      if (!hasTimeOverlap(dto.startTime, dto.endTime, existing.startTime, existing.endTime)) {
        continue;
      }
      if (existing.classId === dto.classId) {
        throw new ConflictException(
          `Bentrok jadwal kelas ${existing.class.name} pada ${existing.startTime}-${existing.endTime}`,
        );
      }
      if (existing.teacherId === dto.teacherId) {
        throw new ConflictException(
          `Bentrok jadwal guru ${existing.teacher.name} pada ${existing.startTime}-${existing.endTime}`,
        );
      }
      if (existing.room.toLowerCase() === dto.room.toLowerCase()) {
        throw new ConflictException(
          `Bentrok ruangan ${existing.room} pada ${existing.startTime}-${existing.endTime}`,
        );
      }
    }

    return this.prisma.schedule.create({
      data: dto,
      include: {
        subject: { select: { id: true, code: true, name: true } },
        teacher: { select: { id: true, name: true } },
      },
    });
  }

  listMaterials(classId?: string, subjectId?: string) {
    return this.prisma.learningMaterial.findMany({
      where: {
        ...(classId ? { classId } : {}),
        ...(subjectId ? { subjectId } : {}),
      },
      include: {
        subject: { select: { id: true, name: true } },
        class: { select: { id: true, name: true } },
        teacher: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  createMaterial(teacherId: string, dto: CreateMaterialDto) {
    return this.prisma.learningMaterial.create({
      data: {
        ...dto,
        teacherId,
      },
      include: {
        subject: { select: { id: true, name: true } },
        class: { select: { id: true, name: true } },
        teacher: { select: { id: true, name: true } },
      },
    });
  }

  listAssignments(classId?: string, studentId?: string) {
    return this.prisma.assignment.findMany({
      where: classId ? { classId } : undefined,
      include: {
        subject: { select: { id: true, name: true } },
        class: { select: { id: true, name: true } },
        teacher: { select: { id: true, name: true } },
        submissions: studentId ? { where: { studentId } } : false,
        _count: { select: { submissions: true } },
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  createAssignment(teacherId: string, dto: CreateAssignmentDto) {
    return this.prisma.assignment.create({
      data: {
        classId: dto.classId,
        subjectId: dto.subjectId,
        teacherId,
        title: dto.title,
        description: dto.description ?? null,
        dueDate: new Date(dto.dueDate),
      },
    });
  }

  async submitAssignment(assignmentId: string, studentId: string, dto: SubmitAssignmentDto) {
    const assignment = await this.prisma.assignment.findUnique({ where: { id: assignmentId } });
    if (!assignment) {
      throw new NotFoundException('Tugas tidak ditemukan');
    }

    return this.prisma.submission.upsert({
      where: {
        assignmentId_studentId: { assignmentId, studentId },
      },
      update: {
        fileUrl: dto.fileUrl,
        notes: dto.notes ?? null,
        submittedAt: new Date(),
      },
      create: {
        assignmentId,
        studentId,
        fileUrl: dto.fileUrl,
        notes: dto.notes ?? null,
      },
    });
  }
}
