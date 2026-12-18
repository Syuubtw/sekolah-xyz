import { IsInt, IsOptional, IsString, Matches, Max, Min } from 'class-validator';

export class CreateAcademicYearDto {
  @IsString()
  year!: string;

  @IsString()
  semester!: 'GANJIL' | 'GENAP';

  @IsString()
  startDate!: string;

  @IsString()
  endDate!: string;
}

export class CreateSubjectDto {
  @IsString()
  code!: string;

  @IsString()
  name!: string;

  @IsInt()
  @Min(1)
  @Max(12)
  gradeLevel!: number;
}

export class CreateClassDto {
  @IsString()
  academicYearId!: string;

  @IsString()
  name!: string;

  @IsInt()
  @Min(1)
  @Max(12)
  gradeLevel!: number;

  @IsOptional()
  @IsString()
  homeroomTeacherId?: string;
}

export class CreateScheduleDto {
  @IsString()
  classId!: string;

  @IsString()
  subjectId!: string;

  @IsString()
  teacherId!: string;

  @IsInt()
  @Min(1)
  @Max(7)
  dayOfWeek!: number;

  @Matches(/^\d{2}:\d{2}$/, { message: 'Format jam mulai harus HH:MM' })
  startTime!: string;

  @Matches(/^\d{2}:\d{2}$/, { message: 'Format jam selesai harus HH:MM' })
  endTime!: string;

  @IsString()
  room!: string;
}

export class CreateMaterialDto {
  @IsString()
  classId!: string;

  @IsString()
  subjectId!: string;

  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  fileUrl!: string;
}

export class CreateAssignmentDto {
  @IsString()
  classId!: string;

  @IsString()
  subjectId!: string;

  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  dueDate!: string;
}

export class SubmitAssignmentDto {
  @IsString()
  fileUrl!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
