import { IsInt, IsNumber, IsString, Max, Min } from 'class-validator';

export class SetGradingWeightDto {
  @IsString()
  subjectId!: string;

  @IsString()
  academicYearId!: string;

  @IsInt()
  @Min(0)
  @Max(100)
  taskWeight!: number;

  @IsInt()
  @Min(0)
  @Max(100)
  examWeight!: number;

  @IsInt()
  @Min(0)
  @Max(100)
  attendanceWeight!: number;
}

export class UpsertGradeDto {
  @IsString()
  studentId!: string;

  @IsString()
  subjectId!: string;

  @IsString()
  academicYearId!: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  taskScore!: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  examScore!: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  attendanceScore!: number;
}
