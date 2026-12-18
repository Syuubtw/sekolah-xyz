import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { AuthUserDto, RoleName, ScopeType, UserStatus } from '@sekolah-xyz/types';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(
    email: string,
    password: string,
    ipAddress?: string,
  ): Promise<{ token: string; user: AuthUserDto }> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: { roles: true },
    });

    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Akun Anda tidak aktif');
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const token = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
    });

    await this.prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'AUTH_LOGIN',
        tableName: 'users',
        recordId: user.id,
        ipAddress: ipAddress ?? null,
      },
    });

    const authUser: AuthUserDto = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      nisnNip: user.nisnNip,
      status: user.status as UserStatus,
      roles: user.roles.map((r) => ({
        id: r.id,
        roleName: r.roleName as RoleName,
        scopeType: r.scopeType as ScopeType,
        scopeId: r.scopeId,
      })),
    };

    return { token, user: authUser };
  }
}
