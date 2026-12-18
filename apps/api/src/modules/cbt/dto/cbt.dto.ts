import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApprovalStatus, ExamType } from '@sekolah-xyz/types';

export class CreateCbtExamDto {
  @IsString()
  subjectId!: string;

  @IsString()
  academicYearId!: string;

  @IsString()
  title!: string;

  @IsEnum(ExamType)
  examType!: ExamType;

  @IsString()
  startTime!: string;

  @IsString()
  endTime!: string;

  @IsInt()
  @Min(5)
  durationMinutes!: number;
}

export class CreateCbtOptionDto {
  @IsString()
  label!: string;

  @IsBoolean()
  isCorrect!: boolean;
}

export class CreateCbtQuestionDto {
  @IsString()
  prompt!: string;

  @IsInt()
  @Min(1)
  points!: number;

  @IsArray()
  @ArrayMinSize(2)
  @ValidateNested({ each: true })
  @Type(() => CreateCbtOptionDto)
  options!: CreateCbtOptionDto[];
}

export class ApproveCbtExamDto {
  @IsEnum([ApprovalStatus.APPROVED, ApprovalStatus.REJECTED], {
    message: 'Status approval harus APPROVED atau REJECTED',
  })
  statusApproval!: ApprovalStatus;
}

export class SaveCbtAnswerDto {
  @IsString()
  questionId!: string;

  @IsString()
  selectedOptionId!: string;
}

export class LogCbtViolationDto {
  @IsEnum(['TAB_SWITCH', 'FULLSCREEN_EXIT'])
  eventType!: 'TAB_SWITCH' | 'FULLSCREEN_EXIT';
}
