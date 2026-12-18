import assert from 'node:assert/strict';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthUserDto, RoleName, ScopeType, UserStatus } from '@sekolah-xyz/types';
import { ROLES_KEY, SCOPE_KEY, ScopeRequirement } from '../decorators/roles.decorator';
import { ScopedRolesGuard } from './scoped-roles.guard';

function createContext(
  user: AuthUserDto,
  roles: RoleName[],
  scope: ScopeRequirement | undefined,
  params: Record<string, string>,
): ExecutionContext {
  const reflector = new Reflector();
  const handler = () => undefined;
  Reflect.defineMetadata(ROLES_KEY, roles, handler);
  if (scope) {
    Reflect.defineMetadata(SCOPE_KEY, scope, handler);
  }

  return {
    getHandler: () => handler,
    getClass: () => class DummyController {},
    switchToHttp: () => ({
      getRequest: () => ({ user, params, body: {}, query: {} }),
    }),
  } as unknown as ExecutionContext;
}

const reflector = new Reflector();
const guard = new ScopedRolesGuard(reflector);

const superAdmin: AuthUserDto = {
  id: 'u1',
  name: 'Admin',
  email: 'admin@sekolahxyz.sch.id',
  phone: null,
  nisnNip: null,
  status: UserStatus.ACTIVE,
  roles: [{ id: 'r1', roleName: RoleName.SUPER_ADMIN, scopeType: ScopeType.GLOBAL, scopeId: null }],
};

const waliKelas1: AuthUserDto = {
  id: 'u2',
  name: 'Ratna',
  email: 'ratna@sekolahxyz.sch.id',
  phone: null,
  nisnNip: null,
  status: UserStatus.ACTIVE,
  roles: [{ id: 'r2', roleName: RoleName.WALI_KELAS, scopeType: ScopeType.CLASS, scopeId: 'class-1' }],
};

// 1. Super Admin bypasses class scope
assert.equal(
  guard.canActivate(
    createContext(
      superAdmin,
      [RoleName.WALI_KELAS],
      { scopeType: ScopeType.CLASS, paramKey: 'classId' },
      { classId: 'class-99' },
    ),
  ),
  true,
);

// 2. Wali Kelas allowed in own class
assert.equal(
  guard.canActivate(
    createContext(
      waliKelas1,
      [RoleName.WALI_KELAS],
      { scopeType: ScopeType.CLASS, paramKey: 'classId' },
      { classId: 'class-1' },
    ),
  ),
  true,
);

// 3. Wali Kelas blocked in another class
assert.throws(
  () =>
    guard.canActivate(
      createContext(
        waliKelas1,
        [RoleName.WALI_KELAS],
        { scopeType: ScopeType.CLASS, paramKey: 'classId' },
        { classId: 'class-2' },
      ),
    ),
  ForbiddenException,
);

console.log('ScopedRolesGuard self-check passed (3/3)');
