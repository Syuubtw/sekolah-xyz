import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { AuthUserDto, RoleName, ScopeType, UserStatus } from '@sekolah-xyz/types';
import { PrismaService } from '../../prisma/prisma.service';

export const AUTH_COOKIE_NAME = 'sekolah_xyz_token';

interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthUserDto }>();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Token autentikasi tidak ditemukan');
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Sesi tidak valid atau telah kedaluwarsa');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: { roles: true },
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Akun tidak aktif atau tidak ditemukan');
    }

    request.user = {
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

    return true;
  }

  private extractToken(request: Request): string | null {
    const cookieToken = request.cookies?.[AUTH_COOKIE_NAME] as string | undefined;
    if (cookieToken) {
      return cookieToken;
    }

    const authHeader = request.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      return authHeader.slice(7).trim();
    }

    return null;
  }
}
