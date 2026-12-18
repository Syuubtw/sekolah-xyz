import { SetMetadata } from '@nestjs/common';
import { RoleName, ScopeType } from '@sekolah-xyz/types';

export const ROLES_KEY = 'roles';
export const SCOPE_KEY = 'required_scope';

export interface ScopeRequirement {
  scopeType: ScopeType;
  paramKey?: string;
  bodyKey?: string;
  queryKey?: string;
}

export const Roles = (...roles: RoleName[]) => SetMetadata(ROLES_KEY, roles);

export const RequireScope = (requirement: ScopeRequirement) =>
  SetMetadata(SCOPE_KEY, requirement);
