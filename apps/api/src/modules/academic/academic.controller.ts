import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthUserDto, RoleName } from '@sekolah-xyz/types';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ScopedRolesGuard } from '../../common/guards/scoped-roles.guard';
import { AcademicService } from './academic.service';
import {
  CreateAcademicYearDto,
  CreateAssignmentDto,
  CreateClassDto,
  CreateMaterialDto,
  CreateScheduleDto,
  CreateSubjectDto,
  SubmitAssignmentDto,
} from './dto/academic.dto';

@Controller('academic')
@UseGuards(JwtAuthGuard, ScopedRolesGuard)
export class AcademicController {
  constructor(private readonly academicService: AcademicService) {}

  @Get('years')
  async listYears() {
    const data = await this.academicService.listAcademicYears();
    return { success: true, message: 'Daftar tahun ajaran berhasil diambil', data };
  }

  @Post('years')
  @Roles(RoleName.SUPER_ADMIN)
  async createYear(@Body() dto: CreateAcademicYearDto) {
    const data = await this.academicService.createAcademicYear(dto);
    return { success: true, message: 'Tahun ajaran berhasil ditambahkan', data };
  }

  @Get('subjects')
  async listSubjects() {
    const data = await this.academicService.listSubjects();
    return { success: true, message: 'Daftar mata pelajaran berhasil diambil', data };
  }

  @Post('subjects')
  @Roles(RoleName.SUPER_ADMIN)
  async createSubject(@Body() dto: CreateSubjectDto) {
    const data = await this.academicService.createSubject(dto);
    return { success: true, message: 'Mata pelajaran berhasil ditambahkan', data };
  }

  @Get('classes')
  async listClasses() {
    const data = await this.academicService.listClasses();
    return { success: true, message: 'Daftar kelas berhasil diambil', data };
  }

  @Post('classes')
  @Roles(RoleName.SUPER_ADMIN)
  async createClass(@Body() dto: CreateClassDto) {
    const data = await this.academicService.createClass(dto);
    return { success: true, message: 'Kelas berhasil ditambahkan', data };
  }

  @Get('teachers')
  async listTeachers() {
    const data = await this.academicService.listTeachers();
    return { success: true, message: 'Daftar pengajar berhasil diambil', data };
  }

  @Get('classes/:id/schedules')
  async listClassSchedules(@Param('id') classId: string) {
    const data = await this.academicService.listClassSchedules(classId);
    return { success: true, message: 'Jadwal kelas berhasil diambil', data };
  }

  @Post('schedules')
  @Roles(RoleName.SUPER_ADMIN)
  async createSchedule(@Body() dto: CreateScheduleDto) {
    const data = await this.academicService.createSchedule(dto);
    return { success: true, message: 'Jadwal berhasil ditambahkan', data };
  }

  @Get('materials')
  async listMaterials(
    @Query('classId') classId?: string,
    @Query('subjectId') subjectId?: string,
  ) {
    const data = await this.academicService.listMaterials(classId, subjectId);
    return { success: true, message: 'Daftar materi berhasil diambil', data };
  }

  @Post('materials')
  @Roles(RoleName.GURU_MAPEL, RoleName.WALI_KELAS, RoleName.SUPER_ADMIN)
  async createMaterial(@CurrentUser() user: AuthUserDto, @Body() dto: CreateMaterialDto) {
    const data = await this.academicService.createMaterial(user.id, dto);
    return { success: true, message: 'Materi berhasil ditambahkan', data };
  }

  @Get('assignments')
  async listAssignments(@CurrentUser() user: AuthUserDto, @Query('classId') classId?: string) {
    const isStudent = user.roles.some((r) => r.roleName === RoleName.MURID);
    const data = await this.academicService.listAssignments(
      classId,
      isStudent ? user.id : undefined,
    );
    return { success: true, message: 'Daftar tugas berhasil diambil', data };
  }

  @Post('assignments')
  @Roles(RoleName.GURU_MAPEL, RoleName.WALI_KELAS, RoleName.SUPER_ADMIN)
  async createAssignment(@CurrentUser() user: AuthUserDto, @Body() dto: CreateAssignmentDto) {
    const data = await this.academicService.createAssignment(user.id, dto);
    return { success: true, message: 'Tugas berhasil dibuat', data };
  }

  @Post('assignments/:id/submit')
  @Roles(RoleName.MURID)
  async submitAssignment(
    @Param('id') id: string,
    @CurrentUser() user: AuthUserDto,
    @Body() dto: SubmitAssignmentDto,
  ) {
    const data = await this.academicService.submitAssignment(id, user.id, dto);
    return { success: true, message: 'Tugas berhasil dikumpulkan', data };
  }
}
