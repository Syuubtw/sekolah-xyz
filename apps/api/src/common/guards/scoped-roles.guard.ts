import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AuthUserDto, RoleName, ScopeType } from '@sekolah-xyz/types';
import {
  ROLES_KEY,
  SCOPE_KEY,
  ScopeRequirement,
} from '../decorators/roles.decorator';

@Injectable()
export class ScopedRolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<RoleName[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const scopeRequirement = this.reflector.getAllAndOverride<ScopeRequirement | undefined>(
      SCOPE_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles?.length && !scopeRequirement) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request & { user?: AuthUserDto }>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Konteks pengguna tidak ditemukan');
    }

    // Super Admin dengan scope GLOBAL memiliki akses penuh
    const isSuperAdmin = user.roles.some(
      (role) => role.roleName === RoleName.SUPER_ADMIN && role.scopeType === ScopeType.GLOBAL,
    );
    if (isSuperAdmin) {
      return true;
    }

    const matchingRoles = requiredRoles?.length
      ? user.roles.filter((role) => requiredRoles.includes(role.roleName))
      : user.roles;

    if (matchingRoles.length === 0) {
      throw new ForbiddenException('Anda tidak memiliki hak akses role untuk aksi ini');
    }

    if (!scopeRequirement) {
      return true;
    }

    const targetScopeId = this.extractScopeId(request, scopeRequirement);
    if (!targetScopeId) {
      throw new ForbiddenException('Parameter scope akses tidak ditemukan');
    }

    const hasScopeAccess = matchingRoles.some(
      (role) =>
        role.scopeType === ScopeType.GLOBAL ||
        (role.scopeType === scopeRequirement.scopeType && role.scopeId === targetScopeId),
    );

    if (!hasScopeAccess) {
      throw new ForbiddenException('Akses ditolak di luar scope kelas/mapel/organisasi Anda');
    }

    return true;
  }

  private extractScopeId(request: Request, reqScope: ScopeRequirement): string | undefined {
    const paramVal = reqScope.paramKey ? request.params?.[reqScope.paramKey] : undefined;
    if (typeof paramVal === 'string') {
      return paramVal;
    }
    if (
      reqScope.bodyKey &&
      request.body &&
      typeof (request.body as Record<string, unknown>)[reqScope.bodyKey] === 'string'
    ) {
      return (request.body as Record<string, string>)[reqScope.bodyKey];
    }
    if (reqScope.queryKey && typeof request.query?.[reqScope.queryKey] === 'string') {
      return request.query[reqScope.queryKey] as string;
    }
    return undefined;
  }
}
