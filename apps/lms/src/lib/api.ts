import type {
  ApiResponse,
  ApprovalStatus,
  AttendanceStatus,
  AuthUserDto,
  FundType,
  TransactionType,
} from '@sekolah-xyz/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await response.json()) as ApiResponse<T> & {
    message?: string | string[];
  };

  if (!response.ok) {
    const msg = Array.isArray(payload.message)
      ? payload.message.join(', ')
      : (payload.message ?? 'Permintaan gagal diproses');
    throw new Error(msg);
  }

  return payload.data;
}

export async function loginRequest(
  email: string,
  password: string,
): Promise<ApiResponse<{ user: AuthUserDto }>> {
  const data = await apiFetch<{ user: AuthUserDto }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return { success: true, message: 'Login berhasil', data };
}

export async function fetchCurrentUser(): Promise<AuthUserDto | null> {
  const response = await fetch(`${API_URL}/auth/me`, {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error('Gagal memuat sesi pengguna');
  const payload = (await response.json()) as ApiResponse<{ user: AuthUserDto }>;
  return payload.data.user;
}

export async function logoutRequest(): Promise<void> {
  await apiFetch<null>('/auth/logout', { method: 'POST' });
}

export interface AcademicYearItem {
  id: string;
  year: string;
  semester: string;
  isActive: boolean;
}

export interface SubjectItem {
  id: string;
  code: string;
  name: string;
  gradeLevel: number;
}

export interface ClassItem {
  id: string;
  name: string;
  gradeLevel: number;
  academicYear: { year: string; semester: string; isActive: boolean };
  homeroomTeacher: { id: string; name: string } | null;
  _count: { enrollments: number };
}

export interface TeacherItem {
  id: string;
  name: string;
  nisnNip: string | null;
}

export interface ScheduleItem {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room: string;
  subject: { id: string; code: string; name: string };
  teacher: { id: string; name: string };
}

export interface MaterialItem {
  id: string;
  title: string;
  description: string | null;
  fileUrl: string;
  createdAt: string;
  subject: { id: string; name: string };
  class: { id: string; name: string };
  teacher: { id: string; name: string };
}

export interface AssignmentItem {
  id: string;
  title: string;
  description: string | null;
  dueDate: string;
  subject: { id: string; name: string };
  class: { id: string; name: string };
  teacher: { id: string; name: string };
  submissions?: Array<{ id: string; fileUrl: string; submittedAt: string }>;
  _count: { submissions: number };
}

export interface AttendanceItem {
  id: string;
  date: string;
  status: AttendanceStatus;
  notes: string | null;
  student: { id: string; name: string; nisnNip: string | null };
  schedule: {
    id: string;
    startTime: string;
    endTime: string;
    subject: { name: string };
    class: { name: string };
  } | null;
}

export interface LeaveRequestItem {
  id: string;
  date: string;
  statusType: AttendanceStatus;
  reason: string;
  statusApproval: ApprovalStatus;
  student: { id: string; name: string; nisnNip: string | null };
  approvedBy: { id: string; name: string } | null;
}

export interface LedgerItem {
  id: string;
  fundType: FundType;
  transactionType: TransactionType;
  amount: string;
  description: string;
  statusApproval: ApprovalStatus;
  isVoided: boolean;
  receiptUrl: string | null;
  createdAt: string;
  class: { id: string; name: string } | null;
  createdBy: { id: string; name: string };
  approvedBy: { id: string; name: string } | null;
}

export interface LedgerSummary {
  items: LedgerItem[];
  balance: number;
  pendingExpense: number;
}
