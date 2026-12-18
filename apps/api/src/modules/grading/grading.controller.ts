import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { AuthUserDto, RoleName } from '@sekolah-xyz/types';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ScopedRolesGuard } from '../../common/guards/scoped-roles.guard';
import { SetGradingWeightDto, UpsertGradeDto } from './dto/grading.dto';
import { GradingService } from './grading.service';

@Controller('grading')
@UseGuards(JwtAuthGuard, ScopedRolesGuard)
export class GradingController {
  constructor(private readonly gradingService: GradingService) {}

  @Post('weights')
  @Roles(RoleName.GURU_MAPEL, RoleName.WALI_KELAS, RoleName.SUPER_ADMIN)
  async setWeight(@Body() dto: SetGradingWeightDto) {
    const data = await this.gradingService.setWeight(dto);
    return { success: true, message: 'Bobot nilai berhasil disimpan', data };
  }

  @Post('grades')
  @Roles(RoleName.GURU_MAPEL, RoleName.WALI_KELAS, RoleName.SUPER_ADMIN)
  async upsertGrade(@Body() dto: UpsertGradeDto) {
    const data = await this.gradingService.upsertGrade(dto);
    return { success: true, message: 'Nilai akhir berhasil dihitung & disimpan', data };
  }

  @Get('students')
  @Roles(RoleName.GURU_MAPEL, RoleName.WALI_KELAS, RoleName.GURU_BK, RoleName.SUPER_ADMIN)
  async listStudents() {
    const data = await this.gradingService.listStudentsForGrading();
    return { success: true, message: 'Daftar siswa berhasil diambil', data };
  }

  @Get('report-card')
  async getReportCard(
    @CurrentUser() user: AuthUserDto,
    @Query('studentId') studentId?: string,
  ) {
    const data = await this.gradingService.getReportCard(user, studentId);
    return { success: true, message: 'Rapor siswa berhasil diambil', data };
  }
}
