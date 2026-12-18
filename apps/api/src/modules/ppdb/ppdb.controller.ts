import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { AuthUserDto, RoleName } from '@sekolah-xyz/types';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ScopedRolesGuard } from '../../common/guards/scoped-roles.guard';
import { UpdatePpdbStatusDto } from './dto/ppdb.dto';
import { PpdbService } from './ppdb.service';

@Controller('ppdb')
@UseGuards(JwtAuthGuard, ScopedRolesGuard)
export class PpdbController {
  constructor(private readonly ppdbService: PpdbService) {}

  @Get('registrations')
  @Roles(RoleName.ADMIN_HUMAS, RoleName.KEPALA_SEKOLAH, RoleName.SUPER_ADMIN)
  async list() {
    const data = await this.ppdbService.listRegistrations();
    return { success: true, message: 'Daftar pendaftar PPDB berhasil diambil', data };
  }

  @Patch('registrations/:id/status')
  @Roles(RoleName.ADMIN_HUMAS, RoleName.SUPER_ADMIN)
  async updateStatus(
    @Param('id') id: string,
    @CurrentUser() user: AuthUserDto,
    @Body() dto: UpdatePpdbStatusDto,
  ) {
    const data = await this.ppdbService.updateStatus(id, user.id, dto);
    return { success: true, message: 'Status PPDB diperbarui', data };
  }
}
