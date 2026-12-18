export enum RoleName {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN_HUMAS = 'ADMIN_HUMAS',
  KEPALA_SEKOLAH = 'KEPALA_SEKOLAH',
  GURU_MAPEL = 'GURU_MAPEL',
  WALI_KELAS = 'WALI_KELAS',
  GURU_BK = 'GURU_BK',
  GURU_PEMBINA = 'GURU_PEMBINA',
  BENDAHARA_SEKOLAH = 'BENDAHARA_SEKOLAH',
  BENDAHARA_KOMITE = 'BENDAHARA_KOMITE',
  BENDAHARA_OSIS = 'BENDAHARA_OSIS',
  BENDAHARA_KELAS = 'BENDAHARA_KELAS',
  MURID = 'MURID',
  ORANG_TUA = 'ORANG_TUA',
  GUEST = 'GUEST',
}

export enum ScopeType {
  GLOBAL = 'GLOBAL',
  CLASS = 'CLASS',
  SUBJECT = 'SUBJECT',
  ORG = 'ORG',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
}

export enum Semester {
  GANJIL = 'GANJIL',
  GENAP = 'GENAP',
}

export enum EnrollmentStatus {
  ACTIVE = 'ACTIVE',
  PROMOTED = 'PROMOTED',
  DROPOUT = 'DROPOUT',
}

export enum AttendanceStatus {
  HADIR = 'HADIR',
  TERLAMBAT = 'TERLAMBAT',
  IZIN = 'IZIN',
  SAKIT = 'SAKIT',
  ALPHA = 'ALPHA',
  BOLOS = 'BOLOS',
}

export enum ExamType {
  UH = 'UH',
  UTS = 'UTS',
  UAS = 'UAS',
  TRYOUT = 'TRYOUT',
}

export enum ApprovalStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum FundType {
  SPP = 'SPP',
  KAS_KELAS = 'KAS_KELAS',
  KAS_OSIS = 'KAS_OSIS',
  DANA_KOMITE = 'DANA_KOMITE',
}

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export enum PostCategory {
  BERITA = 'BERITA',
  PENGUMUMAN = 'PENGUMUMAN',
  PRESTASI = 'PRESTASI',
  EVENT = 'EVENT',
}

export enum PostVisibility {
  PUBLIC = 'PUBLIC',
  INTERNAL = 'INTERNAL',
}

export enum PostStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
}

export interface UserRoleDto {
  id: string;
  roleName: RoleName;
  scopeType: ScopeType;
  scopeId: string | null;
}

export interface AuthUserDto {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  nisnNip: string | null;
  status: UserStatus;
  roles: UserRoleDto[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}
