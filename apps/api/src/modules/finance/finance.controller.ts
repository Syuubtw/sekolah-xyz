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
import { AuthUserDto, FundType, RoleName } from '@sekolah-xyz/types';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ScopedRolesGuard } from '../../common/guards/scoped-roles.guard';
import { ApproveLedgerDto, CreateLedgerDto } from './dto/finance.dto';
import { GenerateSppDto } from './dto/spp.dto';
import { FinanceService } from './finance.service';

@Controller('finance')
@UseGuards(JwtAuthGuard, ScopedRolesGuard)
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  @Get('ledgers')
  async listLedgers(
    @Query('fundType') fundType?: FundType,
    @Query('classId') classId?: string,
  ) {
    const validFund =
      fundType && Object.values(FundType).includes(fundType) ? fundType : undefined;
    const data = await this.financeService.listLedgers(validFund, classId);
    return { success: true, message: 'Mutasi kas berhasil diambil', data };
  }

  @Post('ledgers')
  @Roles(RoleName.BENDAHARA_KELAS, RoleName.WALI_KELAS, RoleName.SUPER_ADMIN)
  async createLedger(@CurrentUser() user: AuthUserDto, @Body() dto: CreateLedgerDto) {
    const data = await this.financeService.createLedger(user, dto);
    return { success: true, message: 'Transaksi kas berhasil dicatat', data };
  }

  @Patch('ledgers/:id/approve')
  @Roles(RoleName.WALI_KELAS, RoleName.SUPER_ADMIN)
  async approveLedger(
    @Param('id') id: string,
    @CurrentUser() user: AuthUserDto,
    @Body() dto: ApproveLedgerDto,
  ) {
    const data = await this.financeService.approveLedger(id, user, dto);
    return { success: true, message: 'Status transaksi kas diperbarui', data };
  }

  @Post('ledgers/:id/void')
  @Roles(RoleName.WALI_KELAS, RoleName.SUPER_ADMIN)
  async voidLedger(@Param('id') id: string, @CurrentUser() user: AuthUserDto) {
    const data = await this.financeService.voidLedger(id, user);
    return { success: true, message: 'Transaksi berhasil di-void dengan jurnal pembalik', data };
  }

  @Get('spp')
  async listSpp(@CurrentUser() user: AuthUserDto) {
    const data = await this.financeService.listSppInvoices(user);
    return { success: true, message: 'Daftar tagihan SPP berhasil diambil', data };
  }

  @Post('spp/generate')
  @Roles(RoleName.BENDAHARA_SEKOLAH, RoleName.SUPER_ADMIN)
  async generateSpp(@Body() dto: GenerateSppDto) {
    const data = await this.financeService.generateSppInvoices(dto);
    return { success: true, message: 'Tagihan SPP bulanan berhasil dibuat', data };
  }
}
