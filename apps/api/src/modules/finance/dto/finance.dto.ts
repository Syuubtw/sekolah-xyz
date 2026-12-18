import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import { ApprovalStatus, FundType, TransactionType } from '@sekolah-xyz/types';

export class CreateLedgerDto {
  @IsEnum(FundType)
  fundType!: FundType;

  @IsEnum(TransactionType)
  transactionType!: TransactionType;

  @IsNumber()
  @IsPositive({ message: 'Nominal harus lebih dari 0' })
  amount!: number;

  @IsString()
  description!: string;

  @IsOptional()
  @IsString()
  classId?: string;

  @IsOptional()
  @IsString()
  receiptUrl?: string;
}

export class ApproveLedgerDto {
  @IsEnum([ApprovalStatus.APPROVED, ApprovalStatus.REJECTED], {
    message: 'Status approval harus APPROVED atau REJECTED',
  })
  statusApproval!: ApprovalStatus;
}
