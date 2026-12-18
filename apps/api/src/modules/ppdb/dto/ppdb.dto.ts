import { IsEmail, IsEnum, IsString } from 'class-validator';

export class CreatePpdbDto {
  @IsString()
  fullName!: string;

  @IsString()
  nisn!: string;

  @IsEmail()
  email!: string;

  @IsString()
  phone!: string;

  @IsString()
  previousSchool!: string;

  @IsString()
  parentName!: string;

  @IsString()
  parentPhone!: string;
}

export class UpdatePpdbStatusDto {
  @IsEnum(['VERIFIED', 'ACCEPTED', 'REJECTED'])
  status!: 'VERIFIED' | 'ACCEPTED' | 'REJECTED';
}
