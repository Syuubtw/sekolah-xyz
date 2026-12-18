import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthUserDto, RoleName } from '@sekolah-xyz/types';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ScopedRolesGuard } from '../../common/guards/scoped-roles.guard';
import { AttendanceService } from './attendance.service';
import {
  ApproveLeaveRequestDto,
  CreateLeaveRequestDto,
  CreateQrSessionDto,
  QrScanDto,
} from './dto/attendance.dto';

@Controller('attendances')
@UseGuards(JwtAuthGuard, ScopedRolesGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get()
  async list(
    @CurrentUser() user: AuthUserDto,
    @Query('scheduleId') scheduleId?: string,
  ) {
    const isStaff = user.roles.some((r) =>
      [RoleName.SUPER_ADMIN, RoleName.WALI_KELAS, RoleName.GURU_MAPEL].includes(r.roleName),
    );
    const data = await this.attendanceService.listAttendances(
      isStaff ? undefined : user.id,
      scheduleId,
    );
    return { success: true, message: 'Data presensi berhasil diambil', data };
  }

  @Post('qr-session')
  @Roles(RoleName.GURU_MAPEL, RoleName.WALI_KELAS, RoleName.SUPER_ADMIN)
  async createQrSession(@Body() dto: CreateQrSessionDto) {
    const data = await this.attendanceService.createQrSession(dto.scheduleId);
    return { success: true, message: 'Sesi QR dinamis aktif selama 30 detik', data };
  }

  @Post('qr-scan')
  @Roles(RoleName.MURID)
  async scanQr(@CurrentUser() user: AuthUserDto, @Body() dto: QrScanDto) {
    const data = await this.attendanceService.scanQr(user.id, dto.token);
    return { success: true, message: 'Presensi QR berhasil dicatat', data };
  }

  @Get('leave-requests')
  async listLeaveRequests(@CurrentUser() user: AuthUserDto) {
    const isStaff = user.roles.some((r) =>
      [RoleName.SUPER_ADMIN, RoleName.WALI_KELAS].includes(r.roleName),
    );
    const data = await this.attendanceService.listLeaveRequests(
      isStaff ? undefined : user.id,
    );
    return { success: true, message: 'Daftar pengajuan izin berhasil diambil', data };
  }

  @Post('leave-requests')
  @Roles(RoleName.MURID, RoleName.ORANG_TUA)
  async createLeaveRequest(
    @CurrentUser() user: AuthUserDto,
    @Body() dto: CreateLeaveRequestDto,
  ) {
    const data = await this.attendanceService.createLeaveRequest(user.id, dto);
    return { success: true, message: 'Pengajuan izin berhasil dikirim', data };
  }

  @Patch('leave-requests/:id/approve')
  @Roles(RoleName.WALI_KELAS, RoleName.SUPER_ADMIN)
  async approveLeaveRequest(
    @Param('id') id: string,
    @CurrentUser() user: AuthUserDto,
    @Body() dto: ApproveLeaveRequestDto,
  ) {
    const data = await this.attendanceService.approveLeaveRequest(id, user, dto);
    return { success: true, message: 'Status pengajuan izin diperbarui', data };
  }
}
