import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApprovalStatus, AttendanceStatus } from '@sekolah-xyz/types';

export class CreateQrSessionDto {
  @IsString()
  scheduleId!: string;
}

export class QrScanDto {
  @IsString()
  token!: string;
}

export class CreateLeaveRequestDto {
  @IsString()
  date!: string;

  @IsEnum([AttendanceStatus.IZIN, AttendanceStatus.SAKIT], {
    message: 'Tipe izin harus IZIN atau SAKIT',
  })
  statusType!: AttendanceStatus;

  @IsString()
  reason!: string;

  @IsOptional()
  @IsString()
  attachmentUrl?: string;
}

export class ApproveLeaveRequestDto {
  @IsEnum([ApprovalStatus.APPROVED, ApprovalStatus.REJECTED], {
    message: 'Status approval harus APPROVED atau REJECTED',
  })
  statusApproval!: ApprovalStatus;
}
