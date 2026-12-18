import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health/health.controller';
import { AcademicModule } from './modules/academic/academic.module';
import { AttendanceModule } from './modules/attendance/attendance.module';
import { AuthModule } from './modules/auth/auth.module';
import { BkModule } from './modules/bk/bk.module';
import { CbtModule } from './modules/cbt/cbt.module';
import { FinanceModule } from './modules/finance/finance.module';
import { GradingModule } from './modules/grading/grading.module';
import { PpdbModule } from './modules/ppdb/ppdb.module';
import { PublicModule } from './modules/public/public.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['../../.env', '.env'],
    }),
    PrismaModule,
    AuthModule,
    PublicModule,
    AcademicModule,
    AttendanceModule,
    FinanceModule,
    CbtModule,
    BkModule,
    GradingModule,
    PpdbModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
