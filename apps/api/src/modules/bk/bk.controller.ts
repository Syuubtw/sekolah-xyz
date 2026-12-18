import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthUserDto, RoleName } from '@sekolah-xyz/types';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ScopedRolesGuard } from '../../common/guards/scoped-roles.guard';
import { BkService } from './bk.service';
import { CreateBehaviorLogDto, DetectTruancyDto } from './dto/bk.dto';

@Controller('bk')
@UseGuards(JwtAuthGuard, ScopedRolesGuard)
export class BkController {
  constructor(private readonly bkService: BkService) {}

  @Get('logs')
  async listLogs(@CurrentUser() user: AuthUserDto) {
    const data = await this.bkService.listBehaviorLogs(user);
    return { success: true, message: 'Catatan BK berhasil diambil', data };
  }

  @Post('logs')
  @Roles(RoleName.GURU_BK, RoleName.WALI_KELAS, RoleName.SUPER_ADMIN)
  async createLog(@CurrentUser() user: AuthUserDto, @Body() dto: CreateBehaviorLogDto) {
    const data = await this.bkService.createBehaviorLog(user.id, dto);
    return { success: true, message: 'Catatan poin siswa berhasil disimpan', data };
  }

  @Get('alerts')
  async listAlerts(@CurrentUser() user: AuthUserDto) {
    const data = await this.bkService.listTruancyAlerts(user);
    return { success: true, message: 'Daftar alert bolos berhasil diambil', data };
  }

  @Post('detect-truancy')
  @Roles(RoleName.GURU_MAPEL, RoleName.WALI_KELAS, RoleName.GURU_BK, RoleName.SUPER_ADMIN)
  async detectTruancy(@CurrentUser() user: AuthUserDto, @Body() dto: DetectTruancyDto) {
    const data = await this.bkService.detectTruancy(user.id, dto);
    return { success: true, message: 'Pemeriksaan deteksi bolos selesai', data };
  }
}
