import { Module } from '@nestjs/common';
import { XianxianController } from './xianxian.controller';
import { XianxianService } from './xianxian.service';

@Module({
  controllers: [XianxianController],
  providers: [XianxianService],
  exports: [XianxianService],
})
export class XianxianModule {}
