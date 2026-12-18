import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateBehaviorLogDto {
  @IsString()
  studentId!: string;

  @IsEnum(['VIOLATION', 'ACHIEVEMENT'])
  type!: 'VIOLATION' | 'ACHIEVEMENT';

  @IsInt()
  @Min(1)
  points!: number;

  @IsString()
  description!: string;
}

export class DetectTruancyDto {
  @IsString()
  scheduleId!: string;

  @IsOptional()
  @IsString()
  date?: string;
}
