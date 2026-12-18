import assert from 'node:assert/strict';
import { ApprovalStatus, FundType, TransactionType } from '@sekolah-xyz/types';
import {
  computeLedgerBalance,
  resolveInitialApprovalStatus,
} from './finance.service';

// 1. Threshold > 100.000 requires approval
assert.equal(
  resolveInitialApprovalStatus(FundType.KAS_KELAS, TransactionType.EXPENSE, 150_000),
  ApprovalStatus.PENDING,
);
assert.equal(
  resolveInitialApprovalStatus(FundType.KAS_KELAS, TransactionType.EXPENSE, 100_000),
  ApprovalStatus.APPROVED,
);
assert.equal(
  resolveInitialApprovalStatus(FundType.KAS_KELAS, TransactionType.INCOME, 250_000),
  ApprovalStatus.APPROVED,
);

// 2. Balance ignores PENDING and voided entries
const balance = computeLedgerBalance([
  { transactionType: TransactionType.INCOME, amount: 250_000, statusApproval: ApprovalStatus.APPROVED, isVoided: false },
  { transactionType: TransactionType.EXPENSE, amount: 150_000, statusApproval: ApprovalStatus.PENDING, isVoided: false },
  { transactionType: TransactionType.EXPENSE, amount: 50_000, statusApproval: ApprovalStatus.APPROVED, isVoided: false },
]);
assert.equal(balance, 200_000);

console.log('FinanceService self-check passed (4/4)');
