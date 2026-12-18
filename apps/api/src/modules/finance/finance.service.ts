import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ApprovalStatus,
  AuthUserDto,
  FundType,
  RoleName,
  ScopeType,
  TransactionType,
} from '@sekolah-xyz/types';
import { PrismaService } from '../../prisma/prisma.service';
import { ApproveLedgerDto, CreateLedgerDto } from './dto/finance.dto';
import { GenerateSppDto } from './dto/spp.dto';

export const KAS_KELAS_APPROVAL_THRESHOLD = 100_000;

export function resolveInitialApprovalStatus(
  fundType: FundType,
  transactionType: TransactionType,
  amount: number,
): ApprovalStatus {
  if (transactionType === TransactionType.INCOME) {
    return ApprovalStatus.APPROVED;
  }
  if (fundType === FundType.KAS_KELAS && amount <= KAS_KELAS_APPROVAL_THRESHOLD) {
    return ApprovalStatus.APPROVED;
  }
  return ApprovalStatus.PENDING;
}

export function computeLedgerBalance(
  items: Array<{
    transactionType: string;
    amount: number | { toNumber(): number };
    statusApproval: string;
    isVoided: boolean;
  }>,
): number {
  return items.reduce((acc, item) => {
    if (item.statusApproval !== ApprovalStatus.APPROVED || item.isVoided) {
      return acc;
    }
    const val = typeof item.amount === 'number' ? item.amount : item.amount.toNumber();
    return item.transactionType === TransactionType.INCOME ? acc + val : acc - val;
  }, 0);
}

@Injectable()
export class FinanceService {
  constructor(private readonly prisma: PrismaService) {}

  async listLedgers(fundType?: FundType, classId?: string) {
    const items = await this.prisma.financialLedger.findMany({
      where: {
        ...(fundType ? { fundType } : {}),
        ...(classId ? { classId } : {}),
      },
      include: {
        class: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true } },
        approvedBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const balance = computeLedgerBalance(items);
    const pendingExpense = items.reduce((acc, item) => {
      if (
        item.statusApproval === ApprovalStatus.PENDING &&
        item.transactionType === TransactionType.EXPENSE
      ) {
        return acc + item.amount.toNumber();
      }
      return acc;
    }, 0);

    return { items, balance, pendingExpense };
  }

  async createLedger(user: AuthUserDto, dto: CreateLedgerDto) {
    const classId = dto.classId ?? this.resolveUserClassId(user);
    if (dto.fundType === FundType.KAS_KELAS && !classId) {
      throw new BadRequestException('classId wajib diisi untuk Kas Kelas');
    }

    this.assertClassScope(user, classId ?? null, [
      RoleName.BENDAHARA_KELAS,
      RoleName.WALI_KELAS,
    ]);

    const statusApproval = resolveInitialApprovalStatus(
      dto.fundType,
      dto.transactionType,
      dto.amount,
    );

    return this.prisma.$transaction(async (tx) => {
      const ledger = await tx.financialLedger.create({
        data: {
          fundType: dto.fundType,
          transactionType: dto.transactionType,
          amount: dto.amount,
          description: dto.description,
          classId: classId ?? null,
          statusApproval,
          createdById: user.id,
          approvedById: statusApproval === ApprovalStatus.APPROVED ? user.id : null,
          receiptUrl: dto.receiptUrl ?? null,
        },
        include: {
          class: { select: { id: true, name: true } },
          createdBy: { select: { id: true, name: true } },
          approvedBy: { select: { id: true, name: true } },
        },
      });

      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: 'FINANCE_LEDGER_CREATE',
          tableName: 'financial_ledgers',
          recordId: ledger.id,
          metadata: {
            fundType: dto.fundType,
            transactionType: dto.transactionType,
            amount: dto.amount,
            statusApproval,
          },
        },
      });

      return ledger;
    });
  }

  async approveLedger(id: string, user: AuthUserDto, dto: ApproveLedgerDto) {
    return this.prisma.$transaction(async (tx) => {
      const ledger = await tx.financialLedger.findUnique({ where: { id } });
      if (!ledger) {
        throw new NotFoundException('Transaksi kas tidak ditemukan');
      }
      if (ledger.statusApproval !== ApprovalStatus.PENDING) {
        throw new BadRequestException('Transaksi sudah diproses sebelumnya');
      }

      this.assertClassScope(user, ledger.classId);

      const updated = await tx.financialLedger.update({
        where: { id },
        data: {
          statusApproval: dto.statusApproval,
          approvedById: user.id,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: `FINANCE_LEDGER_${dto.statusApproval}`,
          tableName: 'financial_ledgers',
          recordId: id,
        },
      });

      return updated;
    });
  }

  async voidLedger(id: string, user: AuthUserDto) {
    return this.prisma.$transaction(async (tx) => {
      const original = await tx.financialLedger.findUnique({ where: { id } });
      if (!original) {
        throw new NotFoundException('Transaksi kas tidak ditemukan');
      }
      if (original.isVoided || original.statusApproval !== ApprovalStatus.APPROVED) {
        throw new BadRequestException('Hanya transaksi APPROVED yang belum di-void yang dapat dibatalkan');
      }

      this.assertClassScope(user, original.classId);

      const reversalType =
        original.transactionType === TransactionType.INCOME
          ? TransactionType.EXPENSE
          : TransactionType.INCOME;

      const reversal = await tx.financialLedger.create({
        data: {
          fundType: original.fundType,
          transactionType: reversalType,
          amount: original.amount,
          description: `VOID/REVERSAL: ${original.description}`,
          classId: original.classId,
          statusApproval: ApprovalStatus.APPROVED,
          createdById: user.id,
          approvedById: user.id,
        },
      });

      await tx.financialLedger.update({
        where: { id },
        data: {
          isVoided: true,
          voidedByLedgerId: reversal.id,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: 'FINANCE_LEDGER_VOID',
          tableName: 'financial_ledgers',
          recordId: original.id,
          metadata: { reversalId: reversal.id },
        },
      });

      return reversal;
    });
  }

  async listSppInvoices(user: AuthUserDto) {
    const isFinanceStaff = user.roles.some((r) =>
      [RoleName.BENDAHARA_SEKOLAH, RoleName.KEPALA_SEKOLAH, RoleName.SUPER_ADMIN].includes(
        r.roleName,
      ),
    );

    let studentIds: string[] | undefined;
    if (!isFinanceStaff) {
      const isParent = user.roles.some((r) => r.roleName === RoleName.ORANG_TUA);
      if (isParent) {
        const links = await this.prisma.parentStudentLink.findMany({
          where: { parentId: user.id },
          select: { studentId: true },
        });
        studentIds = links.map((l) => l.studentId);
      } else {
        studentIds = [user.id];
      }
    }

    return this.prisma.sppInvoice.findMany({
      where: studentIds ? { studentId: { in: studentIds } } : undefined,
      include: {
        student: { select: { id: true, name: true, nisnNip: true } },
      },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });
  }

  async generateSppInvoices(dto: GenerateSppDto) {
    const activeEnrollments = await this.prisma.enrollment.findMany({
      where: { academicYear: { isActive: true } },
      select: { studentId: true },
    });

    let createdCount = 0;
    for (const enr of activeEnrollments) {
      const existing = await this.prisma.sppInvoice.findUnique({
        where: {
          studentId_month_year: {
            studentId: enr.studentId,
            month: dto.month,
            year: dto.year,
          },
        },
      });
      if (!existing) {
        await this.prisma.sppInvoice.create({
          data: {
            studentId: enr.studentId,
            month: dto.month,
            year: dto.year,
            amount: dto.amount,
          },
        });
        createdCount += 1;
      }
    }

    return { createdCount };
  }

  private resolveUserClassId(user: AuthUserDto): string | undefined {
    return user.roles.find((r) => r.scopeType === ScopeType.CLASS && r.scopeId)?.scopeId ?? undefined;
  }

  private assertClassScope(
    user: AuthUserDto,
    classId: string | null,
    allowedRoles: RoleName[] = [RoleName.WALI_KELAS],
  ): void {
    const isSuperAdmin = user.roles.some(
      (r) => r.roleName === RoleName.SUPER_ADMIN && r.scopeType === ScopeType.GLOBAL,
    );
    if (isSuperAdmin || !classId) return;

    const hasAccess = user.roles.some(
      (r) =>
        allowedRoles.includes(r.roleName) &&
        (r.scopeType === ScopeType.GLOBAL ||
          (r.scopeType === ScopeType.CLASS && r.scopeId === classId)),
    );
    if (!hasAccess) {
      throw new ForbiddenException('Anda tidak berwenang mengakses kas kelas ini');
    }
  }
}
