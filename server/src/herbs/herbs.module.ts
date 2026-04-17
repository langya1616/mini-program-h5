import { Module } from '@nestjs/common';
import { HerbsController } from './herbs.controller';
import { HerbsService } from './herbs.service';
import { HerbsSyncController } from './herbs-sync.controller';
import { HerbSyncService } from './herb-sync.service';

@Module({
  controllers: [HerbsController, HerbsSyncController],
  providers: [HerbsService, HerbSyncService],
  exports: [HerbsService, HerbSyncService],
})
export class HerbsModule {}
