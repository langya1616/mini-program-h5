import { Module } from '@nestjs/common';
import { YaoxieController } from './yaoxie.controller';
import { YaoxieService } from './yaoxie.service';

@Module({
  controllers: [YaoxieController],
  providers: [YaoxieService],
  exports: [YaoxieService],
})
export class YaoxieModule {}
