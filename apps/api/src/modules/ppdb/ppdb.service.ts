import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { RoleName, ScopeType } from '@sekolah-xyz/types';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePpdbDto, UpdatePpdbStatusDto } from './dto/ppdb.dto';

@Injectable()
export class PpdbService {
  constructor(private readonly prisma: PrismaService) {}

  async submitRegistration(dto: CreatePpdbDto) {
    const existing = await this.prisma.ppdbRegistration.findUnique({
      where: { nisn: dto.nisn },
    });
    if (existing) {
      throw new BadRequestException('NISN ini sudah terdaftar pada PPDB');
    }
    return this.prisma.ppdbRegistration.create({ data: dto });
  }

  listRegistrations() {
    return this.prisma.ppdbRegistration.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, actorId: string, dto: UpdatePpdbStatusDto) {
    return this.prisma.$transaction(async (tx) => {
      const reg = await tx.ppdbRegistration.findUnique({ where: { id } });
      if (!reg) throw new NotFoundException('Pendaftar PPDB tidak ditemukan');

      let convertedUserId = reg.convertedUserId;

      if (dto.status === 'ACCEPTED' && !convertedUserId) {
        const existingUser = await tx.user.findUnique({ where: { email: reg.email } });
        if (existingUser) {
          convertedUserId = existingUser.id;
        } else {
          const passwordHash = await bcrypt.hash('Password123!', 10);
          const createdUser = await tx.user.create({
            data: {
              name: reg.fullName,
              email: reg.email,
              phone: reg.phone,
              nisnNip: reg.nisn,
              passwordHash,
              roles: {
                create: {
                  roleName: RoleName.MURID,
                  scopeType: ScopeType.GLOBAL,
                },
              },
            },
          });
          convertedUserId = createdUser.id;
        }

        await tx.auditLog.create({
          data: {
            userId: actorId,
            action: 'PPDB_CONVERT_TO_STUDENT',
            tableName: 'ppdb_registrations',
            recordId: reg.id,
            metadata: { convertedUserId, nisn: reg.nisn },
          },
        });
      }

      return tx.ppdbRegistration.update({
        where: { id },
        data: {
          status: dto.status,
          convertedUserId,
        },
      });
    });
  }
}
