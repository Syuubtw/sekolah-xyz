import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthUserDto, RoleName } from '@sekolah-xyz/types';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ScopedRolesGuard } from '../../common/guards/scoped-roles.guard';
import { CbtService } from './cbt.service';
import {
  ApproveCbtExamDto,
  CreateCbtExamDto,
  CreateCbtQuestionDto,
  LogCbtViolationDto,
  SaveCbtAnswerDto,
} from './dto/cbt.dto';

@Controller('cbt')
@UseGuards(JwtAuthGuard, ScopedRolesGuard)
export class CbtController {
  constructor(private readonly cbtService: CbtService) {}

  @Get('exams')
  async listExams(@CurrentUser() user: AuthUserDto) {
    const data = await this.cbtService.listExams(user);
    return { success: true, message: 'Daftar ujian CBT berhasil diambil', data };
  }

  @Post('exams')
  @Roles(RoleName.GURU_MAPEL, RoleName.WALI_KELAS, RoleName.SUPER_ADMIN)
  async createExam(@CurrentUser() user: AuthUserDto, @Body() dto: CreateCbtExamDto) {
    const data = await this.cbtService.createExam(user.id, dto);
    return { success: true, message: 'Paket ujian CBT berhasil dibuat (PENDING)', data };
  }

  @Post('exams/:id/questions')
  @Roles(RoleName.GURU_MAPEL, RoleName.WALI_KELAS, RoleName.SUPER_ADMIN)
  async addQuestion(@Param('id') examId: string, @Body() dto: CreateCbtQuestionDto) {
    const data = await this.cbtService.addQuestion(examId, dto);
    return { success: true, message: 'Soal berhasil ditambahkan ke bank soal ujian', data };
  }

  @Patch('exams/:id/approve')
  @Roles(RoleName.KEPALA_SEKOLAH, RoleName.SUPER_ADMIN)
  async approveExam(@Param('id') examId: string, @Body() dto: ApproveCbtExamDto) {
    const data = await this.cbtService.approveExam(examId, dto);
    return { success: true, message: 'Status persetujuan ujian diperbarui', data };
  }

  @Post('exams/:id/start')
  @Roles(RoleName.MURID)
  async startExam(@Param('id') examId: string, @CurrentUser() user: AuthUserDto) {
    const data = await this.cbtService.startExam(examId, user.id);
    return { success: true, message: 'Sesi ujian dimulai', data };
  }

  @Post('exams/:id/answers')
  @Roles(RoleName.MURID)
  async saveAnswer(
    @Param('id') examId: string,
    @CurrentUser() user: AuthUserDto,
    @Body() dto: SaveCbtAnswerDto,
  ) {
    const data = await this.cbtService.saveAnswer(examId, user.id, dto);
    return { success: true, message: 'Jawaban tersimpan otomatis', data };
  }

  @Post('exams/:id/violations')
  @Roles(RoleName.MURID)
  async logViolation(
    @Param('id') examId: string,
    @CurrentUser() user: AuthUserDto,
    @Body() dto: LogCbtViolationDto,
  ) {
    const data = await this.cbtService.logViolation(examId, user.id, dto);
    return { success: true, message: 'Log pelanggaran tercatat', data };
  }

  @Post('exams/:id/submit')
  @Roles(RoleName.MURID)
  async submitExam(@Param('id') examId: string, @CurrentUser() user: AuthUserDto) {
    const data = await this.cbtService.submitExam(examId, user.id);
    return { success: true, message: 'Ujian dikirim untuk penilaian otomatis', data };
  }

  @Get('exams/:id/monitoring')
  @Roles(RoleName.GURU_MAPEL, RoleName.WALI_KELAS, RoleName.KEPALA_SEKOLAH, RoleName.SUPER_ADMIN)
  async getMonitoring(@Param('id') examId: string) {
    const data = await this.cbtService.getMonitoring(examId);
    return { success: true, message: 'Data monitoring ujian berhasil diambil', data };
  }
}
