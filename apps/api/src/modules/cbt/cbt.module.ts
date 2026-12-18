import { Module } from '@nestjs/common';
import { CbtQueueCacheService } from './cbt.cache';
import { CbtController } from './cbt.controller';
import { CbtService } from './cbt.service';

@Module({
  controllers: [CbtController],
  providers: [CbtQueueCacheService, CbtService],
  exports: [CbtService],
})
export class CbtModule {}
