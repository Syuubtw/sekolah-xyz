import { Module } from '@nestjs/common';
import { PpdbModule } from '../ppdb/ppdb.module';
import { PublicController } from './public.controller';
import { PublicService } from './public.service';

@Module({
  imports: [PpdbModule],
  controllers: [PublicController],
  providers: [PublicService],
})
export class PublicModule {}
