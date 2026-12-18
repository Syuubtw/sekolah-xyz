import { Module } from '@nestjs/common';
import { BkController } from './bk.controller';
import { BkService } from './bk.service';

@Module({
  controllers: [BkController],
  providers: [BkService],
  exports: [BkService],
})
export class BkModule {}
